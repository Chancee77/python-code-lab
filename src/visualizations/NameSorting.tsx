import { useMemo, useState } from "react";
import { useStepper, StepControls, CheckResult } from "./shared";
import { insertionSteps } from "../sorting/algorithms";

export function Manual() {
  const init = ["John", "Mary", "Amy", "Ben", "Anna"];
  const [order, setOrder] = useState<string[]>([]);
  const left = init.filter((x) => !order.includes(x));
  const ok = order.length === init.length ? order.join() === [...init].sort().join() : null;
  return (
    <div className="space-y-2">
      <p className="text-sm">請依照字母順序，依序點選名字（先比第一個字母，相同再比第二個字母）。</p>
      <div className="flex flex-wrap gap-1">{left.map((n) => <button key={n} className="btn" onClick={() => setOrder([...order, n])}>{n}</button>)}</div>
      <div className="font-mono text-sm">名單：{order.join(" → ") || "（空）"}</div>
      <button className="btn btn-sm" onClick={() => setOrder([])}>重來</button>
      <CheckResult ok={ok} okText="正確！Amy 和 Anna 第一個字母相同，比第二個字母 m < n。" badText="Amy 和 Anna 誰在前？比第二個字母。" />
    </div>
  );
}

function compareDetail(a: string, b: string) {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (i === a.length || i === b.length) return { i, why: i === a.length && i === b.length ? "兩個字串完全相同" : `前 ${i} 個字元都相同，較短的 '${a.length < b.length ? a : b}' 排前面` };
  return { i, why: `第 ${i + 1} 個字元不同：'${a[i]}'(${a.charCodeAt(i)}) ${a[i] < b[i] ? "<" : ">"} '${b[i]}'(${b.charCodeAt(i)})` };
}

export function Tool() {
  const [txt, setTxt] = useState("John\nMary\nAmy\nBen\nAnna");
  const names = txt.split("\n").map((x) => x.replace(/\r/g, "")).filter((x) => x !== "").slice(0, 20);
  const steps = useMemo(() => insertionSteps(names.map((_, i) => i), (x, y) => names[x] < names[y], (x) => names[x]), [txt]); // eslint-disable-line
  const s = useStepper(steps.length, txt);
  const st = steps[s.k];
  const [a, b] = st.compare ?? [-1, -1];
  const cd = a >= 0 ? compareDetail(names[st.arr[a]], names[st.arr[b]]) : null;
  const [x, setX] = useState("apple"), [y, setY] = useState("Apple");
  const d2 = compareDetail(x, y);
  return (
    <div className="space-y-3">
      <div className="grid gap-3 md:grid-cols-[200px_1fr]">
        <label className="text-sm">名單（每行一個）<textarea className="input h-40 font-mono" value={txt} onChange={(e) => setTxt(e.target.value)} /></label>
        <div className="space-y-2">
          <StepControls s={s} />
          <div className="flex flex-wrap gap-1">{st.arr.map((id, i) => (
            <div key={i} className={"rounded-lg border-2 px-2 py-1 font-mono " + (st.compare?.includes(i) ? "border-blue-500 bg-blue-50 dark:bg-blue-950" : st.key === i ? "border-violet-500 bg-violet-50 dark:bg-violet-950" : i < (st.sortedUntil ?? 0) ? "border-emerald-400" : "border-slate-300 dark:border-slate-600")}>
              {[...names[id]].map((ch, k) => <span key={k} className={cd && st.compare?.includes(i) && k === cd.i ? "rounded bg-amber-300 text-black" : ""}>{ch}</span>)}
            </div>
          ))}</div>
          <div className="rounded-lg border p-2 text-sm dark:border-slate-700">{st.msg}{cd && <div className="text-xs muted">{cd.why}</div>}</div>
        </div>
      </div>
      <div className="math-box text-sm space-y-1">
        <div className="font-semibold">字串比較實驗室</div>
        <div className="flex flex-wrap items-center gap-2"><input className="input w-32 font-mono" value={x} onChange={(e) => setX(e.target.value)} /><span className="font-mono">{x < y ? "<" : x > y ? ">" : "=="}</span><input className="input w-32 font-mono" value={y} onChange={(e) => setY(e.target.value)} /></div>
        <div>{d2.why}</div>
        <div className="text-xs">Python 依字元的 Unicode 編碼比較：所有大寫字母（A=65～Z=90）都排在小寫字母（a=97～z=122）前面。本題名字的大小寫格式一致（原題沒有規定混合大小寫），所以直接 <code className="code">sort()</code> 即可。</div>
      </div>
    </div>
  );
}
