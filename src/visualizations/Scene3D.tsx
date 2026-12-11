import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export default function Scene3D({ p }: { p: number[] }) {
  const host = useRef<HTMLDivElement>(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    const el = host.current!;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { setErr("這台裝置的瀏覽器不支援 WebGL，無法顯示 3D 圖。"); return; }
    const w = el.clientWidth, h = 340;
    renderer.setSize(w, h); renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(45, w / h, 0.1, 1000);
    const span = Math.max(4, ...p.map(Math.abs)) * 1.2;
    const group = new THREE.Group(); scene.add(group);
    group.add(new THREE.AxesHelper(span));
    const grid = new THREE.GridHelper(span * 2, Math.round(span * 2), 0x94a3b8, 0xe2e8f0); group.add(grid);
    const A = new THREE.Vector3(p[0], p[2], p[1]), B = new THREE.Vector3(p[3], p[5], p[4]); // three.js 的 y 軸朝上 → 用 z 當高度
    const ball = (v: THREE.Vector3, c: number) => { const m = new THREE.Mesh(new THREE.SphereGeometry(span / 28), new THREE.MeshBasicMaterial({ color: c })); m.position.copy(v); group.add(m); };
    ball(A, 0x2563eb); ball(B, 0x10b981);
    const line = (a: THREE.Vector3, b: THREE.Vector3, c: number, dashed = false) => {
      const g = new THREE.BufferGeometry().setFromPoints([a, b]);
      const mat = dashed ? new THREE.LineDashedMaterial({ color: c, dashSize: 0.3, gapSize: 0.2 }) : new THREE.LineBasicMaterial({ color: c });
      const l = new THREE.Line(g, mat); if (dashed) l.computeLineDistances(); group.add(l);
    };
    const C1 = new THREE.Vector3(B.x, A.y, A.z), C2 = new THREE.Vector3(B.x, A.y, B.z);
    line(A, C1, 0xef4444, true); line(C1, C2, 0x22c55e, true); line(C2, B, 0x3b82f6, true); line(A, B, 0x8b5cf6);
    const mid = A.clone().add(B).multiplyScalar(0.5); cam.position.set(mid.x + span * 1.0, mid.y + span * 0.8, mid.z + span * 1.1); cam.lookAt(mid);
    let rx = 0, ry = 0, down = false, lx = 0, ly = 0, raf = 0;
    const pd = (e: PointerEvent) => { down = true; lx = e.clientX; ly = e.clientY; };
    const pm = (e: PointerEvent) => { if (!down) return; ry += (e.clientX - lx) * 0.01; rx += (e.clientY - ly) * 0.01; lx = e.clientX; ly = e.clientY; };
    const pu = () => { down = false; };
    renderer.domElement.addEventListener("pointerdown", pd); window.addEventListener("pointermove", pm); window.addEventListener("pointerup", pu);
    const loop = () => { group.rotation.y = ry; group.rotation.x = rx; renderer.render(scene, cam); raf = requestAnimationFrame(loop); };
    loop();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("pointermove", pm); window.removeEventListener("pointerup", pu); renderer.dispose(); el.innerHTML = ""; };
  }, [p]);
  return (
    <div>
      {err ? <div className="note-warn">{err}</div> : <div ref={host} className="w-full touch-none rounded-xl border dark:border-slate-700" style={{ height: 340 }} />}
      <div className="mt-1 flex flex-wrap gap-3 text-xs"><span className="text-blue-600">● A</span><span className="text-emerald-600">● B</span><span className="text-red-500">-- x 方向差</span><span className="text-green-500">-- y 方向差</span><span className="text-blue-500">-- z 方向差</span><span className="text-violet-600">— 直線距離</span><span className="muted">拖曳可旋轉</span></div>
    </div>
  );
}
