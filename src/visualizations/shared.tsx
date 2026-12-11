import { useEffect, useRef, useState } from "react";
import { Play, Pause, StepBack, StepForward, SkipBack, CheckCircle2, XCircle } from "lucide-react";

/** 共用步進器：上一步、下一步、自動播放、重設、速度、進度條、跳到指定步驟 */
export function useStepper(total: number, resetKey: unknown = null) {
  const [k, setK] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(600);
  const t = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => { setK(0); setPlaying(false); }, [resetKey, total]);
  useEffect(() => {
    if (!playing) return;
    t.current = setInterval(() => setK((x) => { if (x >= total - 1) { setPlaying(false); return x; } return x + 1; }), speed);
    return () => { if (t.current) clearInterval(t.current); };
  }, [playing, speed, total]);
  return { k: Math.min(k, Math.max(0, total - 1)), setK, playing, setPlaying, speed, setSpeed, total };
}

export function StepControls({ s, label = "教學模擬" }: { s: ReturnType<typeof useStepper>; label?: string }) {
  const { k, setK, playing, setPlaying, speed, setSpeed, total } = s;
  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center gap-1">
        <span className="chip bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200" title="這個動畫由 JavaScript 依題目規則模擬，用來說明觀念；真正的 Python 執行請用「程式執行視覺化」">{label}</span>
        <button className="btn btn-sm" onClick={() => { setPlaying(false); setK(0); }}><SkipBack size={12} />重設</button>
        <button className="btn btn-sm" onClick={() => setK(Math.max(0, k - 1))} disabled={k === 0}><StepBack size={12} />上一步</button>
        <button className="btn btn-sm btn-primary" onClick={() => { if (k >= total - 1) setK(0); setPlaying(!playing); }}>{playing ? <><Pause size={12} />暫停</> : <><Play size={12} />播放</>}</button>
        <button className="btn btn-sm" onClick={() => setK(Math.min(total - 1, k + 1))} disabled={k >= total - 1}>下一步<StepForward size={12} /></button>
        <label className="flex items-center gap-1 text-xs">速度<input type="range" min={100} max={1500} step={50} value={1600 - speed} onChange={(e) => setSpeed(1600 - Number(e.target.value))} className="w-20 accent-blue-600" /></label>
        <span className="ml-auto text-xs muted">第 {total ? k + 1 : 0} / {total} 步</span>
      </div>
      <input type="range" min={0} max={Math.max(0, total - 1)} value={k} onChange={(e) => { setPlaying(false); setK(Number(e.target.value)); }} className="w-full accent-blue-600" aria-label="動畫進度" />
    </div>
  );
}

export function CheckResult({ ok, okText = "正確！", badText = "還不對，再試試看。" }: { ok: boolean | null; okText?: string; badText?: string }) {
  if (ok === null) return null;
  return <div className={ok ? "note-ok flex items-center gap-1" : "note-err flex items-center gap-1"}>{ok ? <CheckCircle2 size={14} /> : <XCircle size={14} />}{ok ? okText : badText}</div>;
}

export function Cell({ children, hl, color = "blue", small = false, title }: { children: React.ReactNode; hl?: boolean; color?: "blue" | "green" | "red" | "amber" | "violet" | "slate"; small?: boolean; title?: string }) {
  const c = { blue: "border-blue-500 bg-blue-100 dark:bg-blue-900", green: "border-emerald-500 bg-emerald-100 dark:bg-emerald-900", red: "border-red-500 bg-red-100 dark:bg-red-900", amber: "border-amber-500 bg-amber-100 dark:bg-amber-900", violet: "border-violet-500 bg-violet-100 dark:bg-violet-900", slate: "border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800" }[hl ? color : "slate"];
  return <div title={title} className={"flex items-center justify-center rounded border-2 font-mono transition-all " + (small ? "h-6 min-w-6 text-xs" : "h-9 min-w-9 px-1 text-sm") + " " + c}>{children}</div>;
}

export function parseInts(s: string) {
  return s.trim().split(/\s+/).filter(Boolean).map(Number).filter((x) => Number.isFinite(x) && Number.isInteger(x));
}

export function Kv({ k, v, hl }: { k: string; v: React.ReactNode; hl?: boolean }) {
  return <div className={"rounded-lg border px-2 py-1 text-sm dark:border-slate-700 " + (hl ? "border-blue-400 bg-blue-50 dark:bg-blue-950" : "")}><span className="font-mono font-semibold">{k}</span> = <span className="font-mono">{v}</span></div>;
}

export function Bars({ values, colors, labels, height = 160, maxAbs }: { values: number[]; colors?: string[]; labels?: string[]; height?: number; maxAbs?: number }) {
  const m = maxAbs ?? Math.max(1, ...values.map((v) => Math.abs(v)));
  const hasNeg = values.some((v) => v < 0);
  const zero = hasNeg ? height / 2 : height;
  return (
    <div className="flex items-stretch gap-1 overflow-x-auto" style={{ height: height + 36 }}>
      {values.map((v, i) => {
        const h = (Math.abs(v) / m) * (hasNeg ? height / 2 : height);
        return (
          <div key={i} className="relative flex min-w-8 flex-1 flex-col items-center" style={{ maxWidth: 56 }}>
            <div className="relative w-full" style={{ height }}>
              <div className="absolute left-1 right-1 rounded-sm transition-all duration-300" style={{ background: colors?.[i] ?? "#60a5fa", height: Math.max(2, h), top: v >= 0 ? zero - h : zero }} />
              <div className="absolute left-0 right-0 text-center font-mono text-[11px] font-semibold" style={{ top: v >= 0 ? Math.max(0, zero - h - 15) : zero + h + 1 }}>{v}</div>
              {hasNeg && <div className="absolute left-0 right-0 border-t border-slate-400" style={{ top: zero }} />}
            </div>
            <div className="mt-1 text-center text-[10px] muted">{labels?.[i] ?? i}</div>
          </div>
        );
      })}
    </div>
  );
}

export const COLORS = { cur: "#2563eb", ok: "#10b981", bad: "#ef4444", warn: "#f59e0b", math: "#8b5cf6", idle: "#94a3b8", done: "#34d399" };
