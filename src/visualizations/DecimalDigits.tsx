import { useState } from "react";
import { Tex } from "../components/common/Rich";
import { CheckResult } from "./shared";

/** 用 BigInt 精確計算（只在教學工具內、且限制 a^b 位數 ≤ 4000 時使用，用來和對數法互相驗證） */
export function exactDigits(a: number, b: number): number | null {
  if (b * Math.log10(a) > 4000) return null;
  return (BigInt(a) ** BigInt(b)).toString().length;
}
export const logDigits = (a: number, b: number) => Math.floor(b * Math.log10(a)) + 1;

export function Manual() {
  const rows = [[10, 1], [99, 1], [100, 1], [999, 1], [1000, 1]];
  const [ans, setAns] = useState(rows.map(() => ""));
  const [ok, setOk] = useState<boolean | null>(null);
  return (
    <div className="space-y-2">
      <p className="text-sm">先觀察「幾位數」和 log10 的關係。填出每個數字的位數：</p>
      <table className="text-sm"><thead><tr><th>數字</th><th>log10</th><th>位數</th></tr></thead><tbody>
        {rows.map(([n], i) => <tr key={n}><td className="font-mono">{n}</td><td className="font-mono">{Math.log10(n).toFixed(4)}</td><td><input className="input w-16" value={ans[i]} onChange={(e) => { const c = [...ans]; c[i] = e.target.value; setAns(c); setOk(null); }} /></td></tr>)}
      </tbody></table>
      <button className="btn btn-primary btn-sm" onClick={() => setOk(rows.every(([n], i) => ans[i].trim() === String(String(n).length)))}>檢查</button>
      <CheckResult ok={ok} okText="正確！發現規律了嗎？位數 = ⌊log10(x)⌋ + 1。" badText="數一數每個數字有幾個字元。" />
    </div>
  );
}

export function Tool() {
  const [a, setA] = useState(3), [b, setB] = useState(25);
  const L = b * Math.log10(a);
  const d = Math.floor(L) + 1;
  const ex = exactDigits(a, b);
  const pw = Math.floor(L);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3 text-sm">
        <label>a <input type="number" className="input w-28" min={1} max={10000} value={a} onChange={(e) => setA(Math.max(1, Math.min(10000, Number(e.target.value) || 1)))} /></label>
        <label>b <input type="number" className="input w-28" min={1} max={10000} value={b} onChange={(e) => setB(Math.max(1, Math.min(10000, Number(e.target.value) || 1)))} /></label>
      </div>
      <div className="flex flex-wrap gap-1">{[[3, 25], [2, 10], [10, 3], [10000, 10000], [9999, 10000], [1, 5]].map(([x, y]) => <button key={`${x}-${y}`} className="btn btn-sm font-mono" onClick={() => { setA(x); setB(y); }}>{x}^{y}</button>)}</div>
      <div className="math-box space-y-1 text-sm">
        <div>① 位數規律：若 <Tex>{"10^{k} \\le x < 10^{k+1}"}</Tex>，則 x 有 k+1 位。</div>
        <div>② 取對數：<Tex>{`\\log_{10}(a^b) = b \\times \\log_{10} a = ${b} \\times ${Math.log10(a).toFixed(6)} = ${L.toFixed(6)}`}</Tex></div>
        <div>③ 向下取整：<Tex>{`\\lfloor ${L.toFixed(6)} \\rfloor = ${pw}`}</Tex>，代表 <Tex>{`10^{${pw}} \\le a^b < 10^{${pw + 1}}`}</Tex></div>
        <div>④ 位數 = {pw} + 1 = <strong className="text-lg">{d}</strong></div>
      </div>
      <div className="relative h-14 rounded-lg border dark:border-slate-700">
        <div className="absolute inset-y-0 left-0 bg-violet-200 dark:bg-violet-900" style={{ width: `${(L - pw) * 100}%` }} />
        <div className="absolute left-1 top-1 text-xs font-mono">10^{pw}</div><div className="absolute right-1 top-1 text-xs font-mono">10^{pw + 1}</div>
        <div className="absolute bottom-1 text-xs font-semibold" style={{ left: `${Math.min(85, (L - pw) * 100)}%` }}>▲ a^b 在這裡（小數部分 {(L - pw).toFixed(3)}）</div>
      </div>
      <div className={ex === null ? "note-info" : ex === d ? "note-ok" : "note-err"}>
        {ex === null ? "這個數字太大（超過 4000 位），工具不做 BigInt 驗證。對數法只需要一次乘法，不需要真的算出這個巨大的數字。" : <>交叉驗證：用 BigInt 精確計算得到 {ex} 位 {ex === d ? "✓ 與對數法相同" : "✗ 與對數法不同！（浮點誤差，詳見數學教室）"}</>}
      </div>
      <div className="note-warn text-sm">⚠️ 浮點數陷阱：當 b·log10(a) 非常接近整數時（例如 a 是 10 的次方），浮點誤差可能讓 floor 少 1。課程參考程式用 Decimal 提高精度；本站另以約 3.3 萬組 (a, b) 與精確整數結果比對未發現錯誤，但這<strong>不是數學證明</strong>。</div>
    </div>
  );
}
