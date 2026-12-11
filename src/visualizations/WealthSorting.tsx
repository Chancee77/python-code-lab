import { useMemo, useState } from "react";
import { useStepper, StepControls, CheckResult, parseInts } from "./shared";
import { bubbleSteps } from "../sorting/algorithms";
import SortBars, { SortLegend } from "./SortBars";

export function Manual() {
  const init = [1, 7, 4, 6, 9];
  const [arr, setArr] = useState(init);
  const [sel, setSel] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const ok = arr.join() === "9,7,6,4,1" ? true : null;
  return (
    <div className="space-y-2">
      <p className="text-sm">手動排序：點一個數字，再點相鄰的另一個就會交換（模擬泡沫排序只交換相鄰元素）。目標：由大到小。</p>
      <div className="flex gap-1">{arr.map((v, i) => <button key={i} onClick={() => {
        if (sel === null) setSel(i);
        else { if (Math.abs(sel - i) === 1) { const c = [...arr]; [c[sel], c[i]] = [c[i], c[sel]]; setArr(c); setMoves(moves + 1); } setSel(null); }
      }} className={"h-14 w-12 rounded border-2 font-mono text-lg " + (sel === i ? "border-blue-600 bg-blue-100 dark:bg-blue-900" : "border-slate-300 dark:border-slate-600")}>{v}</button>)}</div>
      <div className="flex items-center gap-2 text-sm">交換次數：{moves}<button className="btn btn-sm" onClick={() => { setArr(init); setMoves(0); setSel(null); }}>重來</button></div>
      <CheckResult ok={ok} okText={`排好了！你用了 ${moves} 次相鄰交換。泡沫排序在這組資料也需要 ${bubbleSteps(init, (a, b) => a > b).at(-1)!.swaps} 次。`} />
    </div>
  );
}

export function Tool() {
  const [txt, setTxt] = useState("5 1 7 4 6 9");
  const d = parseInts(txt); const assets = d.slice(1, 1 + (d[0] ?? 0)).slice(0, 30);
  const steps = useMemo(() => bubbleSteps(assets, (a, b) => a > b), [txt]); // eslint-disable-line
  const s = useStepper(steps.length, txt);
  const st = steps[s.k];
  return (
    <div className="space-y-3">
      <label className="text-sm">輸入資料：<input className="input inline-block w-72 font-mono" value={txt} onChange={(e) => setTxt(e.target.value)} /></label>
      <div className="flex flex-wrap gap-1">{["5 1 7 4 6 9", "3 12 35 99", "6 9 8 7 6 5 4", "6 1 2 3 4 5 6", "6 5 5 3 9 3 1"].map((x) => <button key={x} className="btn btn-sm font-mono" onClick={() => setTxt(x)}>{x}</button>)}</div>
      <StepControls s={s} />
      <SortBars step={st} />
      <SortLegend />
      <div className="rounded-lg border p-2 text-sm dark:border-slate-700">{st.msg}</div>
      <div className="grid grid-cols-3 gap-2 text-sm"><div className="rounded border p-2 dark:border-slate-700">比較次數：<b>{st.comparisons}</b></div><div className="rounded border p-2 dark:border-slate-700">交換次數：<b>{st.swaps}</b></div><div className="rounded border p-2 font-mono dark:border-slate-700">[{st.arr.join(", ")}]</div></div>
      <div className="math-box text-sm">由大到小 → 條件 <code className="code">assets[j] &lt; assets[j+1]</code> 時交換（小的往後沉）。Python 內建寫法：<code className="code">assets.sort(reverse=True)</code> 或 <code className="code">sorted(assets, reverse=True)</code>。</div>
      <IntVsStr />
    </div>
  );
}

function IntVsStr() {
  const raw = ["12", "35", "99", "100", "9"];
  return (
    <div className="note-warn text-sm">
      <div className="font-semibold">⚠️ 整數排序 vs 字串排序</div>
      <div className="font-mono">整數：sorted([{raw.join(", ")}], reverse=True) → [{[...raw].map(Number).sort((a, b) => b - a).join(", ")}]</div>
      <div className="font-mono">字串：sorted([{raw.map((x) => `'${x}'`).join(", ")}], reverse=True) → [{[...raw].sort().reverse().map((x) => `'${x}'`).join(", ")}]</div>
      <div>字串是「逐字比較」：'9' 的第一個字元比 '1' 大，所以 '9' 排在 '100' 前面。記得先用 <code className="code">map(int, …)</code> 轉成整數！</div>
    </div>
  );
}
