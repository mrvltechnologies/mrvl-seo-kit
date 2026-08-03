// Regression test for the h1-missing false-positive fixed after run
// 30830205287 (mrvltechnologies/attribr-dashboard) flagged /login,
// /forgot-password and /reset-password as missing an <h1>, even though
// all three render a real one via the shared AuthShell component (which
// unconditionally renders its required `title` prop inside <h1>). Uses
// Node's built-in test runner -- no new dependency, this repo had none.
import { test } from "node:test"
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { fileURLToPath } from "node:url"
import { dirname, join } from "node:path"

const __dirname = dirname(fileURLToPath(import.meta.url))
const CLI = join(__dirname, "..", "..", "..", "dist", "checks", "cli.js")
const FIXTURE_ROOT = join(__dirname, "..", "__fixtures__", "auth-composition", "app")

function runCli(subdir) {
  try {
    const out = execFileSync("node", [CLI, join(FIXTURE_ROOT, subdir)], { encoding: "utf-8" })
    return { code: 0, out }
  } catch (e) {
    return { code: e.status, out: (e.stdout ?? "") + (e.stderr ?? "") }
  }
}

test("a page composed through <AuthShell> is NOT flagged h1-missing", () => {
  const { code, out } = runCli("auth-page")
  assert.equal(code, 0, `expected no blocking findings, got: ${out}`)
  assert.doesNotMatch(out, /h1-missing/)
})

test("a page with genuinely no H1 (and no AuthShell) is still flagged h1-missing", () => {
  const { code, out } = runCli("broken-page")
  assert.equal(code, 1, `expected a blocking finding, got: ${out}`)
  assert.match(out, /h1-missing/)
})
