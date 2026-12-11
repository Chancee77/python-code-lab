import { useState } from "react";
import { CheckResult } from "./shared";

export const display = (s: string) => "[*****" + s.slice(-5).padStart(5, "*") + "]";

export function Manual() {
  const qs = ["987654321", "42", "100000", "7"];
  const [ans, setAns] = useState<string[]>(qs.map(() => ""));
  const [ok, setOk] = useState<boolean | null>(null);
  return (
    <div className="space-y-2">
      <p className="text-sm">請寫出每個數字在顯示器上的樣子（共 12 個字元：[、十格、]）。</p>
      {qs.map((q, i) => (
        <div key={q} className="flex items-center gap-2"><code className="code w-24">{q}</code>→<input className="input w-44 font-mono" value={ans[i]} onChange={(e) => { const c = [...ans]; c[i] = e.target.value; setAns(c); setOk(null); }} /></div>
      ))}
      <button className="btn btn-primary btn-sm" onClick={() => setOk(qs.every((q, i) => ans[i].trim() === display(q)))}>檢查</button>
      <CheckResult ok={ok} okText="正確！前五格永遠是 *，後五格是最後五位、不足補 *。" badText={`再檢查一次。例如 42 → ${display("42")}`} />
    </div>
  );
}

export function Tool() {
  const [s, setS] = useState("987654321");
  const t = s.trim();
  const valid = /^[1-9]\d*$/.test(t);
  const last = t.slice(-5);
  const pad = 5 - last.length;
  return (
    <div className="space-y-3">
      <label className="text-sm">正整數：<input className="input inline-block w-56 font-mono" value={s} onChange={(e) => setS(e.target.value.replace(/\s/g, ""))} /></label>
      {!valid && <div className="note-warn">題目規定輸入正整數且不含前導零。</div>}
      <div>
        <div className="mb-1 text-xs muted">原始字串與負索引</div>
        <div className="flex flex-wrap gap-0.5">
          {[...t].map((c, i) => {
            const neg = i - t.length; const inLast = neg >= -5;
            return <div key={i} className="flex flex-col items-center"><div className={"flex h-9 w-9 items-center justify-center rounded border-2 font-mono " + (inLast ? "border-blue-500 bg-blue-100 dark:bg-blue-900" : "border-slate-300 dark:border-slate-600")}>{c}</div><div className="text-[10px] text-violet-600">{neg}</div></div>;
          })}
        </div>
      </div>
      <div className="font-mono text-sm">s[-5:] = '{last}'（{last.length} 位）{pad > 0 && <>　→ 不足 5 位，左側補 {pad} 個 *：<code className="code">'{last}'.rjust(5, '*')</code></>}</div>
      <div className="rounded-xl bg-slate-900 p-4">
        <div className="flex justify-center gap-1 font-mono text-2xl">
          <span className="text-slate-400">[</span>
          {[..."*****"].map((c, i) => <span key={"a" + i} className="flex h-12 w-9 items-center justify-center rounded bg-slate-800 text-amber-400">{c}</span>)}
          {[...last.padStart(5, "*")].map((c, i) => <span key={"b" + i} className={"flex h-12 w-9 items-center justify-center rounded bg-slate-800 " + (i < pad ? "text-amber-400" : "text-emerald-400")}>{c}</span>)}
          <span className="text-slate-400">]</span>
        </div>
        <div className="mt-2 flex justify-center gap-6 text-xs text-slate-400"><span>前五格：固定 *****</span><span>後五格：最後五位數字（不足補 *）</span></div>
      </div>
      <div className="note-ok font-mono">{display(t)}</div>
    </div>
  );
}
