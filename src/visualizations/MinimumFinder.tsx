import { useState } from "react";
import { useStepper, StepControls, Bars, CheckResult, parseInts, COLORS } from "./shared";

export function Manual() {
  const t = [12, -2, 8, -2, 5, 0];
  const [sel, setSel] = useState<number | null>(null);
  const ok = sel === null ? null : sel === 1;
  return (
    <div className="space-y-2">
      <p className="text-sm">一週的溫度如下，請點出「最低溫第一次出現」的那一天。</p>
      <div className="flex gap-1">{t.map((v, i) => <button key={i} onClick={() => setSel(i)} className={"flex h-14 w-14 flex-col items-center justify-center rounded border-2 font-mono " + (sel === i ? "border-blue-600 bg-blue-100 dark:bg-blue-900" : "border-slate-300 dark:border-slate-600")}>{v}°<span className="text-[10px] muted">第{i + 1}天</span></button>)}</div>
      <CheckResult ok={ok} okText="正確！第 2 天（索引 1）是 -2；第 4 天也是 -2，但題目要第一次出現的。" badText="最低溫是多少？出現了兩次，要選哪一次？" />
    </div>
  );
}

export function Tool() {
  const [txt, setTxt] = useState("6 12 -2 8 -2 5 0");
  const [strict, setStrict] = useState(true);
  const d = parseInts(txt); const N = d[0] ?? 0; const nums = d.slice(1, 1 + N);
  const s = useStepper(Math.max(1, nums.length), `${txt}-${strict}`);
  let low = nums[0], pos = 0, prevLow = nums[0];
  for (let i = 1; i <= s.k && i < nums.length; i++) { prevLow = low; if (strict ? nums[i] < low : nums[i] <= low) { low = nums[i]; pos = i; } }
  const cur = s.k;
  const colors = nums.map((_, i) => (i === pos ? COLORS.ok : i === cur ? COLORS.cur : i < cur ? COLORS.idle : "#cbd5e1"));
  return (
    <div className="space-y-3">
      <label className="text-sm">輸入資料：<input className="input inline-block w-64 font-mono" value={txt} onChange={(e) => setTxt(e.target.value)} /></label>
      <div className="flex gap-1"><button className={"tab " + (strict ? "tab-active" : "")} onClick={() => setStrict(true)}>正確：nums[i] &lt; lowest</button><button className={"tab " + (!strict ? "tab-active" : "")} onClick={() => setStrict(false)}>錯誤示範：nums[i] &lt;= lowest</button></div>
      <StepControls s={s} />
      <Bars values={nums} colors={colors} labels={nums.map((_, i) => `i=${i}`)} />
      <div className="flex flex-wrap gap-2 text-xs"><span style={{ color: COLORS.cur }}>■ 藍：正在比較</span><span style={{ color: COLORS.ok }}>■ 綠：目前最低溫</span><span style={{ color: COLORS.idle }}>■ 灰：已比較過</span></div>
      {cur > 0 && cur < nums.length && <div className="font-mono text-sm">比較 nums[{cur}] = {nums[cur]} {strict ? "<" : "<="} lowest({prevLow})？ → {pos === cur ? "True，更新 lowest 與 pos" : "False，不更新"}</div>}
      <div className="grid grid-cols-2 gap-2 text-sm"><div className="rounded border p-2 dark:border-slate-700">lowest = <b>{low}</b></div><div className="rounded border p-2 dark:border-slate-700">pos（索引）= <b>{pos}</b> → 輸出位置 pos+1 = <b>{pos + 1}</b></div></div>
      {s.k === nums.length - 1 && <div className={strict ? "note-ok" : "note-err"}>輸出：<span className="font-mono">{pos + 1} {low}</span>{!strict && " ← 使用 <= 會記錄到最後一次出現的位置，不符合題目。"}</div>}
    </div>
  );
}
