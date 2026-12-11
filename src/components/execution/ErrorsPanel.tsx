import { useState } from "react";
import type { CommonError } from "../../types";
import CodeEditor from "../editor/CodeEditor";
import { runner } from "../../services/pythonRunner";
import type { RunResult } from "../../types";
import { Play, Loader2, XCircle, CheckCircle2 } from "lucide-react";
import { PyStatusPanel } from "../common/ui";

function Out({ r, title, bad }: { r: RunResult | null; title: string; bad: boolean }) {
  if (!r) return null;
  return (
    <div className={bad ? "note-err" : "note-ok"}>
      <div className="mb-1 flex items-center gap-1 font-semibold">{bad ? <XCircle size={14} /> : <CheckCircle2 size={14} />}{title}（真正執行結果）</div>
      <pre className="whitespace-pre-wrap font-mono text-xs">{r.stdout || ""}{r.status !== "ok" ? "\n" + (r.traceback || r.errorMessage || r.status) : ""}{!r.stdout && r.status === "ok" ? "（沒有輸出）" : ""}</pre>
    </div>
  );
}

export default function ErrorsPanel({ errors, defaultInput }: { errors: CommonError[]; defaultInput: string }) {
  const [i, setI] = useState(0);
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<{ wrong: RunResult; fixed: RunResult; input: string } | null>(null);
  const e = errors[i];
  const input = e.sampleInput ?? defaultInput;
  const run = async () => {
    setBusy(true);
    const wrong = await runner.run(e.wrongCode, input, { timeoutMs: 4000 });
    const fixed = await runner.run(e.fixedCode, input, { timeoutMs: 4000 });
    setRes({ wrong, fixed, input });
    setBusy(false);
  };
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1">
        {errors.map((x, k) => <button key={k} className={"tab border border-slate-200 dark:border-slate-700 " + (k === i ? "tab-active" : "")} onClick={() => { setI(k); setRes(null); }}>{k + 1}. {x.title}</button>)}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="chip bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200">{e.kind}</span>
        <span className="chip bg-slate-100 dark:bg-slate-800">錯誤位置：第 {e.line} 行</span>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div><div className="mb-1 text-sm font-semibold text-red-600">✗ 錯誤版本</div><CodeEditor value={e.wrongCode} readOnly errorLine={e.line} height="230px" toolbar={false} /></div>
        <div><div className="mb-1 text-sm font-semibold text-emerald-600">✓ 修正版本</div><CodeEditor value={e.fixedCode} readOnly height="230px" toolbar={false} /></div>
      </div>
      <div className="grid gap-2 md:grid-cols-3">
        <div className="rounded-lg border p-2 dark:border-slate-700"><div className="text-xs font-bold text-red-600">發生了什麼？</div><p className="text-sm">{e.explanation}</p></div>
        <div className="rounded-lg border p-2 dark:border-slate-700"><div className="text-xs font-bold text-amber-600">為什麼會這樣？</div><p className="text-sm">{e.cause}</p></div>
        <div className="rounded-lg border p-2 dark:border-slate-700"><div className="text-xs font-bold text-emerald-600">如何避免</div><p className="text-sm">{e.avoid}</p></div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button className="btn btn-primary" onClick={run} disabled={busy}>{busy ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}執行比較（錯誤 vs 正確）</button>
        <span className="text-xs muted">使用輸入：<code className="code">{input.replace(/\n/g, " ⏎ ")}</code></span>
      </div>
      <PyStatusPanel />
      {res && <div className="grid gap-2 md:grid-cols-2"><Out r={res.wrong} title="錯誤版本" bad /><Out r={res.fixed} title="修正版本" bad={false} /></div>}
    </div>
  );
}
