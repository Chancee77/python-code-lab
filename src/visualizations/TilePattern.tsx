import { useMemo, useState } from "react";
import { Slider } from "../components/common/ui";
import { useStepper, StepControls, CheckResult } from "./shared";

const CONDS: { key: string; label: string; f: (i: number, j: number) => boolean; expr: (i: number, j: number) => string }[] = [
  { key: "a", label: "(j-i)%4 == 0", f: (i, j) => (((j - i) % 4) + 4) % 4 === 0, expr: (i, j) => `(${j}-${i}) % 4 = ${j - i} % 4 = ${(((j - i) % 4) + 4) % 4}` },
  { key: "b", label: "(i+j)%4 == 0", f: (i, j) => (i + j) % 4 === 0, expr: (i, j) => `(${i}+${j}) % 4 = ${i + j} % 4 = ${(i + j) % 4}` },
  { key: "c", label: "i == j", f: (i, j) => i === j, expr: (i, j) => `${i} == ${j}` },
  { key: "d", label: "i%4 == 0", f: (i) => i % 4 === 0, expr: (i) => `${i} % 4 = ${i % 4}` },
  { key: "e", label: "j%4 == 0", f: (_i, j) => j % 4 === 0, expr: (_i, j) => `${j} % 4 = ${j % 4}` },
];
export const pyMod = (a: number, b: number) => ((a % b) + b) % b;
export function tilePattern(n: number) {
  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (pyMod(j - i, 4) === 0 ? "#" : ".")).join(""));
}

export function Manual() {
  const N = 6;
  const [g, setG] = useState<boolean[][]>(() => Array.from({ length: N }, () => Array(N).fill(false)));
  const [ok, setOk] = useState<boolean | null>(null);
  const target = tilePattern(N);
  return (
    <div className="space-y-2">
      <p className="text-sm">先不寫程式！請在 6×6 的地板上點選應該鋪黑色磁磚（#）的格子。提示：從左上角開始，往右下斜，每 4 格重複一次。</p>
      <div className="inline-grid gap-1" style={{ gridTemplateColumns: `repeat(${N}, 2.2rem)` }}>
        {g.map((row, i) => row.map((v, j) => (
          <button key={`${i}-${j}`} onClick={() => { const c = g.map((r) => [...r]); c[i][j] = !c[i][j]; setG(c); setOk(null); }}
            className={"h-9 rounded border-2 font-mono " + (v ? "border-slate-900 bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900" : "border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800")} aria-label={`第${i}列第${j}欄`}>{v ? "#" : "."}</button>
        )))}
      </div>
      <div className="flex gap-2">
        <button className="btn btn-primary btn-sm" onClick={() => setOk(g.every((r, i) => r.every((v, j) => (v ? "#" : ".") === target[i][j])))}>檢查</button>
        <button className="btn btn-sm" onClick={() => { setG(Array.from({ length: N }, () => Array(N).fill(false))); setOk(null); }}>清除</button>
      </div>
      <CheckResult ok={ok} okText="完全正確！你發現了嗎？每一格的 j−i 都是 4 的倍數。" badText="還有格子不對。試著寫下每個 # 的 (列 i, 欄 j)，看看 j−i 有什麼規律。" />
    </div>
  );
}

export function Tool() {
  const [n, setN] = useState(6);
  const [ck, setCk] = useState("a");
  const cond = CONDS.find((c) => c.key === ck)!;
  const steps = n * n;
  const s = useStepper(steps, `${n}-${ck}`);
  const ci = Math.floor(s.k / n), cj = s.k % n;
  const out = useMemo(() => {
    const lines: string[] = [];
    for (let i = 0; i <= ci; i++) {
      let line = "";
      for (let j = 0; j < n; j++) { if (i === ci && j > cj) break; line += cond.f(i, j) ? "#" : "."; }
      lines.push(line);
    }
    return lines.join("\n");
  }, [ci, cj, n, cond]);
  const showLabels = n <= 12;
  return (
    <div className="space-y-3">
      <Slider label="N（邊長）" value={n} min={1} max={30} onChange={setN} />
      <div className="flex flex-wrap gap-1">{CONDS.map((c) => <button key={c.key} className={"tab font-mono " + (ck === c.key ? "tab-active" : "")} onClick={() => setCk(c.key)}>{c.label}</button>)}</div>
      <StepControls s={s} />
      <div className="grid gap-3 lg:grid-cols-[auto_1fr]">
        <div className="inline-grid gap-0.5" style={{ gridTemplateColumns: `repeat(${n}, ${n > 15 ? "1rem" : "2.2rem"})` }}>
          {Array.from({ length: n }).map((_, i) => Array.from({ length: n }).map((_, j) => {
            const idx = i * n + j, done = idx <= s.k, cur = idx === s.k, v = cond.f(i, j);
            return (
              <div key={`${i}-${j}`} className={"relative flex items-center justify-center rounded border font-mono " + (n > 15 ? "h-4 text-[9px]" : "h-9 text-sm") + " " + (cur ? "border-blue-600 ring-2 ring-blue-500" : "border-slate-300 dark:border-slate-600") + " " + (done ? (v ? "bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900" : "bg-white dark:bg-slate-800") : "bg-slate-100 text-transparent dark:bg-slate-900")}>
                {done ? (v ? "#" : ".") : ""}
                {showLabels && !done && <span className="absolute text-[8px] text-slate-400">{i},{j}</span>}
              </div>
            );
          }))}
        </div>
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="rounded-lg border p-2 dark:border-slate-700">外層迴圈 <b>i = {ci}</b>（第 {ci} 列）</div>
            <div className="rounded-lg border p-2 dark:border-slate-700">內層迴圈 <b>j = {cj}</b>（第 {cj} 欄）</div>
          </div>
          <div className="rounded-lg border p-2 font-mono text-sm dark:border-slate-700">j − i = {cj} − {ci} = <b>{cj - ci}</b></div>
          <div className="math-box font-mono text-sm">{cond.expr(ci, cj)} → 條件 {cond.label}：<b className={cond.f(ci, cj) ? "text-emerald-600" : "text-amber-600"}>{cond.f(ci, cj) ? "True → 印出 #" : "False → 印出 ."}</b></div>
          {cj === n - 1 && <div className="note-info">這一列的 j 跑完了 → 執行 print() 換行。</div>}
          <div><div className="text-xs font-semibold">目前輸出</div><pre className="pre max-h-56">{out}</pre></div>
        </div>
      </div>
      <ModCycle />
    </div>
  );
}

function ModCycle() {
  const vals = Array.from({ length: 13 }, (_, i) => i - 6);
  return (
    <div className="math-box">
      <div className="mb-2 font-semibold text-violet-800 dark:text-violet-200">餘數循環圖：x % 4 永遠在 0～3 之間循環</div>
      <div className="flex flex-wrap gap-1">
        {vals.map((x) => (
          <div key={x} className="flex flex-col items-center">
            <div className="font-mono text-xs">{x}</div>
            <div className={"flex h-8 w-8 items-center justify-center rounded-full border-2 font-mono text-sm " + (pyMod(x, 4) === 0 ? "border-violet-600 bg-violet-600 text-white" : "border-violet-300 bg-white dark:bg-slate-800")}>{pyMod(x, 4)}</div>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs">上排是 x，下排是 Python 的 x % 4。負數也會得到 0～3：例如 −1 % 4 = 3（因為 −1 = 4×(−1) + 3），−4 % 4 = 0。</p>
    </div>
  );
}
