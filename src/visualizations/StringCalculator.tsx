import { useState } from "react";
import { CheckResult, useStepper, StepControls } from "./shared";

export function calc(s: string): { ok: boolean; a?: number; op?: string; b?: number; result?: number; error?: string } {
  if (s.length !== 5) return { ok: false, error: `長度是 ${s.length}，題目規定必須剛好 5 個字元（AA?BB）` };
  const A = s.slice(0, 2), op = s[2], B = s.slice(3);
  if (!/^\d\d$/.test(A) || !/^\d\d$/.test(B)) return { ok: false, error: "AA 或 BB 不是兩位數字，int() 會發生 ValueError" };
  const a = Number(A), b = Number(B);
  if (op === "+") return { ok: true, a, op, b, result: a + b };
  if (op === "-") return { ok: true, a, op, b, result: a - b };
  if (op === "*") return { ok: true, a, op, b, result: a * b };
  return { ok: false, a, op, b, error: `運算符號「${op}」不是 +、- 或 *` };
}

export function Manual() {
  const qs = ["24*13", "57-89", "10+99", "99*99"];
  const [ans, setAns] = useState<string[]>(qs.map(() => ""));
  const [ok, setOk] = useState<boolean | null>(null);
  return (
    <div className="space-y-2">
      <p className="text-sm">先用心算／筆算完成下面四個算式，觀察：要先把字串拆成「前兩字、符號、後兩字」。</p>
      {qs.map((q, i) => (
        <div key={q} className="flex items-center gap-2">
          <code className="code w-20">{q}</code>
          <span className="text-xs muted">AA={q.slice(0, 2)}，?={q[2]}，BB={q.slice(3)} →</span>
          <input className="input w-28 font-mono" value={ans[i]} onChange={(e) => { const c = [...ans]; c[i] = e.target.value; setAns(c); setOk(null); }} />
        </div>
      ))}
      <button className="btn btn-primary btn-sm" onClick={() => setOk(qs.every((q, i) => ans[i].trim() === String(calc(q).result)))}>檢查</button>
      <CheckResult ok={ok} okText="全部正確！注意 57-89 的結果是負數 -32。" badText="有答案不對，特別注意減法可能出現負數。" />
    </div>
  );
}

export function Tool() {
  const [s, setS] = useState("24*13");
  const r = calc(s.trim());
  const st = useStepper(5, s);
  const chars = [...s.trim()];
  const stages = ["原始字串", "s[:2] 取前兩字", "s[2] 取運算符號", "s[3:] 取後兩字", "int() 轉換並依符號計算"];
  return (
    <div className="space-y-3">
      <label className="text-sm">算式：<input className="input inline-block w-36 font-mono" value={s} onChange={(e) => setS(e.target.value)} maxLength={10} /></label>
      <div className="flex flex-wrap gap-1">{["24*13", "57-89", "10+99", "99*99", "2*13", "24/13"].map((x) => <button key={x} className="btn btn-sm font-mono" onClick={() => setS(x)}>{x}</button>)}</div>
      <StepControls s={st} />
      <div className="text-sm font-semibold">{stages[st.k]}</div>
      <div className="flex gap-1">
        {chars.map((c, i) => {
          const part = i < 2 ? "A" : i === 2 ? "op" : "B";
          const hl = (st.k === 1 && part === "A") || (st.k === 2 && part === "op") || (st.k === 3 && part === "B") || st.k === 4;
          return (
            <div key={i} className="flex flex-col items-center">
              <div className={"flex h-11 w-11 items-center justify-center rounded border-2 font-mono text-lg " + (hl ? (part === "op" ? "border-amber-500 bg-amber-100 dark:bg-amber-900" : "border-blue-500 bg-blue-100 dark:bg-blue-900") : "border-slate-300 dark:border-slate-600")}>{c}</div>
              <div className="text-[10px] muted">[{i}]</div>
            </div>
          );
        })}
      </div>
      {st.k >= 1 && <div className="font-mono text-sm">a = int(s[:2]) = int('{s.slice(0, 2)}') = {r.a ?? "✗"}</div>}
      {st.k >= 2 && <div className="font-mono text-sm">op = s[2] = '{s[2] ?? ""}'</div>}
      {st.k >= 3 && <div className="font-mono text-sm">b = int(s[3:]) = int('{s.slice(3)}') = {r.b ?? "✗"}</div>}
      {st.k >= 4 && (r.ok ? (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2 text-sm">
            {["+", "-", "*"].map((o) => <span key={o} className={"chip border " + (o === r.op ? "border-emerald-500 bg-emerald-100 dark:bg-emerald-900" : "opacity-50")}>{o === "+" ? "if op == '+'" : o === "-" ? "elif op == '-'" : "elif op == '*'"} {o === r.op ? "✓ 成立" : "✗"}</span>)}
          </div>
          <div className="note-ok font-mono text-lg">{r.a} {r.op} {r.b} = {r.result}</div>
          {r.op === "-" && (r.result ?? 0) < 0 && <NumberLine a={r.a!} b={r.b!} />}
        </div>
      ) : <div className="note-err">{r.error}</div>)}
    </div>
  );
}

function NumberLine({ a, b }: { a: number; b: number }) {
  const lo = Math.min(0, a - b) - 10, hi = Math.max(a, 0) + 10, W = 560;
  const x = (v: number) => 20 + ((v - lo) / (hi - lo)) * (W - 40);
  return (
    <div className="math-box">
      <div className="mb-1 text-sm font-semibold">數線：從 {a} 往左走 {b} 格，越過 0 變成負數</div>
      <svg viewBox={`0 0 ${W} 70`} className="w-full max-w-xl">
        <line x1={10} y1={40} x2={W - 10} y2={40} stroke="currentColor" />
        {[lo + 10, 0, a, a - b].map((v, i) => <g key={i}><line x1={x(v)} y1={34} x2={x(v)} y2={46} stroke="currentColor" /><text x={x(v)} y={62} textAnchor="middle" fontSize={11} fill="currentColor">{v}</text></g>)}
        <path d={`M${x(a)},28 Q${(x(a) + x(a - b)) / 2},0 ${x(a - b)},28`} fill="none" stroke="#8b5cf6" strokeWidth={2} markerEnd="url(#nl)" />
        <defs><marker id="nl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L10,5L0,10z" fill="#8b5cf6" /></marker></defs>
      </svg>
    </div>
  );
}
