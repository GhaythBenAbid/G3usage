import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("../bin/g3usage.js", import.meta.url));

function report(...args) {
  const home = mkdtempSync(path.join(os.tmpdir(), "g3usage-test-"));
  try {
    for (const day of ["2028-02-28", "2028-02-29", "2028-03-01"]) {
      const dir = path.join(home, "sessions", "synthetic", day);
      mkdirSync(dir, { recursive: true });
      writeFileSync(
        path.join(dir, "summary.json"),
        JSON.stringify({ updated_at: `${day}T12:00:00Z` }),
      );
      writeFileSync(
        path.join(dir, "updates.jsonl"),
        JSON.stringify({
          params: { _meta: { promptId: "turn-1", totalTokens: 42 } },
        }),
      );
    }

    return spawnSync(process.execPath, [cli, "--path", home, ...args], {
      encoding: "utf8",
    });
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
}

for (const args of [
  ["--json", "--since"],
  ["--since", "--json"],
  ["--json", "--since", "yesterday"],
  ["--json", "--since", "2027-02-29"],
  ["--json", "--until", "20281301"],
  ["--json", "-u"],
]) {
  test(`rejects invalid date arguments: ${args.join(" ")}`, () => {
    const result = report(...args);
    assert.equal(result.status, 1, result.stdout);
    assert.equal(result.stdout, "");
    assert.match(result.stderr, /requires a valid date/);
  });
}

test("accepts both documented date forms and includes boundary days", () => {
  const result = report(
    "--json",
    "--timezone", "UTC",
    "--since", "2028-02-29",
    "--until", "20280229",
  );
  assert.equal(result.status, 0, result.stderr);
  const payload = JSON.parse(result.stdout);
  assert.deepEqual(payload.rows.map(({ key }) => key), ["2028-02-29"]);
  assert.equal(payload.totals.totalTokens, 42);
});
