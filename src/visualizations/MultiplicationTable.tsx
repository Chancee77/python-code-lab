import { useMemo, useState } from "react";
import { Slider } from "../components/common/ui";
import { useStepper, StepControls, CheckResult } from "./shared";
import { visibleWhitespace } from "../services/judgeCompare";

export function fmtD(v: number, spec: string) {
  const m = spec.match(/^([<>^]?)(\d*)d$/);
  if (!m) return String(v);
  const [, align, w] = m; const width = Number(w || 0); const s = String(v);
  if (s.length >= width) return s;
  const pad = width - s.length;
  if (align === "<") return s + " ".repeat(pad);
  if (align === "^") return " ".repeat(Math.floor(pad / 2)) + s + " ".repeat(Math.ceil(pad / 2));
  return " ".repeat(pad) + s;
}
export function table(R: number, C: number) {
  return Array.from({ length: R }, (_, a) => Array.from({ length: C }, (_, b) => `${b + 1}x${a + 1}=${fmtD((a + 1) * (b + 1), "3d")}`).join(" ")).join("\n");
}

export function Manual() {
  const [t, setT] = useState("");
  const [ok, setOk] = useState<boolean | null>(null);
  const target = table(3, 5).split("\n")[1];
  return (
    <div className="space-y-2">
      <p className="text-sm">R=3、C=5 時，請打出<strong>第 2 列</strong>的完整輸出（注意：乘積靠右佔三格，所以 1 位數前面要補 2 個空格；欄之間 1 個空格；行尾不要有空格）。</p>
      <input className="input font-mono" value={t} onChange={(e) => { setT(e.target.value); setOk(null); }} placeholder="1x2=  2 ..." />
      <div className="text-xs">你輸入的（顯示空格）：<code className="code">{visibleWhitespace(t) || " "}</code></div>
      <button className="btn btn-primary btn-sm" onClick={() => setOk(t === target)}>檢查</button>
      <CheckResult ok={ok} okText="正確！" badText={`還不對。正確答案（· 為空格）：${visibleWhitespace(target)}`} />
    </div>
  );
}

export function Tool() {
  const [R, setR] = useState(3); const [C, setC] = useState(5);
  const [vis, setVis] = useState(true);
  const s = useStepper(R * C, `${R}-${C}`);
  const i = Math.floor(s.k / C) + 1, j = (s.k % C) + 1;
  const row = Array.from({ length: j }, (_, b) => `${b + 1}x${i}=${fmtD((b + 1) * i, "3d")}`);
  const outSoFar = useMemo(() => table(i - 1, C) + (i > 1 ? "\n" : "") + (j === C ? row.join(" ") : ""), [i, j, C, row]);
  const show = (x: string) => (vis ? visibleWhitespace(x).replace(/⏎/g, "") : x);
  return (
    <div className="space-y-3">
      <div className="grid gap-2 md:grid-cols-2"><Slider label="R（列數）" value={R} min={1} max={9} onChange={setR} /><Slider label="C（欄數）" value={C} min={1} max={9} onChange={setC} /></div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={vis} onChange={(e) => setVis(e.target.checked)} />顯示不可見空格（· 代表空格）</label>
      <StepControls s={s} />
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="overflow-x-auto">
          <table className="font-mono text-xs">
            <tbody>
              {Array.from({ length: R }).map((_, a) => (
                <tr key={a}>{Array.from({ length: C }).map((_, b) => {
                  const idx = a * C + b; const cur = idx === s.k; const done = idx <= s.k;
                  return <td key={b} className={"border px-1 py-1 dark:border-slate-700 " + (cur ? "bg-blue-600 text-white" : done ? "bg-blue-50 dark:bg-blue-950" : "text-slate-300 dark:text-slate-700")}>{`${b + 1}x${a + 1}=${fmtD((a + 1) * (b + 1), "3d")}`.replace(/ /g, vis ? "·" : " ")}</td>;
                })}</tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="space-y-2 text-sm">
          <div className="grid grid-cols-3 gap-2"><div className="rounded border p-1 dark:border-slate-700">列 i = <b>{i}</b></div><div className="rounded border p-1 dark:border-slate-700">欄 j = <b>{j}</b></div><div className="rounded border p-1 dark:border-slate-700">j*i = <b>{i * j}</b></div></div>
          <div className="font-mono">f"{"{j}x{i}={j*i:3d}"}" → <code className="code">{show(`${j}x${i}=${fmtD(i * j, "3d")}`)}</code></div>
          <div className="font-mono">row = [{row.map((x) => `'${show(x)}'`).join(", ")}]</div>
          {j === C && <div className="note-info font-mono">" ".join(row) → {show(row.join(" "))}（只在中間插入空格，行尾沒有空格）</div>}
          <pre className="pre max-h-48">{show(outSoFar) || " "}</pre>
        </div>
      </div>
      <FormatLab />
    </div>
  );
}

function FormatLab() {
  const [v, setV] = useState(7);
  const specs = ["d", "2d", "3d", "5d", "<5d", ">5d", "^5d"];
  return (
    <div className="math-box">
      <div className="mb-2 font-semibold">f-string 格式化實驗室</div>
      <label className="text-sm">數字：<input type="number" className="input inline-block w-28" value={v} onChange={(e) => setV(Number(e.target.value) || 0)} /></label>
      <div className="mt-2 space-y-1">
        {specs.map((sp) => {
          const s = fmtD(v, sp);
          return (
            <div key={sp} className="flex items-center gap-2">
              <code className="code w-28">{`f"{x:${sp}}"`}</code>
              <div className="flex">{[...s].map((ch, i) => <div key={i} className={"flex h-7 w-7 items-center justify-center border font-mono text-sm dark:border-slate-600 " + (ch === " " ? "bg-amber-100 text-amber-500 dark:bg-amber-950" : "bg-white dark:bg-slate-800")}>{ch === " " ? "·" : ch}</div>)}</div>
              <span className="text-xs muted">{sp === "d" ? "不指定寬度" : sp.startsWith("<") ? "靠左" : sp.startsWith("^") ? "置中" : "靠右（數字預設）"}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
