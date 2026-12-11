import type { Flowchart as FC, FlowNode } from "../../types";

const W = 210, H = 46, CW = 250, RH = 78, PADL = 70, PADT = 16;

function layout(nodes: FlowNode[]) {
  const pos = new Map<string, { x: number; y: number; row: number; col: number }>();
  let row = -1;
  nodes.forEach((n) => {
    if (!n.sameRow) row++;
    const col = n.col ?? 0;
    pos.set(n.id, { x: PADL + col * CW, y: PADT + row * RH, row, col });
  });
  return { pos, rows: row + 1, cols: Math.max(1, ...nodes.map((n) => (n.col ?? 0) + 1)) };
}

function Shape({ n, x, y, active }: { n: FlowNode; x: number; y: number; active: boolean }) {
  const fill = active ? "#2563eb" : n.kind === "decision" ? "var(--fc-dec)" : n.kind === "loop" ? "var(--fc-loop)" : n.kind === "start" || n.kind === "end" ? "var(--fc-term)" : "var(--fc-proc)";
  const stroke = active ? "#1d4ed8" : "var(--fc-stroke)";
  const cx = x + W / 2, cy = y + H / 2;
  let shape;
  if (n.kind === "start" || n.kind === "end") shape = <rect x={x + 30} y={y} width={W - 60} height={H} rx={23} fill={fill} stroke={stroke} strokeWidth={1.5} />;
  else if (n.kind === "io") shape = <polygon points={`${x + 14},${y} ${x + W},${y} ${x + W - 14},${y + H} ${x},${y + H}`} fill={fill} stroke={stroke} strokeWidth={1.5} />;
  else if (n.kind === "decision") shape = <polygon points={`${cx},${y - 8} ${x + W + 6},${cy} ${cx},${y + H + 8} ${x - 6},${cy}`} fill={fill} stroke={stroke} strokeWidth={1.5} />;
  else if (n.kind === "loop") shape = <polygon points={`${x + 14},${y} ${x + W - 14},${y} ${x + W},${cy} ${x + W - 14},${y + H} ${x + 14},${y + H} ${x},${cy}`} fill={fill} stroke={stroke} strokeWidth={1.5} />;
  else shape = <rect x={x} y={y} width={W} height={H} rx={6} fill={fill} stroke={stroke} strokeWidth={1.5} />;
  const lines = wrap(n.text, n.kind === "decision" ? 13 : 16);
  return (
    <g>
      {shape}
      {lines.map((t, i) => (
        <text key={i} x={cx} y={cy + (i - (lines.length - 1) / 2) * 14 + 4} textAnchor="middle" fontSize={12} fill={active ? "#fff" : "var(--fc-text)"} fontWeight={active ? 700 : 500}>{t}</text>
      ))}
      {active && <text x={x - 8} y={cy + 4} textAnchor="end" fontSize={14} fill="#2563eb">▶</text>}
    </g>
  );
}

function wrap(s: string, n: number) {
  const out: string[] = []; let cur = "";
  for (const ch of s) { cur += ch; if (cur.length >= n) { out.push(cur); cur = ""; } }
  if (cur) out.push(cur);
  return out.slice(0, 3);
}

export default function Flowchart({ flow, activeLine, compact = false }: { flow: FC; activeLine?: number | null; compact?: boolean }) {
  const { pos, rows, cols } = layout(flow.nodes);
  const width = PADL + cols * CW + 60;
  const height = PADT + rows * RH + 10;
  const rightLaneBase = PADL + (cols - 1) * CW + W + 24;
  let leftIdx = 0, rightIdx = 0;
  const activeIds = new Set(flow.nodes.filter((n) => activeLine && n.lines?.includes(activeLine)).map((n) => n.id));
  const kindOf = (id: string) => flow.nodes.find((n) => n.id === id)?.kind;
  const edges = flow.edges.map((e, i) => {
    const a = pos.get(e.from)!, b = pos.get(e.to)!;
    if (!a || !b) return null;
    const aDec = kindOf(e.from) === "decision" ? 8 : 0;
    let d = ""; let lx = 0, ly = 0;
    if (e.route === "left") {
      const lane = PADL - 22 - (leftIdx++ % 4) * 11;
      const sx = a.col === 0 ? a.x : a.x + W / 2, sy = a.col === 0 ? a.y + H / 2 : a.y + H + aDec;
      const ty = b.y + H / 2;
      d = a.col === 0 ? `M${sx},${sy} H${lane} V${ty} H${b.x - 2}` : `M${sx},${sy} V${sy + 12} H${lane} V${ty} H${b.x - 2}`;
      lx = lane + 4; ly = (sy + ty) / 2;
    } else if (e.route === "right") {
      const lane = rightLaneBase + (rightIdx++ % 4) * 12;
      const sy = a.y + H / 2, ty = b.y + H / 2;
      d = `M${a.x + W + (kindOf(e.from) === "decision" ? 6 : 0)},${sy} H${lane} V${ty} H${b.x + W + 2}`;
      lx = a.x + W + 8; ly = sy - 4;
    } else if (a.row === b.row) {
      d = `M${a.x + W + 6},${a.y + H / 2} H${b.x - 2}`;
      lx = a.x + W + 10; ly = a.y + H / 2 - 5;
    } else if (a.col === b.col) {
      d = `M${a.x + W / 2},${a.y + H + aDec} V${b.y - (kindOf(e.to) === "decision" ? 10 : 2)}`;
      lx = a.x + W / 2 + 6; ly = a.y + H + aDec + 13;
    } else {
      const midY = a.y + H + aDec + 12;
      d = `M${a.x + W / 2},${a.y + H + aDec} V${midY} H${b.x + W / 2} V${b.y - 2}`;
      lx = a.x + W / 2 + 6; ly = midY - 2;
    }
    const hot = activeIds.has(e.from);
    return (
      <g key={i}>
        <path d={d} fill="none" stroke={hot ? "#2563eb" : "var(--fc-edge)"} strokeWidth={hot ? 2 : 1.4} markerEnd={hot ? "url(#arrowHot)" : "url(#arrow)"} />
        {e.label && <text x={lx} y={ly} fontSize={11} fill="var(--fc-label)">{e.label}</text>}
      </g>
    );
  });
  return (
    <div className="overflow-auto [--fc-proc:#f1f5f9] [--fc-dec:#fef3c7] [--fc-loop:#ede9fe] [--fc-term:#dcfce7] [--fc-stroke:#94a3b8] [--fc-text:#0f172a] [--fc-edge:#64748b] [--fc-label:#b45309] dark:[--fc-proc:#1e293b] dark:[--fc-dec:#422006] dark:[--fc-loop:#2e1065] dark:[--fc-term:#052e16] dark:[--fc-stroke:#475569] dark:[--fc-text:#e2e8f0] dark:[--fc-edge:#94a3b8] dark:[--fc-label:#fbbf24]">
      <svg viewBox={`0 0 ${width + 40} ${height}`} width={compact ? "100%" : width + 40} style={{ maxWidth: "100%" }} role="img" aria-label="程式流程圖">
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--fc-edge)" /></marker>
          <marker id="arrowHot" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#2563eb" /></marker>
        </defs>
        {edges}
        {flow.nodes.map((n) => { const p = pos.get(n.id)!; return <Shape key={n.id} n={n} x={p.x} y={p.y} active={activeIds.has(n.id)} />; })}
      </svg>
      <div className="mt-1 flex flex-wrap gap-3 text-xs muted">
        <span>⬭ 開始/結束</span><span>▱ 輸入/輸出</span><span>▭ 處理</span><span>◇ 條件判斷</span><span>⬡ 迴圈</span><span className="text-blue-600">▶ 藍色＝目前執行的步驟</span>
      </div>
    </div>
  );
}
