import { lazy, Suspense, useState } from "react";
import { Tex } from "../components/common/Rich";
import { CheckResult } from "./shared";

const Scene3D = lazy(() => import("./Scene3D"));
export const dist3 = (p: number[]) => Math.sqrt((p[3] - p[0]) ** 2 + (p[4] - p[1]) ** 2 + (p[5] - p[2]) ** 2);
const f2 = (x: number) => x.toFixed(2);

export function Manual() {
  const [a, setA] = useState(""), [b, setB] = useState(""), [c, setC] = useState("");
  const [ok, setOk] = useState<boolean | null>(null);
  return (
    <div className="space-y-2">
      <p className="text-sm">點 A(1,2,3)、B(4,6,8)。先手算三個方向的差，再平方相加、開根號。</p>
      <div className="flex flex-wrap items-center gap-2 text-sm">dx² = <input className="input w-20" value={a} onChange={(e) => { setA(e.target.value); setOk(null); }} />dy² = <input className="input w-20" value={b} onChange={(e) => { setB(e.target.value); setOk(null); }} />dz² = <input className="input w-20" value={c} onChange={(e) => { setC(e.target.value); setOk(null); }} /></div>
      <button className="btn btn-primary btn-sm" onClick={() => setOk(a.trim() === "9" && b.trim() === "16" && c.trim() === "25")}>檢查</button>
      <CheckResult ok={ok} okText="正確！9 + 16 + 25 = 50，√50 ≈ 7.07。" badText="dx = 4−1 = 3，平方是多少？dy = 6−2，dz = 8−3。" />
    </div>
  );
}

export function Tool() {
  const [tab, setTab] = useState(0);
  const tabs = ["① 數線距離", "② 平方與平方根", "③ 畢氏定理", "④ 平面兩點", "⑤ 空間兩點 3D"];
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1">{tabs.map((t, i) => <button key={i} className={"tab " + (tab === i ? "tab-active" : "")} onClick={() => setTab(i)}>{t}</button>)}</div>
      {tab === 0 && <Line1D />}{tab === 1 && <Squares />}{tab === 2 && <Pyth />}{tab === 3 && <Plane2D />}{tab === 4 && <Space />}
    </div>
  );
}

function Line1D() {
  const [a, setA] = useState(-3), [b, setB] = useState(5);
  const x = (v: number) => 20 + (v + 10) * 26;
  return (
    <div className="space-y-2">
      <div className="flex gap-3 text-sm"><label>a <input type="number" className="input w-20" value={a} onChange={(e) => setA(Math.max(-10, Math.min(10, Number(e.target.value))))} /></label><label>b <input type="number" className="input w-20" value={b} onChange={(e) => setB(Math.max(-10, Math.min(10, Number(e.target.value))))} /></label></div>
      <svg viewBox="0 0 560 60" className="w-full max-w-2xl">
        <line x1={10} y1={30} x2={550} y2={30} stroke="currentColor" />
        {Array.from({ length: 21 }, (_, i) => i - 10).map((v) => <g key={v}><line x1={x(v)} y1={26} x2={x(v)} y2={34} stroke="currentColor" /><text x={x(v)} y={50} fontSize={9} textAnchor="middle" fill="currentColor">{v}</text></g>)}
        <line x1={x(a)} y1={30} x2={x(b)} y2={30} stroke="#8b5cf6" strokeWidth={5} />
        <circle cx={x(a)} cy={30} r={6} fill="#2563eb" /><circle cx={x(b)} cy={30} r={6} fill="#10b981" />
      </svg>
      <div className="math-box">距離 = <Tex>{`|b-a| = |${b}-(${a})| = ${Math.abs(b - a)}`}</Tex>。距離一定 ≥ 0，所以用絕對值。</div>
    </div>
  );
}

function Squares() {
  const [n, setN] = useState(5);
  return (
    <div className="space-y-2">
      <label className="text-sm">邊長 <input type="range" min={1} max={12} value={n} onChange={(e) => setN(Number(e.target.value))} className="accent-violet-600" /> {n}</label>
      <div className="inline-grid gap-px bg-violet-300" style={{ gridTemplateColumns: `repeat(${n}, 16px)` }}>{Array.from({ length: n * n }).map((_, i) => <div key={i} className="h-4 w-4 bg-violet-100 dark:bg-violet-900" />)}</div>
      <div className="math-box"><Tex>{`${n}^2 = ${n * n}`}</Tex>（{n * n} 個小方格），反過來 <Tex>{`\\sqrt{${n * n}} = ${n}`}</Tex>。Python：<code className="code">{n}**2</code>、<code className="code">math.sqrt({n * n})</code>。平方根不是整數時，例如 <Tex>{"\\sqrt{50}\\approx 7.0711"}</Tex>。</div>
    </div>
  );
}

function Pyth() {
  const [a, setA] = useState(3), [b, setB] = useState(4);
  const s = 22, c = Math.sqrt(a * a + b * b);
  return (
    <div className="space-y-2">
      <div className="flex gap-3 text-sm"><label>a <input type="range" min={1} max={8} value={a} onChange={(e) => setA(Number(e.target.value))} /> {a}</label><label>b <input type="range" min={1} max={8} value={b} onChange={(e) => setB(Number(e.target.value))} /> {b}</label></div>
      <svg viewBox="0 0 400 260" className="w-full max-w-md">
        <polygon points={`40,${40 + b * s} ${40 + a * s},${40 + b * s} 40,40`} fill="#ede9fe" stroke="#8b5cf6" strokeWidth={2} />
        <text x={40 + (a * s) / 2} y={58 + b * s} textAnchor="middle" fontSize={13} fill="currentColor">a = {a}</text>
        <text x={26} y={40 + (b * s) / 2} textAnchor="end" fontSize={13} fill="currentColor">b = {b}</text>
        <text x={50 + (a * s) / 2} y={36 + (b * s) / 2} fontSize={13} fill="#7c3aed">c ≈ {c.toFixed(2)}</text>
        <rect x={40} y={40 + b * s - 10} width={10} height={10} fill="none" stroke="#8b5cf6" />
      </svg>
      <div className="math-box"><Tex>{`c^2 = a^2 + b^2 = ${a * a} + ${b * b} = ${a * a + b * b}`}</Tex>，<Tex>{`c = \\sqrt{${a * a + b * b}} \\approx ${c.toFixed(4)}`}</Tex></div>
    </div>
  );
}

function Plane2D() {
  const [p, setP] = useState({ x1: 1, y1: 1, x2: 5, y2: 4 });
  const s = 30, X = (v: number) => 30 + v * s, Y = (v: number) => 250 - v * s;
  const [drag, setDrag] = useState<0 | 1 | 2>(0);
  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drag) return;
    const r = e.currentTarget.getBoundingClientRect();
    const vx = Math.round((((e.clientX - r.left) / r.width) * 300 - 30) / s), vy = Math.round((250 - ((e.clientY - r.top) / r.height) * 270) / s);
    const cx = Math.max(0, Math.min(8, vx)), cy = Math.max(0, Math.min(7, vy));
    setP((q) => (drag === 1 ? { ...q, x1: cx, y1: cy } : { ...q, x2: cx, y2: cy }));
  };
  const dx = p.x2 - p.x1, dy = p.y2 - p.y1, d = Math.hypot(dx, dy);
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <svg viewBox="0 0 300 270" className="w-full max-w-sm touch-none select-none" onPointerMove={onMove} onPointerUp={() => setDrag(0)} onPointerLeave={() => setDrag(0)}>
        {Array.from({ length: 9 }).map((_, i) => <line key={"v" + i} x1={X(i)} y1={Y(0)} x2={X(i)} y2={Y(7)} stroke="#cbd5e1" strokeWidth={0.5} />)}
        {Array.from({ length: 8 }).map((_, i) => <line key={"h" + i} x1={X(0)} y1={Y(i)} x2={X(8)} y2={Y(i)} stroke="#cbd5e1" strokeWidth={0.5} />)}
        <line x1={X(p.x1)} y1={Y(p.y1)} x2={X(p.x2)} y2={Y(p.y1)} stroke="#f59e0b" strokeWidth={2} strokeDasharray="4" />
        <line x1={X(p.x2)} y1={Y(p.y1)} x2={X(p.x2)} y2={Y(p.y2)} stroke="#f59e0b" strokeWidth={2} strokeDasharray="4" />
        <line x1={X(p.x1)} y1={Y(p.y1)} x2={X(p.x2)} y2={Y(p.y2)} stroke="#8b5cf6" strokeWidth={3} />
        <circle cx={X(p.x1)} cy={Y(p.y1)} r={9} fill="#2563eb" className="cursor-grab" onPointerDown={() => setDrag(1)} />
        <circle cx={X(p.x2)} cy={Y(p.y2)} r={9} fill="#10b981" className="cursor-grab" onPointerDown={() => setDrag(2)} />
        <text x={X(p.x1)} y={Y(p.y1) + 22} fontSize={11} textAnchor="middle" fill="currentColor">A({p.x1},{p.y1})</text>
        <text x={X(p.x2)} y={Y(p.y2) - 14} fontSize={11} textAnchor="middle" fill="currentColor">B({p.x2},{p.y2})</text>
      </svg>
      <div className="space-y-2">
        <p className="text-sm">拖曳藍點 A 與綠點 B（只能放在格子點上）。橘色虛線是兩個方向的差。</p>
        <div className="math-box space-y-1">
          <div><Tex>{`\\Delta x = ${p.x2} - ${p.x1} = ${dx}`}</Tex>，<Tex>{`\\Delta y = ${p.y2} - ${p.y1} = ${dy}`}</Tex></div>
          <div><Tex>{`d = \\sqrt{(${dx})^2 + (${dy})^2} = \\sqrt{${dx * dx + dy * dy}} \\approx ${d.toFixed(2)}`}</Tex></div>
        </div>
      </div>
    </div>
  );
}

function Space() {
  const [v, setV] = useState([1, 2, 3, 4, 6, 8]);
  const names = ["x1", "y1", "z1", "x2", "y2", "z2"];
  const dx = v[3] - v[0], dy = v[4] - v[1], dz = v[5] - v[2];
  const d = dist3(v);
  const [show3d, setShow3d] = useState(false);
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">{names.map((n, i) => <label key={n} className="text-xs">{n}<input type="number" step="0.5" className="input" value={v[i]} onChange={(e) => { const c = [...v]; c[i] = Number(e.target.value) || 0; setV(c); }} /></label>)}</div>
      <div className="math-box space-y-1">
        <div><Tex>{`d = \\sqrt{(x_2-x_1)^2 + (y_2-y_1)^2 + (z_2-z_1)^2}`}</Tex></div>
        <div><Tex>{`= \\sqrt{(${dx})^2 + (${dy})^2 + (${dz})^2} = \\sqrt{${dx * dx + dy * dy + dz * dz}} \\approx ${d.toFixed(4)}`}</Tex></div>
        <div>輸出到小數點後兩位：<code className="code">f"{"{d:.2f}"}"</code> → <strong>{f2(d)}</strong>（四捨五入規則見「數學教室：小數位數」）</div>
      </div>
      {!show3d ? <button className="btn" onClick={() => setShow3d(true)}>載入 3D 立體圖（three.js，可拖曳旋轉）</button> : (
        <Suspense fallback={<div className="muted">載入 3D 元件中…</div>}><Scene3D p={v} /></Suspense>
      )}
      <p className="text-xs muted">若 3D 圖無法顯示（例如瀏覽器不支援 WebGL），上方的數學計算仍然完整可用。</p>
    </div>
  );
}
