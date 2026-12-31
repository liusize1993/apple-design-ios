#!/usr/bin/env node
// 备注: Token --diff 实测：临时副本模拟 kit JSON 变更（改色/删/加），跑 diff 并留证据文件
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const summary = JSON.parse(
  readFileSync(path.join(root, "design/kit-extraction/document-summary.json"), "utf8"),
);
// 备注: 旧版副本：改一色、删一条、加一条旧版独有
const old = structuredClone(summary);
const changed = old.sharedSwatches[0];
const changedFrom = [...changed.rgba];
changed.rgba = [0.123, 0.456, 0.789, 1];
const dropped = old.sharedSwatches.splice(5, 1)[0];
old.sharedSwatches.push({ ...structuredClone(old.sharedSwatches[1]), id: "FAKE-OLD-ONLY", name: "Fake/Old Only" });

const tmp = mkdtempSync(path.join(tmpdir(), "token-diff-"));
const oldPath = path.join(tmp, "old-summary.json");
writeFileSync(oldPath, JSON.stringify(old));

const out = execFileSync("node", ["scripts/generate-tokens.mjs", "--diff", oldPath], {
  cwd: root, encoding: "utf8",
});
const expect = [
  `+ ${dropped.id} ${dropped.name}`,
  "- FAKE-OLD-ONLY Fake/Old Only",
  `~ ${changed.id} ${changed.name}: [0.123,0.456,0.789,1] -> ${JSON.stringify(changedFrom)}`,
  "新增 1:", "删除 1:", "变更 1:",
];
const missing = expect.filter((s) => !out.includes(s));
const evidence = [
  "# Token --diff 实测证据",
  `模拟: 旧 summary 改色 ${changed.id}、删 ${dropped.id}、加 FAKE-OLD-ONLY（临时副本 ${oldPath}，未动仓库 kit JSON）`,
  "命令: node scripts/generate-tokens.mjs --diff <old-summary.json>",
  "",
  out.trim(),
  "",
  missing.length ? `FAIL 缺失期望行: ${missing.join(" ; ")}` : "PASS 新增/删除/变更各 1 条与模拟一致",
  "",
].join("\n");
writeFileSync(path.join(here, "token-diff-evidence.txt"), evidence);
console.log(evidence);
process.exit(missing.length ? 1 : 0);
