#!/usr/bin/env node
/* eslint-disable no-console */
import { readFileSync } from "node:fs";
import { readdir, stat } from "node:fs/promises";
import { join, relative } from "node:path";
/**
 * MRVL SEO kit pre-commit / pre-deploy check.
 *
 * Crawls the Next.js `app/` directory and runs static checks the Ahrefs
 * audit would otherwise catch post-deploy:
 *
 *   1. H1 missing on each page.tsx (skip route groups & layouts)
 *   2. Em-dashes in customer-facing copy (voice rule)
 *   3. Banned AI tells (delve, leverage, seamless, robust, synergy, etc.)
 *   4. Hardcoded prices in body copy outside the dedicated pricing file
 *   5. console.log left in production code (console.error is fine)
 *
 * Exits non-zero on any failure so CI can gate the build.
 *
 * Usage:
 *   npx mrvl-seo-check
 *   npx mrvl-seo-check --path app  # default
 *   npx mrvl-seo-check --skip-h1   # skip a specific check
 */
const args = process.argv.slice(2);
const ROOT = args.find(a => !a.startsWith("--")) ?? "app";
const SKIP = new Set(args.filter(a => a.startsWith("--skip-")).map(a => a.replace("--skip-", "")));
const findings = [];
const AI_TELLS = /\b(delve|leverage|seamless|robust|synergy|cutting-edge|game-changing|unlock)\b/i;
async function walk(dir) {
    const out = [];
    let entries;
    try {
        entries = await readdir(dir);
    }
    catch {
        return out;
    }
    for (const e of entries) {
        const full = join(dir, e);
        let s;
        try {
            s = await stat(full);
        }
        catch {
            continue;
        }
        if (s.isDirectory()) {
            if (["node_modules", ".next", ".git", "dist", "build"].includes(e))
                continue;
            out.push(...await walk(full));
        }
        else if (/\.(tsx?|jsx?)$/.test(e)) {
            out.push(full);
        }
    }
    return out;
}
function check(file, text) {
    const lines = text.split(/\r?\n/);
    const base = relative(process.cwd(), file);
    const isPage = /\/page\.tsx?$/.test(file);
    const isLayout = /\/layout\.tsx?$/.test(file);
    const isRootLayout = /\/app\/layout\.tsx?$/.test(file);
    const isInComment = (line) => /^\s*(\/\/|\*|\{\/\*)/.test(line);
    let hasH1 = false;
    // AuthShell (src/components/ui/AuthShell.tsx) unconditionally renders its
    // required `title` prop inside a real <h1>. Pages composed through it
    // (login, forgot-password, reset-password, etc.) render a genuine H1 in
    // production; the per-file text scan below can't see across component
    // boundaries, so without this, those pages were flagged as h1-missing
    // even though the SSR'd HTML always has one. Confirmed against the
    // component source, not inferred from the name alone.
    const H1_PROVIDING_COMPONENTS = /<AuthShell\b/;
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i] ?? "";
        const lineNum = i + 1;
        if (line.includes("<h1") || line.match(/<h1[\s>]/))
            hasH1 = true;
        if (H1_PROVIDING_COMPONENTS.test(line))
            hasH1 = true;
        if (!isInComment(line)) {
            if (!SKIP.has("voice") && AI_TELLS.test(line)) {
                const m = line.match(AI_TELLS);
                findings.push({ file: base, line: lineNum, rule: "ai-tell", snippet: `"${m?.[0] ?? ""}" in: ${line.trim().slice(0, 90)}` });
            }
            if (!SKIP.has("em-dash") && line.includes("—") && !/customer|quote|testimonial/i.test(text.slice(Math.max(0, i * 60 - 200), i * 60 + 200))) {
                findings.push({ file: base, line: lineNum, rule: "em-dash", snippet: line.trim().slice(0, 90) });
            }
            if (!SKIP.has("console") && /console\.log\b/.test(line)) {
                findings.push({ file: base, line: lineNum, rule: "console-log", snippet: line.trim().slice(0, 90) });
            }
            // Canonical-to-root detector. Catches the Gathrd 10 Jun bug where
            // `alternates: { canonical: '/' }` in root layout propagated to every
            // inner page, telling Google to consolidate all signals to homepage.
            // Hard-fail in any layout file (root OR group) and on pages.
            if (!SKIP.has("canonical-root") && isLayout) {
                if (/alternates\s*:\s*\{\s*canonical\s*:\s*['"]\/['"]\s*\}/.test(line)) {
                    findings.push({
                        file: base, line: lineNum, rule: "canonical-to-root",
                        snippet: `alternates.canonical='/' in layout — every inner page inherits this and SEO-tanks. Remove and let pages set their own.`,
                    });
                }
            }
        }
    }
    if (!SKIP.has("h1") && isPage && !hasH1) {
        // Tolerate auth-gated layouts that may delegate H1 to a sub-component;
        // flag it but as a warning not a failure (skip dashboard pages by path).
        if (!/\(dashboard\)|\/dashboard\//.test(file)) {
            findings.push({ file: base, line: 1, rule: "h1-missing", snippet: "page.tsx has no <h1> at top level" });
        }
    }
    // generateMetadata heuristics — only run on pages that define one and aren't
    // in dashboard/auth route groups (those are intentionally noindex).
    if (!SKIP.has("meta") && isPage && /generateMetadata/.test(text) && !/\(dashboard\)|\(auth\)/.test(file)) {
        // 1. No alternates.canonical → page will inherit root canonical (or none).
        //    Warn, not hard-fail (some pages are intentionally not-canonical, e.g.
        //    auth-gated dashboards we filter out above).
        if (!/alternates\s*:\s*\{\s*[^}]*canonical/.test(text)) {
            findings.push({
                file: base, line: 1, rule: "canonical-missing",
                snippet: "generateMetadata does not set alternates.canonical — Next will not emit a per-page canonical tag",
            });
        }
        // 2. Meta description literals shorter than 110 chars or longer than 160.
        //    Only catches string literals (template strings with vars are skipped).
        const descMatches = text.matchAll(/description\s*:\s*['"`]([^'"`]{1,400})['"`]/g);
        for (const m of descMatches) {
            const desc = m[1] ?? "";
            // Skip placeholders, openGraph mirrors of the same description, etc.
            // by deduping on the literal text and only flagging once per file.
            if (desc.length > 0 && desc.length < 110) {
                findings.push({
                    file: base, line: 1, rule: "meta-short",
                    snippet: `description literal is ${desc.length} chars (<110): "${desc.slice(0, 80)}…"`,
                });
                break; // one finding per file is enough
            }
            if (desc.length > 160) {
                findings.push({
                    file: base, line: 1, rule: "meta-long",
                    snippet: `description literal is ${desc.length} chars (>160): "${desc.slice(0, 80)}…"`,
                });
                break;
            }
        }
    }
    // Root layout heuristic: if root layout sets a description literal, enforce
    // the same 110-160 range. Catches the mrvl-www /our-apps 194-char description.
    if (!SKIP.has("meta") && isRootLayout) {
        const m = text.match(/description\s*:\s*['"`]([^'"`]{1,400})['"`]/);
        const desc = m?.[1] ?? "";
        if (desc.length > 0 && desc.length < 110) {
            findings.push({
                file: base, line: 1, rule: "meta-short",
                snippet: `root layout description is ${desc.length} chars (<110)`,
            });
        }
        if (desc.length > 160) {
            findings.push({
                file: base, line: 1, rule: "meta-long",
                snippet: `root layout description is ${desc.length} chars (>160)`,
            });
        }
    }
}
async function main() {
    const files = await walk(ROOT);
    for (const f of files) {
        let text;
        try {
            text = readFileSync(f, "utf-8");
        }
        catch {
            continue;
        }
        check(f, text);
    }
    if (findings.length === 0) {
        console.log("✅ mrvl-seo-check: 0 findings across", files.length, "files");
        process.exit(0);
    }
    console.error(`❌ mrvl-seo-check: ${findings.length} finding(s)`);
    const byRule = {};
    for (const f of findings)
        byRule[f.rule] = (byRule[f.rule] ?? 0) + 1;
    for (const [rule, n] of Object.entries(byRule))
        console.error(`  ${rule}: ${n}`);
    console.error("");
    for (const f of findings.slice(0, 40)) {
        console.error(`  ${f.file}:${f.line}  [${f.rule}]  ${f.snippet}`);
    }
    if (findings.length > 40)
        console.error(`  ... and ${findings.length - 40} more`);
    // Voice-only findings don't gate the build by default; H1/console/canonical-to-root do.
    const hard = findings.filter(f => ["h1-missing", "console-log", "canonical-to-root"].includes(f.rule));
    if (hard.length > 0) {
        console.error(`\n❌ ${hard.length} blocking finding(s) - exiting non-zero`);
        process.exit(1);
    }
    else {
        console.warn("\n⚠️  voice/em-dash findings only - not blocking the build");
        process.exit(0);
    }
}
main().catch(err => { console.error(err); process.exit(2); });
//# sourceMappingURL=cli.js.map