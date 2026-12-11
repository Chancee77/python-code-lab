import { useState } from "react";
import { Play, Loader2, RotateCcw } from "lucide-react";
import CodeEditor from "../editor/CodeEditor";
import { runner } from "../../services/pythonRunner";
import type { RunResult } from "../../types";
import { PyStatusPanel } from "./ui";
import { diagnose } from "../../utils/diagnose";

/** 小型「試試看」執行器：真正用 Pyodide 執行 */
export default function RunBox({ code: initial, stdin: initialIn = "", height = "160px" }: { code: string; stdin?: string; height?: string }) {
  const [code, setCode] = useState(initial);
  const [stdin, setStdin] = useState(initialIn);
  const [r, setR] = useState<RunResult | null>(null);
  const [busy, setBusy] = useState(false);
  const run = async () => { setBusy(true); setR(await runner.run(code, stdin, { timeoutMs: 4000 })); setBusy(false); };
  return (
    <div className="space-y-2">
      <CodeEditor value={code} onChange={setCode} height={height} label="試試看（可修改後執行）" errorLine={r?.errorLine ?? null} />
      <div className="flex flex-wrap items-center gap-2">
        <button className="btn btn-primary btn-sm" onClick={run} disabled={busy}>{busy ? <Loader2 size={12} className="animate-spin" /> : <Play size={12} />}執行</button>
        <button className="btn btn-sm" onClick={() => { setCode(initial); setStdin(initialIn); setR(null); }}><RotateCcw size={12} />還原</button>
        <label className="flex flex-1 items-center gap-1 text-xs">輸入：<input className="input font-mono" value={stdin.replace(/\n/g, "⏎")} onChange={(e) => setStdin(e.target.value.replace(/⏎/g, "\n"))} placeholder="（每一行用 ⏎ 分隔）" /></label>
      </div>
      <PyStatusPanel />
      {r && (
        <div className={r.status === "ok" ? "" : "note-err"}>
          <pre className="pre text-xs">{r.stdout}{r.status !== "ok" ? (r.stdout ? "\n" : "") + (r.traceback || r.errorMessage || r.status) : ""}{!r.stdout && r.status === "ok" ? "（沒有輸出）" : ""}</pre>
          {r.status !== "ok" && diagnose({ errorType: r.errorType, errorMessage: r.errorMessage, code }).map((d, i) => <p key={i} className="text-sm">💡 {d}</p>)}
        </div>
      )}
    </div>
  );
}

export function MiniQuiz({ q }: { q: { q: string; options: string[]; answer: number; why: string } }) {
  const [c, setC] = useState<number | null>(null);
  return (
    <div className="rounded-lg border p-2 dark:border-slate-700">
      <div className="mb-1 text-sm font-medium">✍️ 小測驗：{q.q}</div>
      <div className="flex flex-wrap gap-1">{q.options.map((o, i) => <button key={i} className={"btn btn-sm font-mono " + (c === i ? (i === q.answer ? "btn-success" : "btn-danger") : "")} onClick={() => setC(i)}>{o}</button>)}</div>
      {c !== null && <div className={"mt-1 text-sm " + (c === q.answer ? "text-emerald-700 dark:text-emerald-300" : "text-red-700 dark:text-red-300")}>{c === q.answer ? "✓ 答對了！" : "✗ 再想想。"}{q.why}</div>}
    </div>
  );
}
