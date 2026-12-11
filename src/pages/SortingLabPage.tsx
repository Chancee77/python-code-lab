import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { bubbleSteps, selectionSteps, insertionSteps, type SortStep } from "../sorting/algorithms";
import SortBars, { SortLegend } from "../visualizations/SortBars";
import { useStepper, StepControls } from "../visualizations/shared";
import RunBox from "../components/common/RunBox";

const ALGOS = { bubble: ["泡沫排序", bubbleSteps], selection: ["選擇排序", selectionSteps], insertion: ["插入排序", insertionSteps] } as const;
type Algo = keyof typeof ALGOS;
const PRESETS: Record<string, number[]> = {
  "隨機": [], "第 14 題範例": [1, 7, 4, 6, 9], "已排序": [1, 2, 3, 4, 5, 6, 7, 8], "完全相反": [8, 7, 6, 5, 4, 3, 2, 1], "有重複值": [5, 3, 5, 1, 3, 9, 1], "幾乎排好": [1, 2, 3, 5, 4, 6, 7, 8],
};
const rand = (n: number) => Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 99));

function IntLab() {
  const [algo, setAlgo] = useState<Algo>("bubble");
  const [desc, setDesc] = useState(false);
  const [data, setData] = useState<number[]>([1, 7, 4, 6, 9]);
  const [size, setSize] = useState(8);
  const steps = useMemo(() => (ALGOS[algo][1] as (a: number[], b: (x: number, y: number) => boolean) => SortStep<number>[])(data, desc ? (x, y) => x > y : (x, y) => x < y), [algo, desc, data]);
  const s = useStepper(steps.length, `${algo}-${desc}-${data.join()}`);
  const st = steps[s.k];
  const compareAll = (Object.keys(ALGOS) as Algo[]).map((k) => { const last = (ALGOS[k][1] as any)(data, desc ? (x: number, y: number) => x > y : (x: number, y: number) => x < y).at(-1) as SortStep<number>; return { k, c: last.comparisons, w: last.swaps }; });
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1">{(Object.keys(ALGOS) as Algo[]).map((k) => <button key={k} className={"tab " + (algo === k ? "tab-active" : "")} onClick={() => setAlgo(k)}>{ALGOS[k][0]}</button>)}
        <span className="mx-2" /><button className={"tab " + (!desc ? "tab-active" : "")} onClick={() => setDesc(false)}>由小到大</button><button className={"tab " + (desc ? "tab-active" : "")} onClick={() => setDesc(true)}>由大到小</button></div>
      <div className="flex flex-wrap items-center gap-1">
        {Object.entries(PRESETS).map(([k, v]) => <button key={k} className="btn btn-sm" onClick={() => setData(v.length ? v : rand(size))}>{k}</button>)}
        <label className="ml-2 text-xs">隨機數量 <input type="number" min={3} max={30} className="input inline-block w-16" value={size} onChange={(e) => setSize(Math.max(3, Math.min(30, Number(e.target.value) || 8)))} /></label>
        <label className="ml-2 flex-1 text-xs">自訂資料 <input className="input inline-block w-56 font-mono" defaultValue={data.join(" ")} key={data.join()} onBlur={(e) => { const v = e.target.value.trim().split(/\s+/).map(Number).filter((x) => Number.isFinite(x) && x > 0).slice(0, 30); if (v.length) setData(v); }} /></label>
      </div>
      <StepControls s={s} />
      <SortBars step={st} />
      <SortLegend />
      <div className="rounded-lg border p-2 text-sm dark:border-slate-700">{st.msg}</div>
      <table className="text-sm"><thead><tr><th className="pr-4 text-left">演算法</th><th className="pr-4">比較次數</th><th>交換／移動次數</th></tr></thead>
        <tbody>{compareAll.map((r) => <tr key={r.k} className={r.k === algo ? "font-bold" : ""}><td className="pr-4">{ALGOS[r.k][0]}</td><td className="pr-4 text-center">{r.k === algo ? `${st.comparisons} / ${r.c}` : r.c}</td><td className="text-center">{r.k === algo ? `${st.swaps} / ${r.w}` : r.w}</td></tr>)}</tbody></table>
      <p className="text-xs muted">試試「已排序」與「完全相反」：泡沫排序（含提早結束優化）與插入排序在已排序資料上很快，選擇排序則不論資料如何都比較一樣多次。</p>
    </div>
  );
}

function StrLab() {
  const [txt, setTxt] = useState("banana Apple cherry apple Banana 10 9 100");
  const items = txt.trim().split(/\s+/).filter(Boolean);
  const asStr = [...items].sort();
  const allNum = items.every((x) => /^-?\d+$/.test(x));
  return (
    <div className="space-y-2">
      <input className="input font-mono" value={txt} onChange={(e) => setTxt(e.target.value)} />
      <div className="text-sm">字串排序 <code className="code">sorted(words)</code>：<span className="font-mono">{asStr.join("  ")}</span></div>
      <div className="text-sm">忽略大小寫 <code className="code">sorted(words, key=str.lower)</code>：<span className="font-mono">{[...items].sort((a, b) => (a.toLowerCase() < b.toLowerCase() ? -1 : a.toLowerCase() > b.toLowerCase() ? 1 : 0)).join("  ")}</span></div>
      {allNum && <div className="text-sm">整數排序 <code className="code">sorted(map(int, words))</code>：<span className="font-mono">{items.map(Number).sort((a, b) => a - b).join("  ")}</span></div>}
      <div className="flex flex-wrap gap-1 text-xs">{asStr.map((w, i) => <span key={i} className="rounded border px-1 font-mono dark:border-slate-600">{w}<span className="ml-1 muted">{w.charCodeAt(0)}</span></span>)}</div>
      <p className="text-xs muted">小字是第一個字元的編碼：數字 48–57 &lt; 大寫 65–90 &lt; 小寫 97–122。</p>
    </div>
  );
}

export default function SortingLabPage() {
  const [tab, setTab] = useState(0);
  const tabs = ["整數排序演算法", "字串排序", "sort() 與 sorted()", "多條件排序"];
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">排序實驗室</h1>
      <div className="flex flex-wrap gap-1">{tabs.map((t, i) => <button key={t} className={"tab border border-slate-200 dark:border-slate-700 " + (tab === i ? "tab-active" : "")} onClick={() => setTab(i)}>{t}</button>)}</div>
      <section className="card">
        {tab === 0 && <IntLab />}
        {tab === 1 && <StrLab />}
        {tab === 2 && (
          <div className="space-y-2">
            <p className="text-sm"><code className="code">lst.sort()</code> 直接修改原串列、回傳 None；<code className="code">sorted(lst)</code> 回傳新串列、原串列不變。執行看看：</p>
            <RunBox code={"a = [1, 7, 4, 6, 9]\nb = sorted(a, reverse=True)\nprint('a =', a, ' b =', b)\n\nr = a.sort(reverse=True)\nprint('a =', a, ' r =', r)"} />
          </div>
        )}
        {tab === 3 && (
          <div className="space-y-2">
            <p className="text-sm">先比總分、同分再比數學（第 16 題）。tuple 會由左到右逐一比較：</p>
            <RunBox height="220px" code={"students = [(1, 389, 87), (5, 368, 52), (6, 389, 90), (7, 389, 70)]\n\n# 只比總分（穩定排序：同分保持原順序）\nprint(sorted(students, key=lambda s: s[1], reverse=True))\n\n# 先比總分，再比數學\nprint(sorted(students, key=lambda s: (s[1], s[2]), reverse=True))"} />
            <Link className="btn btn-sm" to="/lesson/16/manual">到第 16 題的互動排名工具</Link>
          </div>
        )}
      </section>
    </div>
  );
}
