/// <reference lib="webworker" />
// Python Code Lab 2.0 — 在獨立 Web Worker 中執行 Pyodide。
// 主執行緒若偵測到超時或學生按下「停止」，會直接 terminate() 這個 Worker 再重建，
// 因此不需要 SharedArrayBuffer，也不依賴 GitHub Pages 無法設定的 HTTP Header。
import pyCore from "./pyCore.py?raw";

declare const self: DedicatedWorkerGlobalScope;

type Msg =
  | { type: "init"; indexURL: string }
  | { type: "run"; id: number; code: string; stdin: string; maxOut: number }
  | { type: "trace"; id: number; code: string; stdin: string; maxSteps: number }
  | { type: "check_power"; id: number; code: string };

let py: any = null;
let fns: { run: any; trace: any; check_power: any } | null = null;

function post(m: unknown) { self.postMessage(m); }

function lockDown() {
  // 降低學生程式透過 Pyodide 的 JS 橋接存取網路或瀏覽器儲存空間的機會。
  // 注意：這不是完整的安全沙箱。
  const blocked = () => Promise.reject(new Error("網路功能已停用"));
  try { (self as any).fetch = blocked; } catch { /* ignore */ }
  for (const k of ["XMLHttpRequest", "WebSocket", "EventSource", "indexedDB", "caches", "importScripts"]) {
    try { Object.defineProperty(self, k, { value: undefined, configurable: false, writable: false }); } catch { /* ignore */ }
  }
}

async function init(indexURL: string) {
  try {
    post({ type: "status", stage: "download", message: "下載 Python 執行環境（Pyodide）…" });
    const mod: any = await import(/* @vite-ignore */ indexURL + "pyodide.mjs");
    post({ type: "status", stage: "init", message: "啟動 Python 直譯器與標準函式庫…" });
    py = await mod.loadPyodide({ indexURL });
    post({ type: "status", stage: "setup", message: "準備執行環境…" });
    const ns = py.globals.get("dict")();
    py.runPython(pyCore, { globals: ns });
    fns = { run: ns.get("run"), trace: ns.get("trace"), check_power: ns.get("check_power") };
    const version = py.runPython("import sys; sys.version.split()[0]");
    lockDown();
    post({ type: "ready", version, pyodideVersion: mod.version ?? "" });
  } catch (e: any) {
    post({ type: "load_error", message: String(e?.message ?? e) });
  }
}

self.onmessage = (ev: MessageEvent<Msg>) => {
  const m = ev.data;
  if (m.type === "init") { init(m.indexURL); return; }
  if (!fns) { post({ type: "result", id: (m as any).id, error: "Python 尚未載入完成" }); return; }
  try {
    let json = "";
    if (m.type === "run") json = fns.run(m.code, m.stdin, m.maxOut);
    else if (m.type === "trace") json = fns.trace(m.code, m.stdin, m.maxSteps);
    else if (m.type === "check_power") json = fns.check_power(m.code);
    post({ type: "result", id: m.id, json });
  } catch (e: any) {
    post({ type: "result", id: (m as any).id, error: String(e?.message ?? e) });
  }
};
