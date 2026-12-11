import { useState } from "react";
import { useStepper, StepControls, Cell, CheckResult, parseInts } from "./shared";

export function Manual() {
  const nums = [18, -3, 9, 9, 2];
  const [picked, setPicked] = useState<number[]>([]);
  const ok = picked.length === nums.length ? picked.every((p, i) => p === nums.length - 1 - i) : null;
  return (
    <div className="space-y-2">
      <p className="text-sm">你是倉庫管理員：貨物從最後一個開始出貨。請依序點選要出貨的箱子。</p>
      <div className="flex gap-1">{nums.map((n, i) => <button key={i} disabled={picked.includes(i)} onClick={() => setPicked([...picked, i])} className={"flex h-12 w-12 flex-col items-center justify-center rounded border-2 font-mono " + (picked.includes(i) ? "opacity-30" : "border-amber-500 bg-amber-50 dark:bg-amber-950")}>{n}<span className="text-[9px] muted">[{i}]</span></button>)}</div>
      <div className="text-sm">出貨順序：<span className="font-mono">{picked.map((i) => nums[i]).join(" ") || "（尚未選擇）"}</span></div>
      <button className="btn btn-sm" onClick={() => setPicked([])}>重來</button>
      <CheckResult ok={ok} okText="正確！索引順序是 4, 3, 2, 1, 0，也就是 range(N-1, -1, -1)。" badText="要從最後一個（索引最大）開始。" />
    </div>
  );
}

export function Tool() {
  const [txt, setTxt] = useState("5 18 -3 9 9 2");
  const d = parseInts(txt); const N = d[0] ?? 0; const nums = d.slice(1, 1 + N);
  const s = useStepper(nums.length + 1, txt);
  const i = nums.length - 1 - (s.k - 1);
  const res = nums.slice().reverse().slice(0, s.k);
  return (
    <div className="space-y-3">
      <label className="text-sm">輸入資料：<input className="input inline-block w-64 font-mono" value={txt} onChange={(e) => setTxt(e.target.value)} /></label>
      {nums.length !== N && <div className="note-warn">N = {N}，但後面有 {d.length - 1} 個數字。</div>}
      <StepControls s={s} />
      <div className="text-xs muted">nums（原始串列）</div>
      <div className="flex gap-1">{nums.map((n, j) => <div key={j} className="flex flex-col items-center"><Cell hl={s.k > 0 && j === i} color="blue">{n}</Cell><span className="text-[10px] muted">{j}</span><span className="text-[10px] text-violet-600">{j - nums.length}</span></div>)}</div>
      {s.k > 0 && <div className="font-mono text-sm">i = {i} → result.append(nums[{i}]) → 加入 {nums[i]}</div>}
      <div className="text-xs muted">result（倒序後）</div>
      <div className="flex min-h-10 gap-1">{res.map((n, j) => <Cell key={j} hl color="green">{n}</Cell>)}</div>
      {s.k === nums.length && <div className="note-ok font-mono">print(*result) → {res.join(" ")}</div>}
      <div className="math-box text-sm">三種寫法結果相同：<code className="code">range(N-1, -1, -1)</code>（終點 -1 不包含，所以會跑到 0）、<code className="code">nums[::-1]</code>、<code className="code">reversed(nums)</code>。</div>
    </div>
  );
}
