import { useMemo, useState } from "react";
import { CheckResult } from "./shared";

export interface Stu { id: number; s: number[] } // 國 英 數 物 化
const SUBJ = ["國", "英", "數", "物", "化"];
const SUBJ_COLOR = ["#60a5fa", "#34d399", "#8b5cf6", "#f59e0b", "#f472b6"];
export const total = (x: Stu) => x.s.reduce((a, b) => a + b, 0);
export function rank(list: Stu[], mode: "total" | "totalMath") {
  return [...list].sort((a, b) => (total(b) - total(a)) || (mode === "totalMath" ? b.s[2] - a.s[2] : 0));
}
export function parseStudents(t: string): Stu[] {
  const lines = t.trim().split("\n");
  return lines.slice(1).map((l) => l.trim().split(/\s+/).map(Number)).filter((r) => r.length >= 6).map((r) => ({ id: r[0], s: r.slice(1, 6) }));
}
const SAMPLE = "5\n1 91 73 87 71 67\n2 50 57 65 92 90\n3 92 87 76 49 48\n4 61 46 51 92 55\n5 99 59 52 63 95";

export function Manual() {
  const st = parseStudents(SAMPLE);
  const [ans, setAns] = useState<string[]>(st.map(() => ""));
  const [order, setOrder] = useState("");
  const [ok, setOk] = useState<boolean | null>(null);
  return (
    <div className="space-y-2">
      <p className="text-sm">先手算每位學生的總分，再寫出錄取順序（總分高者優先；同分比數學）。</p>
      <table className="text-sm"><thead><tr><th>編號</th>{SUBJ.map((x) => <th key={x}>{x}</th>)}<th>總分</th></tr></thead><tbody>
        {st.map((x, i) => <tr key={x.id}><td>{x.id}</td>{x.s.map((v, k) => <td key={k} className={k === 2 ? "font-bold text-violet-600" : ""}>{v}</td>)}<td><input className="input w-20" value={ans[i]} onChange={(e) => { const c = [...ans]; c[i] = e.target.value; setAns(c); setOk(null); }} /></td></tr>)}
      </tbody></table>
      <label className="text-sm">錄取順序（編號以空格分隔）<input className="input w-48 font-mono" value={order} onChange={(e) => { setOrder(e.target.value); setOk(null); }} /></label>
      <button className="btn btn-primary btn-sm" onClick={() => setOk(st.every((x, i) => ans[i].trim() === String(total(x))) && order.trim().split(/\s+/).join(" ") === rank(st, "totalMath").map((x) => x.id).join(" "))}>檢查</button>
      <CheckResult ok={ok} okText="正確！總分依序為 389、368、354、352、305。這組範例沒有同分；同分要比數學的情況，請在下方工具觀察編號 1、6、7。" badText="先確認每個總分，再由大到小排列。" />
    </div>
  );
}

export function Tool() {
  const [list, setList] = useState<Stu[]>(() => [...parseStudents(SAMPLE), { id: 6, s: [80, 80, 90, 70, 69] }, { id: 7, s: [85, 80, 70, 80, 74] }]);
  const [mode, setMode] = useState<"input" | "total" | "totalMath">("totalMath");
  const shown = mode === "input" ? list : rank(list, mode);
  const max = Math.max(...list.map(total), 1);
  const setScore = (id: number, k: number, v: number) => setList(list.map((x) => (x.id === id ? { ...x, s: x.s.map((y, j) => (j === k ? Math.max(0, Math.min(100, v)) : y)) } : x)));
  const totals = shown.map(total);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1">
        <button className={"tab " + (mode === "input" ? "tab-active" : "")} onClick={() => setMode("input")}>原始輸入順序</button>
        <button className={"tab " + (mode === "total" ? "tab-active" : "")} onClick={() => setMode("total")}>只比總分（錯誤）</button>
        <button className={"tab " + (mode === "totalMath" ? "tab-active" : "")} onClick={() => setMode("totalMath")}>先總分、再數學（正確）</button>
      </div>
      <div className="space-y-1">
        {shown.map((x, i) => {
          const tie = totals.filter((t) => t === total(x)).length > 1;
          return (
            <div key={x.id} className="flex items-center gap-2 text-sm">
              <span className="w-10 text-right font-semibold">{mode === "input" ? "" : `#${i + 1}`}</span>
              <span className="w-14 font-mono">編號 {x.id}</span>
              <div className="flex h-7 flex-1 overflow-hidden rounded bg-slate-100 dark:bg-slate-800">
                {x.s.map((v, k) => <div key={k} title={`${SUBJ[k]} ${v}`} className="flex items-center justify-center text-[10px] text-white transition-all" style={{ width: `${(v / (max * 1.05)) * 100}%`, background: SUBJ_COLOR[k] }}>{v}</div>)}
              </div>
              <span className={"w-16 font-mono " + (tie ? "rounded bg-amber-100 px-1 text-amber-800 dark:bg-amber-900 dark:text-amber-200" : "")}>{total(x)}{tie ? " 同分" : ""}</span>
              <span className="w-14 font-mono text-violet-600">數 {x.s[2]}</span>
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-3 text-xs">{SUBJ.map((s, k) => <span key={s} style={{ color: SUBJ_COLOR[k] }}>■ {s}</span>)}<span className="text-amber-600">橘底＝總分同分，需要比數學</span></div>
      {mode === "total" && <div className="note-warn">只比總分時，同分的學生會保持輸入順序（Python 排序是穩定的），不一定是數學高的在前面。</div>}
      <details className="rounded-lg border p-2 dark:border-slate-700"><summary className="cursor-pointer text-sm font-semibold">修改成績（觀察排名變化）</summary>
        <table className="mt-2 text-xs"><thead><tr><th>編號</th>{SUBJ.map((s) => <th key={s}>{s}</th>)}</tr></thead><tbody>
          {list.map((x) => <tr key={x.id}><td>{x.id}</td>{x.s.map((v, k) => <td key={k}><input type="number" className="input w-16" value={v} onChange={(e) => setScore(x.id, k, Number(e.target.value) || 0)} /></td>)}</tr>)}
        </tbody></table>
      </details>
      <TupleLab />
    </div>
  );
}

function TupleLab() {
  const [a, setA] = useState("354, 87"), [b, setB] = useState("354, 76");
  const pa = a.split(",").map((x) => Number(x.trim())), pb = b.split(",").map((x) => Number(x.trim()));
  const res = useMemo(() => {
    for (let i = 0; i < Math.min(pa.length, pb.length); i++) if (pa[i] !== pb[i]) return { i, gt: pa[i] > pb[i] };
    return { i: -1, gt: pa.length > pb.length };
  }, [a, b]); // eslint-disable-line
  return (
    <div className="math-box space-y-1 text-sm">
      <div className="font-semibold">tuple 比較實驗室：key=lambda s: (總分, 數學)</div>
      <div className="flex flex-wrap items-center gap-2 font-mono">(<input className="input w-28" value={a} onChange={(e) => setA(e.target.value)} />) vs (<input className="input w-28" value={b} onChange={(e) => setB(e.target.value)} />)</div>
      <div>{res.i === -1 ? "所有元素都相同" : `第 ${res.i + 1} 個元素不同：${pa[res.i]} ${res.gt ? ">" : "<"} ${pb[res.i]}，所以左邊的 tuple ${res.gt ? "較大" : "較小"}${res.i > 0 ? "（前面的元素相同，才比到這一個）" : ""}`}</div>
      <div className="text-xs">搭配 <code className="code">reverse=True</code>：tuple 較大的排前面 → 先比總分，總分相同再比數學。原題沒有說明總分和數學都相同時怎麼排，所以正式測資避開這種情況。</div>
    </div>
  );
}
