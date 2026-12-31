#!/usr/bin/env node
// 备注: 浮层运行时测试 — headless Chrome（手机宽 393）+ CDP，沿用 imperative-overlays 的 cdp-test 方式
// 备注: 用法 node tests/run-overlay-tests.mjs ；先构建夹具再起本地静态服务驱动
import { spawn, execFileSync } from "node:child_process";
import { writeFileSync, readFileSync, existsSync } from "node:fs";
import { createServer } from "node:http";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");

// 备注: 构建夹具
execFileSync("npx", ["vite", "build", "--config", "tests/vite.fixture.config.ts"], {
  cwd: root, stdio: "inherit",
});
const distDir = path.join(here, ".fixture-dist");
const mime = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
const server = createServer((req, res) => {
  const rel = req.url === "/" ? "fixture.html" : req.url.slice(1);
  const file = path.join(distDir, rel);
  if (!existsSync(file)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { "content-type": mime[path.extname(file)] ?? "application/octet-stream" });
  res.end(readFileSync(file));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const port = server.address().port;

const chrome = path.join(
  homedir(),
  ".cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell",
);
const proc = spawn(chrome, [
  "--headless", "--disable-gpu", "--no-sandbox",
  "--remote-debugging-port=9341", "--remote-debugging-address=127.0.0.1",
  "--user-data-dir=/tmp/chrome-overlay-d-test", "--no-first-run",
  "--window-size=393,852", "about:blank",
]);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let targets;
for (let i = 0; i < 40; i++) {
  try { targets = await (await fetch("http://127.0.0.1:9341/json")).json(); break; }
  catch { await sleep(400); }
}
if (!targets) throw new Error("chrome debugging port never came up");
const ws = new WebSocket(targets[0].webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let id = 0;
const pending = new Map();
ws.addEventListener("message", (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
});
const send = (method, params = {}) =>
  new Promise((resolve) => { const mid = ++id; pending.set(mid, resolve); ws.send(JSON.stringify({ id: mid, method, params })); });
const evaluate = async (expr) => {
  const res = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
  if (res.result?.exceptionDetails) throw new Error(JSON.stringify(res.result.exceptionDetails).slice(0, 600));
  return res.result?.result?.value;
};
const results = [];
const check = (name, cond, extra = "") => {
  results.push({ name, pass: !!cond, extra: String(extra) });
  console.log(cond ? "PASS" : "FAIL", name, extra);
};
// 备注: 多语句驱动脚本包成 IIFE，避免 awaitPromise 等未 resolve 的 closed
const run = (expr) => evaluate(`(()=>{${expr}})()`);
const log = () => evaluate(`window.__log.join("|")`);
const waitLog = async (needle, ms = 5000) => {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { if ((await log()).includes(needle)) return true; await sleep(100); }
  return false;
};
const esc = () => evaluate(`document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}))`);
const clean = async (name) => {
  await sleep(250);
  check(`${name}: DOM removed`, (await evaluate(`window.__overlayCount()`)) === 0 &&
    !(await evaluate(`!!document.querySelector(".ad-overlay-root")`)));
};

await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 393, height: 852, deviceScaleFactor: 2, mobile: true });
await send("Page.navigate", { url: `http://127.0.0.1:${port}/fixture.html` });
await sleep(1500);
check("fixture loaded", await evaluate(`!!window.__ready`));

// 备注: 1. showDialog 选中：will<did<closed 顺序、reason=selected、滚动微移恢复
await run(`window.scrollTo(0,500); window.__scrollCalls.length=0; window.__log.length=0;
  window.__h = window.__api.showDialog({title:"T",actions:[{label:"OK"},{label:"Cancel",role:"cancel"}],
    onWillDismiss:(r)=>window.__log.push("will:"+r.reason+":"+(r.action?.label??"null")),
    onDidDismiss:(r)=>window.__log.push("did:"+r.reason+":"+(r.action?.label??"null")+":rootGone="+!document.querySelector(".ad-overlay-root"))});
  window.__h.then((r)=>window.__log.push("closed:"+r.reason+":"+(r.action?.label??"null")));`);
await sleep(500);
check("dialog visible", await evaluate(`!!document.querySelector(".ad-dialog")`));
await evaluate(`[...document.querySelectorAll(".ad-dialog-button")].find(b=>b.textContent==="OK").click()`);
check("dialog selected will/did/closed order", await waitLog("closed:selected:OK") &&
  (await log()) === "will:selected:OK|did:selected:OK:rootGone=true|closed:selected:OK", await log());
await sleep(300);
check("scroll nudge happened and position restored",
  (await evaluate(`window.__scrollCalls.length`)) >= 2 && (await evaluate(`window.scrollY`)) === 500,
  `calls=${await evaluate(`window.__scrollCalls.join(",")`)} y=${await evaluate(`window.scrollY`)}`);
await clean("dialog selected");

// 备注: 2. showDialog 遮罩（maskClosable:true）reason=mask
await run(`window.__log.length=0;
  window.__api.showDialog({title:"T",maskClosable:true,actions:[{label:"OK"}],
    onWillDismiss:(r)=>window.__log.push("will:"+r.reason),
    onDidDismiss:(r)=>window.__log.push("did:"+r.reason)})
  .then((r)=>window.__log.push("closed:"+r.reason+":"+(r.action?.label??"null")));`);
await sleep(500);
await evaluate(`document.querySelector(".ad-dialog-scrim").click()`);
check("dialog mask reason", await waitLog("closed:mask:null") && (await log()) === "will:mask|did:mask|closed:mask:null", await log());
await clean("dialog mask");

// 备注: 3. showDialog Escape reason=escape
await run(`window.__log.length=0;
  window.__api.showDialog({title:"T",actions:[{label:"OK"}],
    onDidDismiss:(r)=>window.__log.push("did:"+r.reason)})
  .then((r)=>window.__log.push("closed:"+r.reason));`);
await sleep(500);
await esc();
check("dialog escape reason", await waitLog("closed:escape") && (await log()).includes("did:escape"), await log());
await clean("dialog escape");

// 备注: 4. close() reason=close + canDismiss 守卫挡住全部路径且不触发 will/did
await run(`window.__log.length=0; window.__allow=false;
  window.__h = window.__api.showDialog({title:"T",maskClosable:true,actions:[{label:"OK"}],
    canDismiss:()=>window.__allow,
    onWillDismiss:(r)=>window.__log.push("will:"+r.reason),
    onDidDismiss:(r)=>window.__log.push("did:"+r.reason)});
  window.__h.then((r)=>window.__log.push("closed:"+r.reason));`);
await sleep(500);
await evaluate(`document.querySelector(".ad-dialog-scrim").click()`);
await sleep(200); await esc(); await sleep(200);
await evaluate(`window.__h.close()`);
await sleep(300);
check("canDismiss blocks mask/escape/close, no will/did",
  await evaluate(`!!document.querySelector(".ad-dialog")`) && (await log()) === "", await log());
await run(`window.__allow=true; window.__h.close()`);
check("close() reason after guard allows", await waitLog("closed:close") &&
  (await log()) === "will:close|did:close|closed:close", await log());
await clean("dialog close");

// 备注: 5. Actions 选中 + Escape
await run(`window.__log.length=0;
  window.__api.showActions({actions:[{label:"Delete",role:"destructive"},{label:"Cancel",role:"cancel"}],
    onDidDismiss:(r)=>window.__log.push("did:"+r.reason)})
  .then((r)=>window.__log.push("closed:"+r.reason+":"+(r.action?.label??"null")));`);
await sleep(600);
await evaluate(`[...document.querySelectorAll(".ad-actionsheet-row")].find(b=>b.textContent==="Delete").click()`);
check("actionsheet selected", await waitLog("closed:selected:Delete"), await log());
await run(`window.__log.length=0;
  window.__api.showActions({actions:[{label:"A"}]})
  .then((r)=>window.__log.push("closed:"+r.reason));`);
await sleep(600); await esc();
check("actionsheet escape", await waitLog("closed:escape"), await log());
await clean("actionsheet");

// 备注: 6. Menu 选中 / 遮罩
await run(`window.__log.length=0;
  const b=document.createElement("button"); b.id="anchor"; b.textContent="A"; document.body.appendChild(b);
  window.__api.showMenu({anchor:b,items:[{label:"One"},{label:"Two"}],
    onDidDismiss:(r)=>window.__log.push("did:"+r.reason)})
  .then((r)=>window.__log.push("closed:"+r.reason+":"+(r.action?.label??"null")));`);
await sleep(600);
await evaluate(`[...document.querySelectorAll(".ad-menu-row, .ad-menu button")].find(x=>x.textContent.includes("Two"))?.click()`);
check("menu selected", await waitLog("closed:selected:Two"), await log());
await clean("menu");

// 备注: 7. Sheet 遮罩 / Escape / handle close / 拖拽关闭
for (const [mode, reason] of [["mask", "mask"], ["escape", "escape"], ["close", "close"]]) {
  await run(`window.__log.length=0;
    window.__h = window.__api.showSheet({title:"S",children:"body",
      onWillDismiss:(r)=>window.__log.push("will:"+r.reason),
      onDidDismiss:(r)=>window.__log.push("did:"+r.reason)});
    window.__h.closed.then(()=>window.__log.push("closed"));`);
  await sleep(700);
  if (mode === "mask") await evaluate(`document.querySelector(".ad-sheet-scrim").click()`);
  else if (mode === "escape") await esc();
  else await evaluate(`window.__h.close()`);
  check(`sheet ${mode} reason=${reason}`, await waitLog("closed") &&
    (await log()) === `will:${reason}|did:${reason}|closed`, await log());
  await clean(`sheet ${mode}`);
}
// 备注: 拖拽：合成 PointerEvent 向下拖过阈值（stub setPointerCapture）
await run(`window.__log.length=0;
  window.__h = window.__api.showSheet({title:"S",children:"body",
    onDidDismiss:(r)=>window.__log.push("did:"+r.reason)});
  window.__h.closed.then(()=>window.__log.push("closed"));`);
await sleep(700);
await run(`HTMLElement.prototype.setPointerCapture = function(){};
  const z=document.querySelector(".ad-sheet-grabber-zone");
  const fire=(t,y)=>z.dispatchEvent(new PointerEvent(t,{pointerId:1,clientY:y,bubbles:true}));
  fire("pointerdown",200); fire("pointermove",700);`);
await sleep(200);
await evaluate(`document.querySelector(".ad-sheet-grabber-zone")
  .dispatchEvent(new PointerEvent("pointerup",{pointerId:1,clientY:700,bubbles:true}))`);
check("sheet drag dismiss reason=mask", await waitLog("closed") && (await log()).includes("did:mask"), await log());
await clean("sheet drag");

// 备注: 8. Toast 队列 FIFO + 排队中 close 不再出现
await run(`window.__log.length=0;
  const t1=window.__api.toast("first",{duration:700,
    onWillDismiss:(r)=>window.__log.push("will1:"+r.reason),
    onDidDismiss:(r)=>window.__log.push("did1:"+r.reason)});
  t1.closed.then(()=>window.__log.push("closed1"));
  const t2=window.__api.toast("second",{duration:700,
    onDidDismiss:(r)=>window.__log.push("did2:"+r.reason)});
  t2.closed.then(()=>window.__log.push("closed2"));
  const t3=window.__api.toast("third-never",{duration:700,
    onWillDismiss:()=>window.__log.push("will3"),
    onDidDismiss:()=>window.__log.push("did3")});
  t3.closed.then(()=>window.__log.push("closed3"));
  t3.close();`);
await sleep(400);
check("toast queue: only first visible",
  await evaluate(`document.querySelectorAll(".ad-toast").length`) === 1 &&
  (await evaluate(`document.querySelector(".ad-toast")?.textContent`)).includes("first"));
check("toast first auto-dismiss reason=close", await waitLog("closed1", 4000) &&
  (await log()).includes("will1:close") && (await log()).includes("did1:close"), await log());
check("toast second shows after first", await waitLog("closed2", 4000) &&
  (await log()).includes("did2:close"), await log());
await sleep(900);
check("queued toast closed before turn never shows, no will/did",
  (await log()).includes("closed3") && !(await log()).includes("will3") && !(await log()).includes("did3") &&
  !(await evaluate(`document.body.textContent.includes("third-never")`)), await log());
await clean("toast queue");

// 备注: 9. notify 自动消失 reason=close；popover Escape
await run(`window.__log.length=0;
  window.__h=window.__api.notify({title:"N",autoDismiss:600,
    onDidDismiss:(r)=>window.__log.push("did:"+r.reason)});
  window.__h.closed.then(()=>window.__log.push("closed"));`);
check("notify auto reason=close", await waitLog("closed", 4000) && (await log()).includes("did:close"), await log());
await run(`window.__log.length=0;
  window.__h=window.__api.showPopover({anchor:document.getElementById("anchor"),children:"pop",
    onDidDismiss:(r)=>window.__log.push("did:"+r.reason)});
  window.__h.closed.then(()=>window.__log.push("closed"));`);
await sleep(600); await esc();
check("popover escape reason", await waitLog("closed") && (await log()).includes("did:escape"), await log());
await clean("popover");

// 备注: 10. 叠层 Escape 只关最上层
await run(`window.__log.length=0;
  window.__api.showSheet({title:"S",children:"x"}).closed.then(()=>window.__log.push("sheet-closed"));
  window.__api.showDialog({title:"T",actions:[{label:"OK"}]})
    .then((r)=>window.__log.push("dialog:"+r.reason));`);
await sleep(800); await esc();
check("stack escape closes dialog only", await waitLog("dialog:escape") &&
  await evaluate(`!!document.querySelector(".ad-sheet")`), await log());
await esc();
check("stack second escape closes sheet", await waitLog("sheet-closed"), await log());
await clean("stack");

console.log("LOG:", await log());
const failed = results.filter((r) => !r.pass);
console.log(`RESULT ${results.length - failed.length}/${results.length} passed`);
writeFileSync(path.join(here, "overlay-results.json"), JSON.stringify(results, null, 2));
ws.close(); proc.kill(); server.close();
process.exit(failed.length ? 1 : 0);
