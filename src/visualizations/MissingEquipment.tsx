import { useState } from "react";
import { useStepper, StepControls, CheckResult, parseInts } from "./shared";

export function Manual() {
  const N = 6, ret = [106, 102, 104];
  const [sel, setSel] = useState<number[]>([]);
  const all = Array.from({ length: N }, (_, i) => 101 + i);
  const want = all.filter((x) => !ret.includes(x));
  const [ok, setOk] = useState<boolean | null>(null);
  return (
    <div className="space-y-2">
      <p className="text-sm">設備 101～106，已歸還 106、102、104。請點出還沒歸還的設備。</p>
      <div className="flex gap-1">{all.map((x) => <button key={x} onClick={() => { setSel(sel.includes(x) ? sel.filter((y) => y !== x) : [...sel, x]); setOk(null); }} className={"h-12 w-14 rounded border-2 font-mono " + (sel.includes(x) ? "border-red-500 bg-red-100 dark:bg-red-900" : ret.includes(x) ? "border-emerald-400 bg-emerald-50 dark:bg-emerald-950" : "border-slate-300 dark:border-slate-600")}>{x}</button>)}</div>
      <button className="btn btn-primary btn-sm" onClick={() => setOk(sel.length === want.length && want.every((x) => sel.includes(x)))}>檢查</button>
      <CheckResult ok={ok} okText="正確！101、103、105 = 全部設備 − 已歸還設備（集合差集）。" badText="綠色是已歸還的，剩下的才是未歸還。" />
    </div>
  );
}

export function Tool() {
  const [txt, setTxt] = useState("6 3 106 102 104");
  const d = parseInts(txt); const N = d[0] ?? 0, M = d[1] ?? 0; const ret = new Set(d.slice(2, 2 + M));
  const all = Array.from({ length: Math.min(30, Math.max(0, N)) }, (_, i) => 101 + i);
  const s = useStepper(all.length + 1, txt);
  const missing = all.slice(0, s.k).filter((x) => !ret.has(x));
  const invalid = [...ret].filter((x) => x < 101 || x > 100 + N);
  return (
    <div className="space-y-3">
      <label className="text-sm">輸入資料：<input className="input inline-block w-64 font-mono" value={txt} onChange={(e) => setTxt(e.target.value)} /></label>
      {invalid.length > 0 && <div className="note-warn">編號 {invalid.join(", ")} 不在 101～{100 + N} 範圍內。</div>}
      <div className="grid gap-3 md:grid-cols-2">
        <svg viewBox="0 0 320 200" className="w-full max-w-sm">
          <ellipse cx={130} cy={100} rx={120} ry={85} fill="#dbeafe" stroke="#2563eb" opacity={0.8} />
          <ellipse cx={190} cy={100} rx={70} ry={55} fill="#d1fae5" stroke="#10b981" opacity={0.85} />
          <text x={40} y={30} fontSize={12} fill="#1d4ed8">全部設備 all</text>
          <text x={200} y={60} fontSize={12} fill="#047857">已歸還 returned</text>
          <text x={60} y={105} fontSize={11} fill="#b91c1c">差集：{all.filter((x) => !ret.has(x)).slice(0, 5).join(",")}{all.filter((x) => !ret.has(x)).length > 5 ? "…" : ""}</text>
          <text x={175} y={110} fontSize={11} fill="#065f46">{[...ret].slice(0, 4).join(",")}</text>
        </svg>
        <div className="math-box text-sm">集合差集：<code className="code">all - returned</code>。用 <code className="code">set</code> 存已歸還編號，<code className="code">x in returned</code> 判斷很快。輸出前要排序：<code className="code">sorted(...)</code>。</div>
      </div>
      <StepControls s={s} />
      <div className="flex flex-wrap gap-1">{all.map((x, i) => <div key={x} className={"flex h-10 w-12 items-center justify-center rounded border-2 font-mono text-sm " + (i === s.k - 1 ? "ring-2 ring-blue-500 " : "") + (i >= s.k ? "border-slate-200 text-slate-400 dark:border-slate-700" : ret.has(x) ? "border-emerald-500 bg-emerald-100 dark:bg-emerald-900" : "border-red-500 bg-red-100 dark:bg-red-900")}>{x}</div>)}</div>
      {s.k > 0 && s.k <= all.length && <div className="font-mono text-sm">number = {all[s.k - 1]}：{all[s.k - 1]} not in returned → {ret.has(all[s.k - 1]) ? "False（已歸還，跳過）" : "True → missing.append"}</div>}
      <div className="text-sm">missing = <span className="font-mono">[{missing.join(", ")}]</span></div>
    </div>
  );
}
