// 排序互動實驗室的共用元件
import React, { useEffect, useRef, useState } from "react";
import { Play, Pause, StepBack, StepForward, SkipBack, CheckCircle2, XCircle, ChevronLeft, ChevronRight, Loader2, Lightbulb, ChevronDown } from "lucide-react";
import type { SimStep } from "./engine";
import { useStore } from "../hooks/useStore";
import CodeEditor from "../components/editor/CodeEditor";
import { runner } from "../services/pythonRunner";
import { diagnose } from "../utils/diagnose";
import { PyStatusPanel } from "../components/common/ui";
import { Inline } from "../components/common/Rich";
import type { RunResult } from "../types";
import { useSortLab } from "./store";
import { SOLUTIONS } from "./solutions";

// ===== 顏色與狀態（顏色之外一定搭配文字或圖示） =====
export const SL = {
  idle: { bg: "#3b82f6", soft: "bg-blue-100 border-blue-500 dark:bg-blue-950", label: "未確定", icon: "" },
  cmp: { bg: "#eab308", soft: "bg-yellow-100 border-yellow-500 dark:bg-yellow-900/60", label: "比較中", icon: "?" },
  swap: { bg: "#ef4444", soft: "bg-red-100 border-red-500 dark:bg-red-950", label: "交換／移動", icon: "⇄" },
  done: { bg: "#10b981", soft: "bg-emerald-100 border-emerald-500 dark:bg-emerald-950", label: "已確定", icon: "✓" },
  special: { bg: "#8b5cf6", soft: "bg-violet-100 border-violet-500 dark:bg-violet-950", label: "最小值候選", icon: "★" },
} as const;
type St = keyof typeof SL;

export function stateOf(step: SimStep, i: number, specialKey?: string): St {
  if (step.swap?.includes(i)) return "swap";
  if (step.compare?.includes(i)) return "cmp";
  if (specialKey && step.pointers[specialKey] === i) return "special";
  if (step.sorted[i]) return "done";
  return "idle";
}

export function Legend({ special }: { special?: string }) {
  const items: St[] = ["idle", "cmp", "swap", "done", ...(special ? ["special" as St] : [])];
  return (
    <div className="flex flex-wrap gap-2 text-xs" aria-label="顏色說明">
      {items.map((k) => (
        <span key={k} className={"inline-flex items-center gap-1 rounded border px-1.5 py-0.5 " + SL[k].soft}>
          <span className="inline-block h-3 w-3 rounded-sm" style={{ background: SL[k].bg }} />
          {SL[k].icon && <b>{SL[k].icon}</b>}{k === "special" ? special : SL[k].label}
        </span>
      ))}
    </div>
  );
}

/** 陣列格子：上方是元素值，下方是索引，指標顯示 i、j…；狀態用顏色＋圖示＋文字 */
export function ArrayCells({ arr, step, specialKey, pointerNames, small }: { arr: number[] | string[]; step?: SimStep; specialKey?: string; pointerNames?: string[]; small?: boolean }) {
  return (
    <div className="overflow-x-auto pb-1">
      <div className="flex gap-1.5 px-1 pt-5">
        {arr.map((v, i) => {
          const st = step ? stateOf(step, i, specialKey) : "idle";
          const ptrs = step ? Object.entries(step.pointers).filter(([k, p]) => p === i && (!pointerNames || pointerNames.includes(k))).map(([k]) => k) : [];
          return (
            <div key={i} className="relative flex flex-col items-center">
              {ptrs.length > 0 && <div className="absolute -top-5 whitespace-nowrap rounded bg-slate-800 px-1 text-[10px] font-mono text-white dark:bg-slate-200 dark:text-slate-900">↓{ptrs.join(",")}</div>}
              <div className={"sl-cell flex flex-col items-center justify-center rounded-lg border-2 font-mono font-bold " + (small ? "h-10 min-w-10 text-sm" : "h-14 min-w-14 text-lg") + " " + SL[st].soft} title={SL[st].label}>
                <span>{String(v)}</span>
                {SL[st].icon && <span className="text-[10px] leading-none">{SL[st].icon}</span>}
              </div>
              <div className="mt-0.5 font-mono text-[11px] muted">[{i}]</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function BarsView({ step, specialKey, height = 150 }: { step: SimStep; specialKey?: string; height?: number }) {
  const max = Math.max(1, ...step.arr.map((x) => Math.abs(x)));
  return (
    <div className="flex items-end gap-1 overflow-x-auto" style={{ height: height + 34 }} role="img" aria-label={"長條圖：" + step.arr.join("、")}>
      {step.arr.map((v, i) => {
        const st = stateOf(step, i, specialKey);
        return (
          <div key={i} className="flex min-w-7 flex-1 flex-col items-center" style={{ maxWidth: 56 }}>
            <div className="font-mono text-[11px] font-semibold">{v}{SL[st].icon && <span className="ml-0.5">{SL[st].icon}</span>}</div>
            <div className="sl-bar w-full rounded-t" style={{ height: Math.max(3, (Math.abs(v) / max) * height), background: SL[st].bg }} />
            <div className="text-[10px] muted">[{i}]</div>
          </div>
        );
      })}
    </div>
  );
}

// ===== 步進控制（尊重「減少動態效果」設定） =====
export function useSteps(total: number, resetKey: unknown) {
  const { ui } = useStore();
  const [k, setK] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(800);
  useEffect(() => { setK(0); setPlaying(false); }, [resetKey, total]);
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setK((x) => { if (x >= total - 1) { setPlaying(false); return x; } return x + 1; }), ui.reduceMotion ? Math.max(speed, 1200) : speed);
    return () => clearInterval(t);
  }, [playing, speed, total, ui.reduceMotion]);
  return { k: Math.min(k, Math.max(0, total - 1)), setK, playing, setPlaying, speed, setSpeed, total };
}

export function Controls({ s, label = "教學模擬" }: { s: ReturnType<typeof useSteps>; label?: string }) {
  const { k, setK, playing, setPlaying, speed, setSpeed, total } = s;
  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center gap-1">
        <span className="chip bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200" title="這個動畫由 JavaScript 依照程式的規則模擬（已用真正的 Python 逐行驗證）；你自己寫的程式會真正交給 Python 執行。">{label}</span>
        <button className="btn btn-sm" onClick={() => { setPlaying(false); setK(0); }}><SkipBack size={12} />重新開始</button>
        <button className="btn btn-sm" onClick={() => { setPlaying(false); setK(Math.max(0, k - 1)); }} disabled={k === 0}><StepBack size={12} />上一步</button>
        <button className="btn btn-sm btn-primary" onClick={() => { if (k >= total - 1) setK(0); setPlaying(!playing); }}>{playing ? <><Pause size={12} />暫停</> : <><Play size={12} />開始播放</>}</button>
        <button className="btn btn-sm" onClick={() => { setPlaying(false); setK(Math.min(total - 1, k + 1)); }} disabled={k >= total - 1}>下一步<StepForward size={12} /></button>
        <label className="flex items-center gap-1 text-xs">慢<input type="range" min={100} max={2000} step={100} value={2100 - speed} onChange={(e) => setSpeed(2100 - Number(e.target.value))} className="w-24 accent-blue-600" aria-label="播放速度" />快</label>
        <span className="ml-auto text-xs muted">第 {total ? k + 1 : 0} / {total} 步</span>
      </div>
      <input type="range" min={0} max={Math.max(0, total - 1)} value={k} onChange={(e) => { setPlaying(false); setK(Number(e.target.value)); }} className="w-full accent-blue-600" aria-label="動畫進度" />
    </div>
  );
}

/** 程式碼（唯讀）＋高亮目前執行行 */
export function CodeView({ code, line, height }: { code: string; line?: number | null; height?: string }) {
  const lines = code.split("\n").length;
  return <CodeEditor value={code} readOnly traceLine={line ?? null} height={height ?? `${Math.min(420, 26 + lines * 22)}px`} toolbar={false} />;
}

export function VarTable({ vars, highlight = [] }: { vars: Record<string, string>; highlight?: string[] }) {
  return (
    <table className="w-full text-sm">
      <thead><tr><th className="text-left">變數</th><th className="text-left">目前的值</th></tr></thead>
      <tbody>
        {Object.entries(vars).map(([k, v]) => (
          <tr key={k} className={highlight.includes(k) ? "bg-yellow-50 dark:bg-yellow-900/30" : ""}><td className="pr-2 font-mono font-semibold">{k}</td><td className="font-mono break-all">{v}</td></tr>
        ))}
      </tbody>
    </table>
  );
}

// ===== 九步驟概念卡：生活化情境 → 白話 → 圖像 → 手動 → 語法 → 逐行 → 常見錯誤 → 小測驗 → 實作 =====
export const CONCEPT_PARTS = ["生活化情境", "白話解釋", "圖像示範", "手動操作", "Python 語法", "程式逐行解說", "常見錯誤", "小測驗", "實作練習"] as const;
export interface ConceptParts { life: React.ReactNode; plain: React.ReactNode; picture: React.ReactNode; hands: React.ReactNode; syntax: React.ReactNode; lines: React.ReactNode; mistakes: React.ReactNode; quiz: React.ReactNode; practice: React.ReactNode }

export function Concept({ id, title, icon, parts }: { id: string; title: string; icon?: string; parts: ConceptParts }) {
  const { lab, mark } = useSortLab();
  const [k, setK] = useState(0);
  const body = [parts.life, parts.plain, parts.picture, parts.hands, parts.syntax, parts.lines, parts.mistakes, parts.quiz, parts.practice];
  const seen = lab.conceptSeen[id] ?? 0;
  const go = (n: number) => { setK(n); if (n > seen) mark({ conceptSeen: { ...lab.conceptSeen, [id]: n } }); };
  const top = useRef<HTMLDivElement>(null);
  return (
    <section className="card space-y-3" ref={top} id={id}>
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="h2">{icon} {title}</h2>
        <span className="chip ml-auto bg-slate-100 dark:bg-slate-800">{seen >= 8 ? "✓ 九個步驟都看過了" : `已看到第 ${seen + 1} / 9 步`}</span>
      </div>
      <ol className="flex flex-wrap gap-1" aria-label="學習步驟">
        {CONCEPT_PARTS.map((p, i) => (
          <li key={p}><button className={"tab border border-slate-200 text-xs dark:border-slate-700 " + (i === k ? "tab-active" : "")} aria-current={i === k ? "step" : undefined} onClick={() => go(i)}>{i <= seen ? "✓" : "○"} {i + 1}. {p}</button></li>
        ))}
      </ol>
      <div className="min-h-32 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
        <div className="mb-2 text-sm font-semibold text-blue-700 dark:text-blue-300">步驟 {k + 1}：{CONCEPT_PARTS[k]}</div>
        {body[k]}
      </div>
      <div className="flex justify-between">
        <button className="btn btn-sm" disabled={k === 0} onClick={() => go(k - 1)}><ChevronLeft size={14} />上一步</button>
        <button className="btn btn-sm btn-primary" disabled={k === 8} onClick={() => go(k + 1)}>下一步：{CONCEPT_PARTS[Math.min(8, k + 1)]}<ChevronRight size={14} /></button>
      </div>
    </section>
  );
}

// ===== 逐行解說表 =====
export interface LineNote { code: string; syntax: string; plain: string; why?: string; before?: string; after?: string; vars?: string; ifDeleted?: string; mistake?: string }
export function LineNotes({ notes, full = false }: { notes: LineNote[]; full?: boolean }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="space-y-1">
      {notes.map((n, i) => (
        <div key={i} className="rounded-lg border dark:border-slate-700">
          <button className="flex w-full items-center gap-2 p-2 text-left" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
            <span className="font-mono text-xs muted">{i + 1}</span><code className="code flex-1 whitespace-pre-wrap">{n.code}</code><span className="chip bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">{n.syntax}</span><ChevronDown size={14} className={open === i ? "rotate-180" : ""} />
          </button>
          {open === i && (
            <div className="grid gap-1 border-t p-2 text-sm dark:border-slate-700 md:grid-cols-2">
              <Field k="① 語法名稱" v={n.syntax} /><Field k="② 白話解釋" v={n.plain} />
              {n.why && <Field k="③ 為什麼需要" v={n.why} />}
              {(full || n.before) && n.before && <Field k="④ 執行前" v={n.before} mono />}
              {(full || n.after) && n.after && <Field k="⑤ 執行後" v={n.after} mono />}
              {n.vars && <Field k="⑥ 變數變化" v={n.vars} mono />}
              {n.ifDeleted && <Field k="⑦ 刪掉這行會怎樣" v={n.ifDeleted} />}
              {n.mistake && <Field k="⑧ 常見寫錯" v={n.mistake} />}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
function Field({ k, v, mono }: { k: string; v: string; mono?: boolean }) {
  return <div className="rounded bg-slate-50 p-1.5 dark:bg-slate-800/60"><div className="text-xs font-semibold muted">{k}</div><div className={mono ? "font-mono text-xs whitespace-pre-wrap break-all" : ""}><Inline text={v} /></div></div>;
}

// ===== 小測驗（單選／是非／預測輸出） =====
export interface QQ { id: string; q: string; code?: string; options: string[]; answer: number; why: string }
export function Quiz({ items }: { items: QQ[] }) {
  const { lab, mark } = useSortLab();
  return (
    <div className="space-y-2">
      {items.map((it) => <QuizItem key={it.id} it={it} done={lab.quiz[it.id]} onDone={(ok) => mark({ quiz: { ...lab.quiz, [it.id]: ok } })} />)}
    </div>
  );
}
function QuizItem({ it, done, onDone }: { it: QQ; done?: boolean; onDone: (ok: boolean) => void }) {
  const [c, setC] = useState<number | null>(null);
  return (
    <div className="rounded-lg border p-2 dark:border-slate-700">
      <div className="mb-1 text-sm font-medium">✍️ <Inline text={it.q} />{done && <span className="chip ml-2 bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200">✓ 曾答對</span>}</div>
      {it.code && <pre className="pre mb-1 text-xs">{it.code}</pre>}
      <div className="flex flex-wrap gap-1">{it.options.map((o, i) => <button key={i} className={"btn btn-sm font-mono " + (c === i ? (i === it.answer ? "btn-success" : "btn-danger") : "")} onClick={() => { setC(i); if (i === it.answer) onDone(true); }}>{c === i ? (i === it.answer ? "✓ " : "✗ ") : ""}{o}</button>)}</div>
      {c !== null && <div className={"mt-1 text-sm " + (c === it.answer ? "text-emerald-700 dark:text-emerald-300" : "text-red-700 dark:text-red-300")}>{c === it.answer ? "✓ 答對了！" : "✗ 還不對。"}<Inline text={it.why} /></div>}
    </div>
  );
}

// ===== 實作練習：真正用 Python 執行並比對輸出 =====
export interface Task { id: string; prompt: string; starter: string; stdin?: string; expected: string; hint?: string; solution?: string }
export function norm(s: string) { return s.replace(/\r\n/g, "\n").split("\n").map((l) => l.replace(/\s+$/, "")).join("\n").replace(/\n+$/, ""); }
export function PracticeBox({ task, height = "160px" }: { task: Task; height?: string }) {
  const { lab, mark } = useSortLab();
  const { ui } = useStore();
  const key = "task:" + task.id;
  const [code, setCode] = useState<string>(lab.code[key] ?? task.starter);
  const [r, setR] = useState<RunResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState(false);
  const save = (v: string) => { setCode(v); mark({ code: { ...lab.code, [key]: v } }); };
  const run = async () => {
    setBusy(true); const res = await runner.run(code, task.stdin ?? "", { timeoutMs: 4000 }); setR(res); setBusy(false);
    if (res.status === "ok" && norm(res.stdout) === norm(task.expected)) mark({ tasks: { ...lab.tasks, [task.id]: true } });
  };
  const ok = r ? r.status === "ok" && norm(r.stdout) === norm(task.expected) : null;
  return (
    <div className="space-y-2">
      <div className="note-info"><b>🧪 實作練習：</b><Inline text={task.prompt} />{lab.tasks[task.id] && <span className="chip ml-2 bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200">✓ 已完成</span>}</div>
      <CodeEditor value={code} onChange={save} height={height} label="你的程式（會自動儲存）" errorLine={r?.errorLine ?? null} />
      {task.stdin !== undefined && <div className="text-xs">這題的輸入資料：<code className="code whitespace-pre">{task.stdin.replace(/\n/g, "⏎")}</code></div>}
      <div className="flex flex-wrap items-center gap-2">
        <button className="btn btn-primary btn-sm" onClick={run} disabled={busy}>{busy ? <Loader2 size={12} className="animate-spin" /> : <Play size={12} />}執行並檢查</button>
        <button className="btn btn-sm" onClick={() => runner.stop()} disabled={!busy}>停止</button>
        <button className="btn btn-sm" onClick={() => { if (confirm("還原成一開始的程式？")) { save(task.starter); setR(null); } }}>還原</button>
        {task.hint && <button className="btn btn-sm" data-answer-ui onClick={() => setHint(!hint)}><Lightbulb size={12} />{hint ? "收起提示" : "看提示"}</button>}
      </div>
      {ui.teacherMode && SOLUTIONS[task.id] && <details className="note-info" data-answer-ui><summary className="cursor-pointer text-sm font-semibold">🔑 教師：參考答案</summary><pre className="pre mt-1 text-xs">{SOLUTIONS[task.id]}</pre></details>}
      {hint && task.hint && <div className="note-warn" data-answer-ui><Inline text={task.hint} /></div>}
      <PyStatusPanel />
      {r && (
        <div className="grid gap-2 md:grid-cols-2">
          <div><div className="text-xs font-semibold">你的程式真正輸出</div><pre className="pre text-xs">{r.stdout || (r.status === "ok" ? "（沒有輸出）" : "")}{r.status !== "ok" ? (r.stdout ? "\n" : "") + (r.traceback || r.errorMessage || r.status) : ""}</pre></div>
          <div><div className="text-xs font-semibold">應該輸出</div><pre className="pre text-xs">{task.expected}</pre></div>
          <div className="md:col-span-2"><CheckLine ok={ok!} okText="完全正確！這是 Python 真正執行的結果。" badText={r.status === "ok" ? "輸出和答案不一樣，比對左右兩邊找出差異。" : "程式發生錯誤，看看下面的說明。"} /></div>
          {r.status !== "ok" && <div className="md:col-span-2">{diagnose({ errorType: r.errorType, errorMessage: r.errorMessage, code }).map((d, i) => <p key={i} className="text-sm">💡 {d}</p>)}</div>}
        </div>
      )}
    </div>
  );
}

export function CheckLine({ ok, okText = "正確！", badText = "還不對，再試試看。" }: { ok: boolean | null; okText?: string; badText?: string }) {
  if (ok === null) return null;
  return <div className={ok ? "note-ok flex items-center gap-1" : "note-err flex items-center gap-1"} role="status">{ok ? <CheckCircle2 size={14} /> : <XCircle size={14} />}{ok ? okText : badText}</div>;
}

/** 可執行的範例（真正的 Python），用於「Python 語法」步驟 */
export function TryCode({ code, stdin = "", height }: { code: string; stdin?: string; height?: string }) {
  const [c, setC] = useState(code);
  const [r, setR] = useState<RunResult | null>(null);
  const [busy, setBusy] = useState(false);
  const run = async () => { setBusy(true); setR(await runner.run(c, stdin, { timeoutMs: 4000 })); setBusy(false); };
  return (
    <div className="space-y-1">
      <CodeEditor value={c} onChange={setC} height={height ?? `${Math.min(300, 30 + c.split("\n").length * 22)}px`} toolbar={false} errorLine={r?.errorLine ?? null} />
      <div className="flex items-center gap-2"><button className="btn btn-sm btn-primary" onClick={run} disabled={busy}>{busy ? <Loader2 size={12} className="animate-spin" /> : <Play size={12} />}用 Python 執行</button><button className="btn btn-sm" onClick={() => { setC(code); setR(null); }}>還原</button>{stdin && <span className="text-xs muted">輸入：<code className="code">{stdin.replace(/\n/g, "⏎")}</code></span>}</div>
      <PyStatusPanel />
      {r && <pre className={"pre text-xs " + (r.status === "ok" ? "" : "border-2 border-red-500")}>{r.stdout}{r.status !== "ok" ? (r.stdout ? "\n" : "") + (r.traceback || r.errorMessage) : ""}{r.status === "ok" && !r.stdout ? "（沒有輸出）" : ""}</pre>}
      {r && r.status !== "ok" && diagnose({ errorType: r.errorType, errorMessage: r.errorMessage, code: c }).map((d, i) => <p key={i} className="text-sm">💡 {d}</p>)}
    </div>
  );
}

/** 常見錯誤小卡（概念卡用；完整版在常見錯誤診療室） */
export function MistakeMini({ items }: { items: { wrong: string; right: string; why: string; stdin?: string }[] }) {
  return (
    <div className="space-y-3">
      {items.map((m, i) => (
        <div key={i} className="grid gap-2 md:grid-cols-2">
          <div><div className="text-sm font-semibold text-red-600">✗ 錯誤寫法（執行看看）</div><TryCode code={m.wrong} stdin={m.stdin} /></div>
          <div><div className="text-sm font-semibold text-emerald-600">✓ 正確寫法</div><TryCode code={m.right} stdin={m.stdin} /><div className="note-warn mt-1 text-sm"><Inline text={m.why} /></div></div>
        </div>
      ))}
    </div>
  );
}

export function Think({ items }: { items: string[] }) {
  return <div className="math-box"><div className="mb-1 font-semibold">🤔 想一想</div><ul className="list-disc pl-5 text-sm">{items.map((t, i) => <li key={i}><Inline text={t} /></li>)}</ul></div>;
}

export function Discuss({ items }: { items: string[] }) {
  const { ui } = useStore();
  if (!ui.teacherMode) return null;
  return <div className="rounded-xl border-2 border-dashed border-violet-400 p-3"><div className="mb-1 font-semibold text-violet-700 dark:text-violet-300">🗣️ 課堂討論問題（教師模式顯示）</div><ol className="list-decimal pl-5">{items.map((t, i) => <li key={i}><Inline text={t} /></li>)}</ol></div>;
}
