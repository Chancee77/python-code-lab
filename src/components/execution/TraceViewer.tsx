import { useEffect, useMemo, useRef, useState } from "react";
import { Play, Pause, SkipBack, SkipForward, StepBack, StepForward, RotateCcw, Loader2, Square } from "lucide-react";
import { runner, type TraceResult, type TraceStep, type SerValue } from "../../services/pythonRunner";
import type { Flowchart as FC, LineExplanation } from "../../types";
import CodeEditor from "../editor/CodeEditor";
import Flowchart from "./Flowchart";
import ValueView, { typeZh, valueText } from "./ValueView";
import { PyStatusPanel } from "../common/ui";
import { diagnose } from "../../utils/diagnose";

interface Props {
  codes: { label: string; code: string }[];
  defaultInput: string;
  flow?: FC;              // 只對第 0 個程式同步
  explanations?: LineExplanation[];
  allowEdit?: boolean;    // 允許追蹤自己修改的程式
  title?: string;
}

function varsOf(step?: TraceStep) {
  const m = new Map<string, SerValue>();
  if (!step) return m;
  step.frames.forEach((f) => Object.entries(f.vars).forEach(([k, v]) => m.set(f.name + "::" + k, v)));
  return m;
}

export default function TraceViewer({ codes, defaultInput, flow, explanations, allowEdit = false, title }: Props) {
  const [ci, setCi] = useState(0);
  const [code, setCode] = useState(codes[0].code);
  const [input, setInput] = useState(defaultInput);
  const [res, setRes] = useState<TraceResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [k, setK] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(700);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => { setCode(codes[ci].code); setRes(null); setK(0); }, [ci, codes]);

  const run = async () => {
    setBusy(true); setPlaying(false);
    const r = await runner.trace(code, input, { maxSteps: 1500, timeoutMs: 10000 });
    setRes(r); setK(0); setBusy(false);
  };

  const steps = res?.steps ?? [];
  const n = steps.length;
  const step = steps[k];
  const prev = k > 0 ? steps[k - 1] : undefined;

  useEffect(() => {
    if (!playing) { if (timer.current) clearInterval(timer.current); return; }
    timer.current = setInterval(() => setK((x) => { if (x >= n - 1) { setPlaying(false); return x; } return x + 1; }), speed);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [playing, speed, n]);

  const prevVars = useMemo(() => varsOf(prev), [prev]);
  const isMain = ci === 0 && code === codes[0].code;
  const nextLine = step && step.event !== "end" ? step.line : null;
  const doneLine = prev ? prev.line : null;
  const expl = isMain && explanations ? explanations.find((e) => e.line === doneLine) : undefined;
  const stdoutNow = res ? res.stdout.slice(0, step?.outLen ?? 0) : "";
  const codeLines = code.split("\n");

  const describe = () => {
    if (!step) return "";
    if (step.event === "call") return `呼叫函數 ${step.func}()，進入函數內部，參數已經收到值。`;
    if (step.event === "return") return `函數 ${step.func}() 執行 return，回傳值 = ${step.ret ? valueText(step.ret) : "None"}，回到呼叫它的地方。`;
    if (step.event === "end") return "程式執行完畢。";
    const parts: string[] = [];
    if (doneLine) parts.push(`剛執行完第 ${doneLine} 行：${(codeLines[doneLine - 1] ?? "").trim()}`);
    parts.push(`接下來要執行第 ${step.line} 行：${(codeLines[step.line - 1] ?? "").trim()}`);
    return parts.join("　→　");
  };

  return (
    <div className="space-y-3">
      {title && <h3 className="h3">{title}</h3>}
      <div className="note-info">這裡的每一步都是<strong>真正的 Python</strong> 在瀏覽器中逐行執行（sys.settrace 追蹤）的結果，不是預先錄好的動畫。為了保護瀏覽器，最多記錄 1500 步。</div>
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0 space-y-2">
          {codes.length > 1 && (
            <div className="flex flex-wrap gap-1">
              {codes.map((c, i) => <button key={i} className={"tab " + (ci === i ? "tab-active" : "")} onClick={() => setCi(i)}>{c.label}</button>)}
            </div>
          )}
          <CodeEditor value={code} onChange={allowEdit ? setCode : undefined} readOnly={!allowEdit} traceLine={nextLine} errorLine={res?.errorLine ?? null} height="260px" label={allowEdit ? "可修改後重新追蹤" : "參考程式（唯讀）"} />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">自訂輸入資料（每一行對應一次 input()）</label>
          <textarea className="input h-28 font-mono" value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} />
          <div className="flex gap-2">
            <button className="btn btn-primary flex-1 justify-center" onClick={run} disabled={busy}>{busy ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}產生執行過程</button>
            {busy && <button className="btn btn-danger" onClick={() => runner.stop()}><Square size={14} />停止</button>}
          </div>
          <button className="btn btn-sm w-full justify-center" onClick={() => setInput(defaultInput)}><RotateCcw size={12} />還原範例輸入</button>
          <PyStatusPanel />
        </div>
      </div>

      {res && (res.status === "syntax_error" || (res.status !== "ok" && n === 0)) && (
        <div className="note-err"><pre className="whitespace-pre-wrap font-mono text-xs">{res.traceback || res.errorMessage}</pre>
          {diagnose({ errorType: res.errorType, errorMessage: res.errorMessage, code }).map((d, i) => <p key={i}>💡 {d}</p>)}</div>
      )}

      {res && n > 0 && step && (
        <div className="space-y-3">
          <div className="card space-y-2 !p-3">
            <div className="flex flex-wrap items-center gap-1">
              <button className="btn btn-sm" onClick={() => { setPlaying(false); setK(0); }} title="重設到第一步"><SkipBack size={14} />重設</button>
              <button className="btn btn-sm" onClick={() => setK(Math.max(0, k - 1))} disabled={k === 0} title="上一步"><StepBack size={14} />上一步</button>
              <button className="btn btn-sm btn-primary" onClick={() => { if (k >= n - 1) setK(0); setPlaying(!playing); }}>{playing ? <><Pause size={14} />暫停</> : <><Play size={14} />{k === 0 ? "開始" : "自動播放"}</>}</button>
              <button className="btn btn-sm" onClick={() => setK(Math.min(n - 1, k + 1))} disabled={k >= n - 1} title="下一步">下一步<StepForward size={14} /></button>
              <button className="btn btn-sm" onClick={() => { setPlaying(false); setK(n - 1); }} title="跳到最後"><SkipForward size={14} /></button>
              <label className="ml-2 flex items-center gap-1 text-xs">速度<input type="range" min={150} max={1800} step={50} value={1950 - speed} onChange={(e) => setSpeed(1950 - Number(e.target.value))} className="w-24 accent-blue-600" /></label>
              <label className="ml-auto flex items-center gap-1 text-xs">跳到第<input type="number" className="input w-20" min={1} max={n} value={k + 1} onChange={(e) => { const v = Number(e.target.value); if (v >= 1 && v <= n) setK(v - 1); }} />步 / 共 {n} 步</label>
            </div>
            <input type="range" min={0} max={n - 1} value={k} onChange={(e) => { setPlaying(false); setK(Number(e.target.value)); }} className="w-full accent-blue-600" aria-label="執行進度" />
            {res.truncated && <div className="note-warn">程式步數超過 1500 步，只顯示前 1500 步。可以換成較小的輸入資料。</div>}
            <p className="text-sm"><span className="chip mr-1 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">白話說明</span>{describe()}</p>
            {expl && <p className="text-sm muted">📘 第 {expl.line} 行的作用：{expl.what}</p>}
          </div>

          <div className="grid gap-3 xl:grid-cols-3 [&>*]:min-w-0">
            <div className="card !p-3 xl:col-span-1">
              <h4 className="mb-2 text-sm font-semibold">變數狀態（藍色＝這一步剛改變）</h4>
              {step.frames.map((f, fi) => (
                <div key={fi} className="mb-2">
                  <div className="mb-1 text-xs font-semibold text-violet-700 dark:text-violet-300">{fi === step.frames.length - 1 && step.frames.length > 1 ? "📦 目前所在函數：" : "🌐 "}{f.name}</div>
                  {Object.keys(f.vars).length === 0 && <div className="text-xs muted">（還沒有變數）</div>}
                  <table className="w-full text-sm">
                    <tbody>
                      {Object.entries(f.vars).map(([name, v]) => {
                        const old = prevVars.get(f.name + "::" + name);
                        const changed = !old || valueText(old) !== valueText(v);
                        return (
                          <tr key={name} className={"border-b border-slate-100 align-top dark:border-slate-800 " + (changed && k > 0 ? "bg-blue-50 dark:bg-blue-950/50" : "")}>
                            <td className="py-1 pr-2 font-mono font-semibold">{name}</td>
                            <td className="py-1 pr-2 text-[11px] muted whitespace-nowrap">{typeZh(v.t)}</td>
                            <td className="py-1">
                              <ValueView v={v} highlight={changed && k > 0} />
                              {changed && k > 0 && <div className="text-[11px] muted">{old ? <>舊值：<span className="font-mono line-through">{valueText(old)}</span></> : "新建立的變數"}</div>}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ))}
              {step.event === "return" && step.ret && <div className="note-ok mt-2">函數 {step.func}() 回傳：<span className="font-mono">{valueText(step.ret)}</span></div>}
            </div>
            <div className="space-y-3">
              {step.cond && (
                <div className={"card !p-3 " + (step.cond.result === "True" ? "border-emerald-400" : "border-amber-400")}>
                  <h4 className="mb-1 text-sm font-semibold">{step.cond.kind === "while" ? "while 迴圈條件" : "if 條件判斷"}（即將計算）</h4>
                  <div className="font-mono text-sm">{step.cond.expr}</div>
                  {Object.keys(step.cond.values).length > 0 && <div className="mt-1 text-xs">代入：{Object.entries(step.cond.values).map(([a, b]) => <span key={a} className="mr-2 font-mono">{a} = {b}</span>)}</div>}
                  <div className="mt-1 text-sm">結果：<strong className={step.cond.result === "True" ? "text-emerald-600" : "text-amber-600"}>{step.cond.result === "True" ? "✓ True（成立）" : step.cond.result === "False" ? "✗ False（不成立）" : step.cond.result}</strong></div>
                </div>
              )}
              <div className="card !p-3">
                <h4 className="mb-1 text-sm font-semibold">目前輸出（stdout）</h4>
                <pre className="pre min-h-16 max-h-60 overflow-auto">{stdoutNow || " "}</pre>
              </div>
              {step.event === "end" && res.status === "runtime_error" && (
                <div className="note-err"><pre className="whitespace-pre-wrap font-mono text-xs">{res.traceback}</pre>
                  {diagnose({ errorType: res.errorType, errorMessage: res.errorMessage, code }).map((d, i) => <p key={i}>💡 {d}</p>)}</div>
              )}
              {k === n - 1 && res.status === "runtime_error" && step.event !== "end" && (
                <div className="note-err"><pre className="whitespace-pre-wrap font-mono text-xs">{res.traceback}</pre>
                  {diagnose({ errorType: res.errorType, errorMessage: res.errorMessage, code }).map((d, i) => <p key={i}>💡 {d}</p>)}</div>
              )}
            </div>
            <div className="card !p-3">
              <h4 className="mb-1 text-sm font-semibold">流程圖同步</h4>
              {flow && isMain ? <Flowchart flow={flow} activeLine={nextLine} compact /> : <p className="text-sm muted">流程圖只與第一個參考程式（未修改時）同步。</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
