import { useState } from "react";
import { useStepper, StepControls, CheckResult, parseInts } from "./shared";

export function FreqTable({ counts, hl, best }: { counts: [number, number][]; hl?: number; best?: number }) {
  const max = Math.max(1, ...counts.map((c) => c[1]));
  return (
    <div className="space-y-1">
      {counts.map(([k, v]) => (
        <div key={k} className="flex items-center gap-2 text-sm">
          <span className={"w-24 text-right font-mono " + (k === best ? "font-bold text-emerald-600" : "")}>{k}</span>
          <div className="h-6 flex-1 rounded bg-slate-100 dark:bg-slate-800"><div className={"h-6 rounded transition-all " + (k === best ? "bg-emerald-500" : k === hl ? "bg-blue-500" : "bg-violet-400")} style={{ width: `${(v / max) * 100}%` }} /></div>
          <span className="w-8 font-mono">{v}</span>
        </div>
      ))}
    </div>
  );
}

export function Manual() {
  const items = [90, 20, 90, 20, 5, 90, 20, 7];
  const [tally, setTally] = useState<Record<number, number>>({});
  const [i, setI] = useState(0);
  const [ans, setAns] = useState("");
  const [ok, setOk] = useState<boolean | null>(null);
  return (
    <div className="space-y-2">
      <p className="text-sm">像收銀員一樣劃記：按「掃描下一件」，每件商品在表中加一筆。最後回答最熱門商品（並列時選編號小的）。</p>
      <div className="flex gap-1">{items.map((x, k) => <span key={k} className={"rounded border px-2 font-mono " + (k < i ? "opacity-40" : k === i ? "border-blue-500 bg-blue-50 dark:bg-blue-950" : "")}>{x}</span>)}</div>
      <button className="btn btn-sm" disabled={i >= items.length} onClick={() => { setTally({ ...tally, [items[i]]: (tally[items[i]] ?? 0) + 1 }); setI(i + 1); }}>掃描下一件</button>
      <div className="font-mono text-sm">{Object.entries(tally).map(([k, v]) => `${k}: ${"正".repeat(Math.floor(v / 5))}${"|".repeat(v % 5)} (${v})`).join("　")}</div>
      <div className="flex items-center gap-2 text-sm">答案（編號 次數）<input className="input w-32 font-mono" value={ans} onChange={(e) => { setAns(e.target.value); setOk(null); }} /><button className="btn btn-primary btn-sm" onClick={() => setOk(ans.trim().replace(/\s+/g, " ") === "20 3")}>檢查</button></div>
      <CheckResult ok={ok} okText="正確！90 和 20 都是 3 次，並列時要輸出較小的 20。" badText="90 和 20 出現次數一樣，題目說並列時輸出哪一個？" />
    </div>
  );
}

export function Tool() {
  const [txt, setTxt] = useState("8 90 20 90 20 5 90 20 7");
  const d = parseInts(txt); const items = d.slice(1, 1 + (d[0] ?? 0));
  const s = useStepper(items.length + 1, txt);
  const counts = new Map<number, number>();
  items.slice(0, s.k).forEach((x) => counts.set(x, (counts.get(x) ?? 0) + 1));
  const entries = [...counts.entries()];
  let best: number | undefined;
  if (s.k === items.length && entries.length) best = entries.reduce((b, c) => (c[1] > b[1] || (c[1] === b[1] && c[0] < b[0]) ? c : b))[0];
  const top = entries.length ? Math.max(...entries.map((e) => e[1])) : 0;
  const tied = entries.filter((e) => e[1] === top).map((e) => e[0]).sort((a, b) => a - b);
  return (
    <div className="space-y-3">
      <label className="text-sm">輸入資料：<input className="input inline-block w-72 font-mono" value={txt} onChange={(e) => setTxt(e.target.value)} /></label>
      <StepControls s={s} />
      {s.k > 0 && <div className="font-mono text-sm">x = {items[s.k - 1]} → counts[{items[s.k - 1]}] = counts.get({items[s.k - 1]}, 0) + 1 = {counts.get(items[s.k - 1])}</div>}
      <div className="text-xs muted">字典 counts（Key = 商品編號，Value = 次數）</div>
      <FreqTable counts={entries} hl={items[s.k - 1]} best={best} />
      {s.k === items.length && (
        <div className="space-y-1">
          {tied.length > 1 && <div className="note-warn">最多次數 {top} 次的有：{tied.join("、")}（並列）→ 依題目選編號較小的 {tied[0]}</div>}
          <div className="note-ok font-mono">輸出：{best} {best !== undefined ? counts.get(best) : ""}</div>
        </div>
      )}
    </div>
  );
}
