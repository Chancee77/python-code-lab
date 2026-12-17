// 排序實驗室的手動操作小工具
import { useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { CheckLine, SL } from "./ui";
import { compareStrings, compareTuples } from "./engine";

/** 可拖曳的數字卡片（也可用 ← → 按鈕移動，方便手機與鍵盤操作） */
export function DragCards({ initial, target, label }: { initial: (number | string)[]; target: "asc" | "desc" | (number | string)[]; label?: string }) {
  const [cards, setCards] = useState(initial.map((v, i) => ({ v, id: i })));
  const [drag, setDrag] = useState<number | null>(null);
  const [sel, setSel] = useState<number | null>(null);
  const [checked, setChecked] = useState<boolean | null>(null);
  const [moves, setMoves] = useState(0);
  const want = Array.isArray(target) ? target : [...initial].sort((a, b) => (typeof a === "number" ? (target === "asc" ? (a as number) - (b as number) : (b as number) - (a as number)) : 0));
  const move = (from: number, to: number) => {
    if (to < 0 || to >= cards.length || from === to) return;
    const c = [...cards]; const [x] = c.splice(from, 1); c.splice(to, 0, x); setCards(c); setMoves((m) => m + 1); setChecked(null); setSel(to);
  };
  return (
    <div className="space-y-2">
      {label && <div className="text-sm font-medium">{label}</div>}
      <div className="flex flex-wrap gap-2" role="list">
        {cards.map((c, i) => (
          <div key={c.id} role="listitem" draggable onDragStart={() => setDrag(i)} onDragOver={(e) => e.preventDefault()} onDrop={() => { if (drag !== null) move(drag, i); setDrag(null); }}
            className={"flex cursor-grab flex-col items-center rounded-xl border-2 bg-white p-1 shadow-sm active:cursor-grabbing dark:bg-slate-800 " + (sel === i ? "border-blue-500" : "border-slate-300 dark:border-slate-600")}
            onClick={() => setSel(i)}>
            <span className="px-3 py-2 font-mono text-2xl font-bold">{String(c.v)}</span>
            <div className="flex gap-0.5">
              <button className="btn btn-sm !px-1" onClick={(e) => { e.stopPropagation(); move(i, i - 1); }} aria-label={`把 ${c.v} 往左移`} disabled={i === 0}><ArrowLeft size={12} /></button>
              <button className="btn btn-sm !px-1" onClick={(e) => { e.stopPropagation(); move(i, i + 1); }} aria-label={`把 ${c.v} 往右移`} disabled={i === cards.length - 1}><ArrowRight size={12} /></button>
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button className="btn btn-sm btn-primary" onClick={() => setChecked(cards.map((c) => c.v).join() === want.join())}>檢查答案</button>
        <button className="btn btn-sm" onClick={() => { setCards(initial.map((v, i) => ({ v, id: i }))); setChecked(null); setMoves(0); }}><RotateCcw size={12} />重來</button>
        <span className="text-xs muted">已移動 {moves} 次（可以拖曳卡片，或按卡片下方的箭頭）</span>
      </div>
      <CheckLine ok={checked} okText={`排好了！你一共移動了 ${moves} 次。`} badText="順序還不對，從左邊開始一個一個檢查：左邊的應該比右邊的小（或大）嗎？" />
    </div>
  );
}

/** 串列格子：上方元素、下方索引 */
export function ListBoxes({ items, name = "numbers", hl = [], pointers = {}, strings = false }: { items: (number | string)[]; name?: string; hl?: number[]; pointers?: Record<string, number>; strings?: boolean }) {
  return (
    <div className="overflow-x-auto">
      <div className="flex items-end gap-2">
        <span className="mb-6 font-mono font-semibold">{name} =</span>
        {items.map((v, i) => {
          const ps = Object.entries(pointers).filter(([, p]) => p === i).map(([k]) => k);
          return (
            <div key={i} className="relative flex flex-col items-center pt-5">
              {ps.length > 0 && <span className="absolute top-0 whitespace-nowrap rounded bg-slate-800 px-1 font-mono text-[11px] text-white dark:bg-slate-200 dark:text-slate-900">↓{ps.join(",")}</span>}
              <div className={"sl-cell flex h-12 min-w-12 items-center justify-center rounded-lg border-2 px-1 font-mono text-lg font-bold " + (hl.includes(i) ? SL.cmp.soft : SL.idle.soft)}>{strings ? `"${v}"` : String(v)}</div>
              <div className="mt-0.5 font-mono text-xs text-blue-700 dark:text-blue-300">[{i}]</div>
            </div>
          );
        })}
      </div>
      <div className="mt-1 text-xs muted">上排是「元素」（存放的資料），下排藍字是「索引」（位置編號，從 0 開始）。</div>
    </div>
  );
}

/** 比較運算子實驗 */
export function CompareLab() {
  const [a, setA] = useState(8); const [b, setB] = useState(3); const [op, setOp] = useState(">");
  const ops: Record<string, [string, (x: number, y: number) => boolean]> = {
    ">": ["大於", (x, y) => x > y], "<": ["小於", (x, y) => x < y], "==": ["等於", (x, y) => x === y],
    ">=": ["大於等於", (x, y) => x >= y], "<=": ["小於等於", (x, y) => x <= y], "!=": ["不等於", (x, y) => x !== y],
  };
  const r = ops[op][1](a, b);
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2 font-mono text-xl">
        <input type="number" className="input w-24 text-center text-xl" value={a} onChange={(e) => setA(Number(e.target.value))} aria-label="左邊的數字" />
        <select className="input w-24 text-center text-xl" value={op} onChange={(e) => setOp(e.target.value)} aria-label="比較運算子">{Object.keys(ops).map((o) => <option key={o} value={o}>{o}</option>)}</select>
        <input type="number" className="input w-24 text-center text-xl" value={b} onChange={(e) => setB(Number(e.target.value))} aria-label="右邊的數字" />
        <span>→</span>
        <span className={"rounded-lg px-3 py-1 font-bold " + (r ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200" : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200")}>{r ? "✓ True" : "✗ False"}</span>
      </div>
      <div className="text-sm">讀法：「{a} {ops[op][0]} {b} 嗎？」→ {r ? "是，所以結果是 True（真）" : "不是，所以結果是 False（假）"}</div>
    </div>
  );
}

/** 交換兩個變數：三個容器動畫 */
export function SwapBoxes() {
  const steps = [
    { code: "a = 8\nb = 3", a: 8, b: 3, t: "（空）", hl: "", msg: "一開始 a 裝 8，b 裝 3。temp 還沒有東西。" },
    { code: "temp = a", a: 8, b: 3, t: 8, hl: "t", msg: "先把 a 的值「複製」到 temp 保管。a 還是 8，沒有消失。" },
    { code: "a = b", a: 3, b: 3, t: 8, hl: "a", msg: "把 b 的值複製到 a。a 原本的 8 被蓋掉了——幸好 temp 有備份！" },
    { code: "b = temp", a: 3, b: 8, t: 8, hl: "b", msg: "把 temp 保管的 8 放進 b。交換完成：a = 3、b = 8。" },
  ];
  const [k, setK] = useState(0);
  const s = steps[k];
  const Box = ({ name, v, on }: { name: string; v: number | string; on: boolean }) => (
    <div className="flex flex-col items-center"><div className={"sl-cell flex h-16 w-20 items-center justify-center rounded-b-xl border-2 border-t-0 font-mono text-2xl font-bold " + (on ? SL.swap.soft : SL.idle.soft)}>{v}</div><div className="font-mono font-semibold">{name}{on ? " ✎" : ""}</div></div>
  );
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-end gap-6"><Box name="a" v={s.a} on={s.hl === "a"} /><Box name="b" v={s.b} on={s.hl === "b"} /><Box name="temp" v={s.t} on={s.hl === "t"} /></div>
      <pre className="pre text-sm">{steps.slice(0, k + 1).map((x) => x.code).join("\n")}</pre>
      <div className="note-info">{s.msg}</div>
      <div className="flex gap-1"><button className="btn btn-sm" disabled={k === 0} onClick={() => setK(k - 1)}>上一步</button><button className="btn btn-sm btn-primary" disabled={k === steps.length - 1} onClick={() => setK(k + 1)}>下一步</button><span className="text-xs muted self-center">第 {k + 1} / {steps.length} 步（✎ 表示這一步被改寫的容器）</span></div>
    </div>
  );
}

/** i 與 i+1 指標走訪，展示 range(n-1) 與 IndexError */
export function PointerWalk() {
  const nums = [8, 3, 6, 1, 5];
  const [mode, setMode] = useState<"n" | "n1">("n1");
  const [i, setI] = useState(0);
  const max = mode === "n1" ? nums.length - 2 : nums.length - 1;
  const out = i + 1 >= nums.length;
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1">
        <button className={"tab border " + (mode === "n1" ? "tab-active" : "")} onClick={() => { setMode("n1"); setI(0); }}>for i in range(len(numbers) - 1)</button>
        <button className={"tab border " + (mode === "n" ? "tab-active" : "")} onClick={() => { setMode("n"); setI(0); }}>for i in range(len(numbers))（會出錯）</button>
      </div>
      <ListBoxes items={nums} hl={out ? [i] : [i, i + 1]} pointers={out ? { i } : { i, "i+1": i + 1 }} />
      <div className="font-mono text-sm">i = {i}　numbers[i] = {nums[i]}　numbers[i+1] = {out ? <span className="font-bold text-red-600">IndexError！位置 {i + 1} 不存在</span> : nums[i + 1]}</div>
      <div className="flex gap-1"><button className="btn btn-sm" disabled={i === 0} onClick={() => setI(i - 1)}>i 減 1</button><button className="btn btn-sm btn-primary" disabled={i >= max} onClick={() => setI(i + 1)}>下一圈（i 加 1）</button><span className="self-center text-xs muted">range 產生的 i：{Array.from({ length: max + 1 }, (_, t) => t).join("、")}</span></div>
      {out && <div className="note-err">串列只有 5 個元素，最後一個位置是 [4]。當 i = 4 時，numbers[i+1] 要讀 [5]，超出範圍 → <b>IndexError: list index out of range</b>。所以比較「相鄰兩個」時要用 <code className="code">range(n - 1)</code>。</div>}
    </div>
  );
}

/** 字串逐字比較動畫 */
export function StringCompare({ a: a0 = "10", b: b0 = "2", editable = true }: { a?: string; b?: string; editable?: boolean }) {
  const [a, setA] = useState(a0); const [b, setB] = useState(b0);
  const r = useMemo(() => compareStrings(a, b), [a, b]);
  const [k, setK] = useState(0);
  const step = r.steps[Math.min(k, r.steps.length - 1)];
  const done = k >= r.steps.length - 1;
  return (
    <div className="space-y-2">
      {editable && <div className="flex gap-2"><input className="input w-32 font-mono" value={a} onChange={(e) => { setA(e.target.value); setK(0); }} aria-label="第一個字串" /><input className="input w-32 font-mono" value={b} onChange={(e) => { setB(e.target.value); setK(0); }} aria-label="第二個字串" /></div>}
      {[a, b].map((s, row) => (
        <div key={row} className="flex items-center gap-1"><span className="w-10 font-mono text-sm">{row === 0 ? "左" : "右"}</span>{(s || " ").split("").map((ch, i) => (
          <div key={i} className="flex flex-col items-center"><div className={"flex h-10 w-10 items-center justify-center rounded border-2 font-mono text-lg " + (i === step.pos ? SL.cmp.soft : i < step.pos ? SL.done.soft : SL.idle.soft)}>{ch}</div><span className="text-[10px] muted">{ch.codePointAt(0)}</span></div>))}</div>
      ))}
      <div className="note-info text-sm">
        第 {step.pos + 1} 個字元：
        {step.verdict === "same" && <>「{step.a}」({step.ca}) 和「{step.b}」({step.cb}) 一樣 → 看下一個字元。</>}
        {(step.verdict === "less" || step.verdict === "greater") && <>「{step.a}」的編碼 {step.ca} {step.verdict === "less" ? "<" : ">"} 「{step.b}」的編碼 {step.cb} → <b>{step.verdict === "less" ? `"${a}" 比較小，排前面` : `"${b}" 比較小，排前面`}</b>（後面的字元不用再看）。</>}
        {step.verdict === "shorter" && <>左邊已經沒有字元了，較短的字串比較小 → <b>"{a}" 排前面</b>。</>}
        {step.verdict === "longer" && <>右邊已經沒有字元了，較短的字串比較小 → <b>"{b}" 排前面</b>。</>}
        {step.verdict === "equal" && <>兩個字串完全相同。</>}
      </div>
      <div className="flex gap-1"><button className="btn btn-sm" onClick={() => setK(0)}>重來</button><button className="btn btn-sm btn-primary" disabled={done} onClick={() => setK(k + 1)}>比較下一個字元</button></div>
    </div>
  );
}

/** tuple 逐項比較動畫 */
export function TupleCompare({ a, b, names }: { a: number[]; b: number[]; names?: string[] }) {
  const r = compareTuples(a, b);
  const [k, setK] = useState(0);
  const step = r.steps[Math.min(k, r.steps.length - 1)];
  const done = k >= r.steps.length - 1;
  return (
    <div className="space-y-2">
      {[a, b].map((t, row) => (
        <div key={row} className="flex items-center gap-1 font-mono"><span className="w-8 text-sm">{row ? "B" : "A"}</span>(
          {t.map((v, i) => <span key={i} className={"mx-0.5 rounded border-2 px-2 py-1 " + (i === step.pos ? SL.cmp.soft : i < step.pos ? SL.done.soft : SL.idle.soft)}>{v}{names?.[i] ? <sub className="ml-0.5 text-[10px]">{names[i]}</sub> : null}</span>)})
        </div>
      ))}
      <div className="note-info text-sm">第 {step.pos + 1} 項：{step.a} 和 {step.b} {step.verdict === "same" ? "相同 → 這一項分不出大小，看下一項。" : <>不同 → <b>{step.verdict === "less" ? "A 比較小" : "A 比較大"}</b>，比較結束（後面的項目不用看，也<b>不會</b>把數字加起來）。</>}</div>
      <div className="flex gap-1"><button className="btn btn-sm" onClick={() => setK(0)}>重來</button><button className="btn btn-sm btn-primary" disabled={done} onClick={() => setK(k + 1)}>比較下一項</button></div>
    </div>
  );
}

/** 等差數列三角形：4 + 3 + 2 + 1 */
export function Triangle({ n: n0 = 5 }: { n?: number }) {
  const [n, setN] = useState(n0);
  const rows = Array.from({ length: n - 1 }, (_, i) => n - 1 - i);
  const total = (n * (n - 1)) / 2;
  return (
    <div className="space-y-2">
      <label className="flex items-center gap-2 text-sm">資料個數 n = <input type="range" min={2} max={10} value={n} onChange={(e) => setN(Number(e.target.value))} className="accent-blue-600" />{n}</label>
      <div className="space-y-1">{rows.map((c, i) => (
        <div key={i} className="flex items-center gap-1"><span className="w-20 text-xs">第 {i + 1} 輪</span>{Array.from({ length: c }).map((_, j) => <span key={j} className="inline-block h-5 w-5 rounded-sm border border-yellow-600 bg-yellow-300" title="一次比較" />)}{Array.from({ length: n - 1 - c }).map((_, j) => <span key={j} className="inline-block h-5 w-5 rounded-sm border border-dashed border-slate-300 dark:border-slate-600" />)}<span className="ml-2 font-mono text-sm">{c} 次</span></div>
      ))}</div>
      <div className="font-mono text-sm">{rows.join(" + ")} = <b>{total}</b> 次比較　（把兩個這樣的階梯一正一反拼起來，剛好是 {n - 1} × {n} 的長方形，所以一個階梯 = {n - 1} × {n} ÷ 2 = {total}）</div>
    </div>
  );
}

export function useOnce() { const r = useRef(false); return r; }
