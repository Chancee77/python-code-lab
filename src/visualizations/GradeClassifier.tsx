import { useState } from "react";
import { useStepper, StepControls, CheckResult, parseInts } from "./shared";

export function Manual() {
  const sc = [60, 85, 40, 60, 92, 59]; const M = 60;
  const [bin, setBin] = useState<Record<number, "p" | "f">>({});
  const done = Object.keys(bin).length === sc.length;
  const ok = done ? sc.every((s, i) => (bin[i] === "p") === (s >= M)) : null;
  return (
    <div className="space-y-2">
      <p className="text-sm">門檻 M = 60。點選每張考卷要放進「及格籃」或「不及格籃」。</p>
      <div className="flex flex-wrap gap-2">{sc.map((s, i) => (
        <div key={i} className="flex flex-col items-center gap-1 rounded border p-1 dark:border-slate-700">
          <span className="font-mono">{s}</span>
          <div className="flex gap-1"><button className={"btn btn-sm " + (bin[i] === "p" ? "btn-success" : "")} onClick={() => setBin({ ...bin, [i]: "p" })}>≥</button><button className={"btn btn-sm " + (bin[i] === "f" ? "btn-danger" : "")} onClick={() => setBin({ ...bin, [i]: "f" })}>&lt;</button></div>
        </div>))}
      </div>
      <CheckResult ok={ok} okText="正確！注意剛好 60 分要算「達到門檻」（>=）。" badText="檢查剛好等於 60 的考卷，和 59 分那張。" />
    </div>
  );
}

export function Tool() {
  const [txt, setTxt] = useState("6 60 85 40 60 92 59 60");
  const d = parseInts(txt); const N = d[0] ?? 0; const sc = d.slice(1, 1 + N); const M = d[d.length - 1];
  const s = useStepper(sc.length + 1, txt);
  const seen = sc.slice(0, s.k);
  const pass = seen.filter((x) => x >= M), fail = seen.filter((x) => x < M);
  return (
    <div className="space-y-3">
      <label className="text-sm">輸入資料：<input className="input inline-block w-72 font-mono" value={txt} onChange={(e) => setTxt(e.target.value)} /></label>
      <div className="text-sm">N = {N}，成績 = data[1:N+1] = [{sc.join(", ")}]，M = data[-1] = <b>{M}</b>（最後一個數字是門檻，不是成績）</div>
      <StepControls s={s} />
      <div className="relative h-16 rounded-lg border dark:border-slate-700">
        <div className="absolute inset-y-0 border-l-2 border-dashed border-violet-600" style={{ left: `${M}%` }}><span className="ml-1 text-xs text-violet-700">M={M}</span></div>
        {seen.map((x, i) => <div key={i} title={String(x)} className={"absolute top-6 h-6 w-6 -translate-x-1/2 rounded-full border-2 text-center text-[10px] leading-5 " + (x >= M ? "border-emerald-600 bg-emerald-100 dark:bg-emerald-900" : "border-red-500 bg-red-100 dark:bg-red-900")} style={{ left: `${x}%` }}>{x}</div>)}
        <div className="absolute bottom-0 left-1 text-[10px] muted">0</div><div className="absolute bottom-0 right-1 text-[10px] muted">100</div>
      </div>
      {s.k > 0 && <div className="font-mono text-sm">score = {sc[s.k - 1]}：{sc[s.k - 1]} &gt;= {M} → {sc[s.k - 1] >= M ? "True，passed += 1" : "False，failed += 1"}</div>}
      <div className="grid grid-cols-2 gap-2">
        <div className="note-ok">✓ 達到門檻 passed = <b>{pass.length}</b><div className="font-mono text-xs">{pass.join(", ")}</div></div>
        <div className="note-err">✗ 低於門檻 failed = <b>{fail.length}</b><div className="font-mono text-xs">{fail.join(", ")}</div></div>
      </div>
      {s.k === sc.length && <div className="note-info font-mono">輸出：{pass.length} {fail.length}（兩者相加 = N = {N} ✓）</div>}
    </div>
  );
}
