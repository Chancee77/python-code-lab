import { useState } from "react";
import { Tex } from "../components/common/Rich";
import { CheckResult } from "./shared";

export function exactBits(a: number, b: number): number | null {
  if (b * Math.log2(a) > 12000) return null;
  return (BigInt(a) ** BigInt(b)).toString(2).length;
}

export function Manual() {
  const nums = [1, 2, 5, 8, 13];
  const [bits, setBits] = useState(nums.map(() => ""));
  const [ok, setOk] = useState<boolean | null>(null);
  return (
    <div className="space-y-2">
      <p className="text-sm">把每個十進位數寫成二進位（不含前導零）：</p>
      {nums.map((n, i) => <div key={n} className="flex items-center gap-2"><span className="w-8 font-mono">{n}</span>→<input className="input w-32 font-mono" value={bits[i]} onChange={(e) => { const c = [...bits]; c[i] = e.target.value; setBits(c); setOk(null); }} /></div>)}
      <button className="btn btn-primary btn-sm" onClick={() => setOk(nums.every((n, i) => bits[i].trim() === n.toString(2)))}>檢查</button>
      <CheckResult ok={ok} okText="正確！數一數長度：1→1位、2→2位、5→3位、8→4位、13→4位。" badText="提示：13 = 8 + 4 + 1 → 1101。" />
    </div>
  );
}

export function Tool() {
  const [n, setN] = useState(13);
  const [a, setA] = useState(3), [b, setB] = useState(25);
  const bin = n.toString(2);
  const L = b * Math.log2(a);
  const isPow2 = (a & (a - 1)) === 0;
  const k = isPow2 ? Math.round(Math.log2(a)) * b + 1 : Math.floor(L) + 1;
  const ex = exactBits(a, b);
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h4 className="h3">① 二進位位值（點選位元開關）</h4>
        <div className="flex flex-wrap gap-1">
          {Array.from({ length: 10 }).map((_, i) => {
            const p = 9 - i; const on = (n >> p) & 1;
            return (
              <button key={p} onClick={() => setN(n ^ (1 << p))} className="flex flex-col items-center">
                <div className="text-[10px] muted">2^{p}={1 << p}</div>
                <div className={"flex h-10 w-10 items-center justify-center rounded border-2 font-mono text-lg " + (on ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300 dark:border-slate-600")}>{on}</div>
              </button>
            );
          })}
        </div>
        <div className="math-box text-sm">十進位 <strong>{n}</strong> = 二進位 <code className="code">{bin}</code>，共 <strong>{n === 0 ? 0 : bin.length}</strong> 個位元。{n > 0 && <> 因為 <Tex>{`2^{${bin.length - 1}} = ${1 << (bin.length - 1)} \\le ${n} < 2^{${bin.length}} = ${2 ** bin.length}`}</Tex></>}</div>
      </div>
      <div className="space-y-2">
        <h4 className="h3">② a 的 b 次方需要幾個位元</h4>
        <div className="flex flex-wrap gap-3 text-sm">
          <label>a <input type="number" className="input w-28" min={1} max={10000} value={a} onChange={(e) => setA(Math.max(1, Math.min(10000, Number(e.target.value) || 1)))} /></label>
          <label>b <input type="number" className="input w-28" min={1} max={10000} value={b} onChange={(e) => setB(Math.max(1, Math.min(10000, Number(e.target.value) || 1)))} /></label>
        </div>
        <div className="flex flex-wrap gap-1">{[[3, 25], [2, 10], [8, 3], [1, 100], [10000, 10000]].map(([x, y]) => <button key={`${x}-${y}`} className="btn btn-sm font-mono" onClick={() => { setA(x); setB(y); }}>{x}^{y}</button>)}</div>
        <div className="math-box space-y-1 text-sm">
          <div>換底公式：<Tex>{`\\log_2 a = \\dfrac{\\log_{10} a}{\\log_{10} 2}`}</Tex>；Python 也可直接用 <code className="code">math.log2(a)</code></div>
          <div><Tex>{`\\log_2(a^b) = b\\log_2 a = ${b} \\times ${Math.log2(a).toFixed(6)} = ${L.toFixed(6)}`}</Tex></div>
          {isPow2 ? <div>a 是 2 的次方（<code className="code">a &amp; (a-1) == 0</code>），可直接用整數算：<Tex>{`\\log_2 a = ${Math.round(Math.log2(a))}`}</Tex>，位元數 = {Math.round(Math.log2(a))} × {b} + 1 = <strong>{k}</strong>（避免浮點誤差）</div>
            : <div>位元數 = <Tex>{`\\lfloor ${L.toFixed(6)} \\rfloor + 1 = ${k}`}</Tex></div>}
        </div>
        <div className={ex === null ? "note-info" : ex === k ? "note-ok" : "note-err"}>{ex === null ? "數字太大，工具不做 BigInt 驗證。" : <>BigInt 精確驗證：{ex} 個位元 {ex === k ? "✓ 相同" : "✗ 不同"}</>}</div>
      </div>
    </div>
  );
}
