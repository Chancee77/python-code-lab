import { useMemo, useState } from "react";
import { Shuffle } from "lucide-react";
import { simulate, ALGO_NAMES, type AlgoKey, type Order } from "./engine";
import { ArrayCells, BarsView, Legend, Controls, useSteps, CodeView, VarTable } from "./ui";

const randData = (n: number) => Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 99));
export function parseNums(s: string) { return s.split(/[\s,，]+/).filter(Boolean).map(Number).filter((x) => Number.isInteger(x) && Math.abs(x) < 1e6).slice(0, 12); }

/** 完整的排序視覺化：自訂資料、隨機、播放控制、升冪／降冪、長條圖＋格子、程式同步高亮、變數追蹤 */
export default function AlgoVisualizer({ algos, initial = [5, 3, 8, 1, 4], showCode = true }: { algos: AlgoKey[]; initial?: number[]; showCode?: boolean }) {
  const [algo, setAlgo] = useState<AlgoKey>(algos[0]);
  const [order, setOrder] = useState<Order>("asc");
  const [data, setData] = useState<number[]>(initial);
  const [text, setText] = useState(initial.join(" "));
  const [err, setErr] = useState("");
  const sim = useMemo(() => simulate(algo, data, order), [algo, data, order]);
  const s = useSteps(sim.steps.length, `${algo}${order}${data.join()}`);
  const step = sim.steps[s.k];
  const prev = sim.steps[Math.max(0, s.k - 1)];
  const changed = Object.keys(step.vars).filter((k) => prev.vars[k] !== step.vars[k]);
  const special = algo === "selection" ? (order === "asc" ? "min_index" : "max_index") : undefined;
  const apply = () => { const v = parseNums(text); if (v.length < 1) { setErr("請輸入 1～12 個整數，用空格分開。"); return; } setErr(""); setData(v); };
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1">
        {algos.length > 1 && algos.map((a) => <button key={a} className={"tab border border-slate-200 dark:border-slate-700 " + (a === algo ? "tab-active" : "")} onClick={() => setAlgo(a)}>{ALGO_NAMES[a]}</button>)}
        <span className="mx-1" />
        <button className={"tab border border-slate-200 dark:border-slate-700 " + (order === "asc" ? "tab-active" : "")} onClick={() => setOrder("asc")} aria-pressed={order === "asc"}>↗ 升冪（由小到大）</button>
        <button className={"tab border border-slate-200 dark:border-slate-700 " + (order === "desc" ? "tab-active" : "")} onClick={() => setOrder("desc")} aria-pressed={order === "desc"}>↘ 降冪（由大到小）</button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-1 text-sm">自訂數字<input className="input w-56 font-mono" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && apply()} aria-label="自訂排序資料" /></label>
        <button className="btn btn-sm" onClick={apply}>套用</button>
        <button className="btn btn-sm" onClick={() => { const v = randData(data.length < 3 ? 6 : data.length); setData(v); setText(v.join(" ")); }}><Shuffle size={12} />隨機產生</button>
        {err && <span className="text-sm text-red-600">{err}</span>}
      </div>
      <Controls s={s} />
      <div className={"grid gap-3 " + (showCode ? "xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]" : "")}>
        <div className="min-w-0 space-y-2">
          <div className="rounded-lg border-l-4 border-blue-500 bg-blue-50 p-2 text-sm dark:bg-blue-950/40" aria-live="polite"><b>第 {step.line} 行：</b>{step.msg}</div>
          <BarsView step={step} specialKey={special} />
          <ArrayCells arr={step.arr} step={step} specialKey={special} />
          {step.held && <div className="flex items-center gap-2 text-sm">🃏 手上拿著 key_value = <span className="rounded-lg border-2 border-violet-500 bg-violet-100 px-3 py-1 font-mono font-bold dark:bg-violet-950">{step.held.value}</span>，準備放到位置 {step.held.at} 附近</div>}
          <Legend special={special} />
          <div className="grid grid-cols-3 gap-2 text-center text-sm">
            <div className="rounded-lg border p-1 dark:border-slate-700"><div className="text-xs muted">比較次數</div><b className="font-mono text-lg">{step.comparisons}</b></div>
            <div className="rounded-lg border p-1 dark:border-slate-700"><div className="text-xs muted">交換次數</div><b className="font-mono text-lg">{step.swaps}</b></div>
            <div className="rounded-lg border p-1 dark:border-slate-700"><div className="text-xs muted">寫入（移動）次數</div><b className="font-mono text-lg">{step.moves}</b></div>
          </div>
        </div>
        {showCode && (
          <div className="min-w-0 space-y-2">
            <div className="text-sm font-semibold">Python 程式（藍底＝正在執行的那一行）</div>
            <CodeView code={sim.code} line={step.line} />
            <div className="text-sm font-semibold">變數追蹤表（黃底＝這一步改變的變數）</div>
            <VarTable vars={{ ...step.vars, "比較次數": String(step.comparisons), "交換次數": String(step.swaps) }} highlight={changed} />
          </div>
        )}
      </div>
    </div>
  );
}
