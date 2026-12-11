import React, { useEffect } from "react";
import { X, Loader2, AlertTriangle, CheckCircle2, CloudOff, RotateCcw, Cpu } from "lucide-react";
import { usePyStatus } from "../../hooks/usePython";
import { runner } from "../../services/pythonRunner";
import { useStore } from "../../hooks/useStore";

export function Modal({ open, onClose, title, children, wide = false }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4" role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={"card my-8 w-full " + (wide ? "max-w-4xl" : "max-w-xl")}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="h2">{title}</h2>
          <button className="btn btn-sm" onClick={onClose} aria-label="關閉"><X size={16} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function PyStatusBadge() {
  const s = usePyStatus();
  if (s.state === "ready") return <span className="chip bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200" title="Python 執行環境已就緒"><Cpu size={12} />Python {s.version}</span>;
  if (s.state === "loading") return <span className="chip bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200"><Loader2 size={12} className="animate-spin" />載入 Python…</span>;
  if (s.state === "error") return <button className="chip bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200" onClick={() => runner.retry()}><CloudOff size={12} />Python 載入失敗・重試</button>;
  return <span className="chip bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300" title="第一次執行程式時才會下載 Python（約 10 MB）"><Cpu size={12} />Python 未載入</span>;
}

/** 顯示真實的 Pyodide 載入狀態，失敗時提供重試 */
export function PyStatusPanel() {
  const s = usePyStatus();
  if (s.state === "loading") return <div className="note-info flex items-center gap-2"><Loader2 size={16} className="animate-spin" />{s.message}（第一次載入約需 5～30 秒，之後會使用瀏覽器快取）</div>;
  if (s.state === "error") return (
    <div className="note-err space-y-2">
      <div className="flex items-start gap-2"><AlertTriangle size={16} className="mt-0.5 shrink-0" /><span>{s.message}</span></div>
      <button className="btn btn-sm" onClick={() => runner.retry()}><RotateCcw size={14} />重試載入</button>
    </div>
  );
  return null;
}

export function SaveIndicator() {
  const { saveState, saveError } = useStore();
  if (saveState === "saving") return <span className="chip text-slate-500"><Loader2 size={12} className="animate-spin" />儲存中</span>;
  if (saveState === "saved") return <span className="chip text-emerald-700 dark:text-emerald-300"><CheckCircle2 size={12} />已儲存</span>;
  if (saveState === "error") return <span className="chip bg-red-100 text-red-700" title={saveError}><AlertTriangle size={12} />儲存失敗</span>;
  return null;
}

export function Section({ id, title, icon, children, right }: { id?: string; title: string; icon?: React.ReactNode; children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <section id={id} className="card scroll-mt-20">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {icon}<h2 className="h2">{title}</h2><div className="ml-auto">{right}</div>
      </div>
      {children}
    </section>
  );
}

export function Pill({ ok, children }: { ok: boolean | null; children: React.ReactNode }) {
  const cls = ok === null ? "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300" : ok ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200" : "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200";
  return <span className={"chip " + cls}>{ok ? "✓ " : ok === false ? "○ " : ""}{children}</span>;
}

export function Slider({ label, value, min, max, step = 1, onChange }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="w-24 shrink-0">{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="flex-1 accent-blue-600" />
      <input type="number" min={min} max={max} step={step} value={value} onChange={(e) => { const v = Number(e.target.value); if (!Number.isNaN(v)) onChange(Math.min(max, Math.max(min, v))); }} className="input w-20" />
    </label>
  );
}
