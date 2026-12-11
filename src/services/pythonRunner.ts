import type { RunResult, PowerViolation } from "../types";

export const PYODIDE_VERSION = "0.26.4";
const DEFAULT_CDN = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

/** Pyodide 位置：預設 CDN；學校內網可設定 VITE_PYODIDE_BASE=./pyodide/ 改用自架資源 */
export function pyodideIndexURL(): string {
  const env = (import.meta as any).env?.VITE_PYODIDE_BASE as string | undefined;
  const base = env && env.trim() ? env.trim() : DEFAULT_CDN;
  const abs = new URL(base, document.baseURI).href;
  return abs.endsWith("/") ? abs : abs + "/";
}

export type PyStatus =
  | { state: "idle" }
  | { state: "loading"; stage: string; message: string; startedAt: number }
  | { state: "ready"; version: string }
  | { state: "error"; message: string };

export interface TraceStep {
  line: number;
  event: "line" | "return" | "call" | "end";
  func: string;
  frames: { name: string; vars: Record<string, SerValue> }[];
  outLen: number;
  cond?: { expr: string; kind: string; result: string; values: Record<string, string> };
  ret?: SerValue;
}
export interface SerValue {
  t: string;
  r?: string;
  items?: SerValue[];
  entries?: [SerValue, SerValue][];
  more?: number;
}
export interface TraceResult {
  status: "ok" | "syntax_error" | "runtime_error" | "output_limit" | "timeout" | "stopped" | "load_error";
  steps: TraceStep[];
  stdout: string;
  truncated: boolean;
  errorType?: string;
  errorLine?: number;
  errorMessage?: string;
  traceback?: string;
}

type Pending = { resolve: (v: any) => void; kind: string };

class PythonRunner {
  private worker: Worker | null = null;
  private status: PyStatus = { state: "idle" };
  private listeners = new Set<(s: PyStatus) => void>();
  private readyPromise: Promise<void> | null = null;
  private readyResolve: (() => void) | null = null;
  private readyReject: ((e: Error) => void) | null = null;
  private pending = new Map<number, Pending>();
  private nextId = 1;
  private busy = false;

  getStatus() { return this.status; }
  isBusy() { return this.busy; }

  subscribe(fn: (s: PyStatus) => void) {
    this.listeners.add(fn);
    fn(this.status);
    return () => { this.listeners.delete(fn); };
  }

  private setStatus(s: PyStatus) {
    this.status = s;
    this.listeners.forEach((f) => f(s));
  }

  /** 延遲載入：第一次需要執行 Python 時才建立 Worker 與下載 Pyodide */
  ensureReady(): Promise<void> {
    if (this.readyPromise) return this.readyPromise;
    this.readyPromise = new Promise<void>((res, rej) => { this.readyResolve = res; this.readyReject = rej; });
    this.readyPromise.catch(() => {});
    this.spawn();
    return this.readyPromise;
  }

  private spawn() {
    const w = new Worker(new URL("../workers/python.worker.ts", import.meta.url), { type: "module" });
    this.worker = w;
    this.setStatus({ state: "loading", stage: "start", message: "建立 Python 執行緒…", startedAt: Date.now() });
    w.onmessage = (ev) => this.onMessage(ev.data);
    w.onerror = (ev) => {
      this.fail(`Python 執行緒發生錯誤：${ev.message || "無法載入 Worker"}`);
    };
    w.postMessage({ type: "init", indexURL: pyodideIndexURL() });
  }

  private fail(message: string) {
    this.setStatus({ state: "error", message });
    this.readyReject?.(new Error(message));
    this.readyPromise = null;
    this.worker?.terminate();
    this.worker = null;
    this.flushPending({ __loadError: message });
  }

  private onMessage(m: any) {
    if (m.type === "status") {
      const started = this.status.state === "loading" ? this.status.startedAt : Date.now();
      this.setStatus({ state: "loading", stage: m.stage, message: m.message, startedAt: started });
    } else if (m.type === "ready") {
      this.setStatus({ state: "ready", version: m.version });
      this.readyResolve?.();
    } else if (m.type === "load_error") {
      this.fail(`無法載入 Python 執行環境：${m.message}。請確認網路連線（或學校防火牆是否封鎖 cdn.jsdelivr.net），再按「重試」。`);
    } else if (m.type === "result") {
      const p = this.pending.get(m.id);
      if (!p) return;
      this.pending.delete(m.id);
      p.resolve(m);
    }
  }

  private flushPending(value: any) {
    this.pending.forEach((p) => p.resolve(value));
    this.pending.clear();
  }

  /** 強制停止：終止 Worker（真正停止無窮迴圈），之後重新建立 */
  stop(reason: "stopped" | "timeout" = "stopped") {
    if (!this.worker) return;
    this.worker.terminate();
    this.worker = null;
    this.readyPromise = null;
    this.flushPending({ __stopped: reason });
    this.setStatus({ state: "idle" });
    this.busy = false;
    // 背景重新建立，讓下一次執行不用等太久
    setTimeout(() => { this.ensureReady().catch(() => {}); }, 50);
  }

  retry() {
    this.readyPromise = null;
    this.setStatus({ state: "idle" });
    return this.ensureReady();
  }

  private async call(msg: any, timeoutMs: number): Promise<any> {
    await this.ensureReady();
    const id = this.nextId++;
    const worker = this.worker!;
    return new Promise((resolve) => {
      let timer: ReturnType<typeof setTimeout> | null = null;
      this.pending.set(id, {
        kind: msg.type,
        resolve: (v) => { if (timer) clearTimeout(timer); resolve(v); },
      });
      timer = setTimeout(() => {
        if (this.pending.has(id)) this.stop("timeout");
      }, timeoutMs);
      worker.postMessage({ ...msg, id });
    });
  }

  async run(code: string, stdin: string, opts: { timeoutMs?: number; maxOut?: number } = {}): Promise<RunResult> {
    const t0 = performance.now();
    this.busy = true;
    try {
      const m = await this.call({ type: "run", code, stdin, maxOut: opts.maxOut ?? 100000 }, opts.timeoutMs ?? 5000);
      return this.toRunResult(m, t0, opts.timeoutMs ?? 5000);
    } catch (e: any) {
      return { status: "load_error", stdout: "", stderr: String(e?.message ?? e), errorMessage: String(e?.message ?? e), timeMs: 0 };
    } finally {
      this.busy = false;
    }
  }

  private toRunResult(m: any, t0: number, timeoutMs: number): RunResult {
    if (m.__stopped === "timeout") {
      return { status: "timeout", stdout: "", stderr: "", errorMessage: `執行超過 ${timeoutMs / 1000} 秒，已強制停止（可能是無窮迴圈）`, timeMs: Math.round(performance.now() - t0) };
    }
    if (m.__stopped) return { status: "stopped", stdout: "", stderr: "", errorMessage: "已停止執行", timeMs: Math.round(performance.now() - t0) };
    if (m.__loadError) return { status: "load_error", stdout: "", stderr: m.__loadError, errorMessage: m.__loadError, timeMs: 0 };
    if (m.error) return { status: "runtime_error", stdout: "", stderr: m.error, errorMessage: m.error, timeMs: 0 };
    return JSON.parse(m.json) as RunResult;
  }

  async trace(code: string, stdin: string, opts: { timeoutMs?: number; maxSteps?: number } = {}): Promise<TraceResult> {
    this.busy = true;
    try {
      const m = await this.call({ type: "trace", code, stdin, maxSteps: opts.maxSteps ?? 1500 }, opts.timeoutMs ?? 8000);
      if (m.__stopped) return { status: m.__stopped === "timeout" ? "timeout" : "stopped", steps: [], stdout: "", truncated: false, errorMessage: m.__stopped === "timeout" ? "追蹤時間過長，已停止" : "已停止" };
      if (m.__loadError) return { status: "load_error", steps: [], stdout: "", truncated: false, errorMessage: m.__loadError };
      if (m.error) return { status: "runtime_error", steps: [], stdout: "", truncated: false, errorMessage: m.error };
      return JSON.parse(m.json) as TraceResult;
    } catch (e: any) {
      return { status: "load_error", steps: [], stdout: "", truncated: false, errorMessage: String(e?.message ?? e) };
    } finally {
      this.busy = false;
    }
  }

  async checkPower(code: string): Promise<PowerViolation[]> {
    const m = await this.call({ type: "check_power", code }, 3000);
    if (!m.json) return [];
    return JSON.parse(m.json);
  }
}

export const runner = new PythonRunner();
