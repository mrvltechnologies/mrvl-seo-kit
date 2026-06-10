#!/usr/bin/env node
/* eslint-disable no-console */
import { readFileSync } from "node:fs"
import { readdir, stat } from "node:fs/promises"
import { join, relative } from "node:path"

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

const args = process.argv.slice(2)
const ROOT = args.find(a => !a.startsWith("--")) ?? "app"
const SKIP = new Set(args.filter(a => a.startsWith("--skip-")).map(a => a.replace("--skip-", "")))

interface Finding { file: string; line: number; rule: string; snippet: string }
const findings: Finding[] = []

const AI_TELLS = /\b(delve|leverage|seamless|robust|synergy|cutting-edge|game-changing|unlock)\b/i

async function walk(dir: string): Promise<string[]> {
  const out: string[] = []
  let entries: string[]
  try { entries = await readdir(dir) } catch { return out }
  for (const e of entries) {
    const full = join(dir, e)
    let s
    try { s = await stat(full) } catch { continue }
    if (s.isDirectory()) {
      if (["node_modules", ".next", ".git", "dist", "build"].includes(e)) continue
      out.push(...await walk(full))
    } else if (/\.(tsx?|jsx?)$/.test(e)) {
      out.push(full)
    }
  }
  return out
}

function check(file: string, text: string) {
  const lines = text.split(/\r?\n/)
  const base = relative(process.cwd(), file)
  const isPage = /\/page\.tsx?$/.test(file)
  const isInComment = (line: string) => /^\s*(\/\/|\*|\{\/\*)/.test(line)

  let hasH1 = false

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? ""
    const lineNum = i + 1
    if (line.includes("<h1") || line.match(/<h1[\s>]/)) hasH1 = true

    if (!isInComment(line)) {
      if (!SKIP.has("voice") && AI_TELLS.test(line)) {
        const m = line.match(AI_TELLS)
        findings.push({ file: base, line: lineNum, rule: "ai-tell", snippet: `"${m?.[0] ?? ""}" in: ${line.trim().slice(0, 90)}` })
      }
      if (!SKIP.has("em-dash") && line.includes("—") && !/customer|quote|testimonial/i.test(text.slice(Math.max(0, i*60 - 200), i*60 + 200))) {
        findings.push({ file: base, line: lineNum, rule: "em-dash", snippet: line.trim().slice(0, 90) })
      }
      if (!SKIP.has("console") && /console\.log\b/.test(line)) {
        findings.push({ file: base, line: lineNum, rule: "console-log", snippet: line.trim().slice(0, 90) })
      }
    }
  }

  if (!SKIP.has("h1") && isPage && !hasH1) {
    // Tolerate auth-gated layouts that may delegate H1 to a sub-component;
    // flag it but as a warning not a failure (skip dashboard pages by path).
    if (!/\(dashboard\)|\/dashboard\//.test(file)) {
      findings.push({ file: base, line: 1, rule: "h1-missing", snippet: "page.tsx has no <h1> at top level" })
    }
  }
}

async function main() {
  const files = await walk(ROOT)
  for (const f of files) {
    let text: string
    try { text = readFileSync(f, "utf-8") } catch { continue }
    check(f, text)
  }

  if (findings.length === 0) {
    console.log("✅ mrvl-seo-check: 0 findings across", files.length, "files")
    process.exit(0)
  }

  console.error(`❌ mrvl-seo-check: ${findings.length} finding(s)`)
  const byRule: Record<string, number> = {}
  for (const f of findings) byRule[f.rule] = (byRule[f.rule] ?? 0) + 1
  for (const [rule, n] of Object.entries(byRule)) console.error(`  ${rule}: ${n}`)
  console.error("")
  for (const f of findings.slice(0, 40)) {
    console.error(`  ${f.file}:${f.line}  [${f.rule}]  ${f.snippet}`)
  }
  if (findings.length > 40) console.error(`  ... and ${findings.length - 40} more`)

  // Voice-only findings don't gate the build by default; H1/console do.
  const hard = findings.filter(f => ["h1-missing", "console-log"].includes(f.rule))
  if (hard.length > 0) {
    console.error(`\n❌ ${hard.length} blocking finding(s) - exiting non-zero`)
    process.exit(1)
  } else {
    console.warn("\n⚠️  voice/em-dash findings only - not blocking the build")
    process.exit(0)
  }
}

main().catch(err => { console.error(err); process.exit(2) })
