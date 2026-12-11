import { useState } from "react";
import { useStepper, StepControls, CheckResult, parseInts } from "./shared";
import { FreqTable } from "./ProductFrequency";

export function Manual() {
  const cards = [55, 33, 44, 33, 22, 33];
  const [flipped, setFlipped] = useState(0);
  const [ans, setAns] = useState("");
  const [ok, setOk] = useState<boolean | null>(null);
  const counts: Record<number, number> = {};
  cards.slice(0, flipped).forEach((c) => (counts[c] = (counts[c] ?? 0) + 1));
  return (
    <div className="space-y-2">
      <p className="text-sm">小亮亮的明信片：一張一張翻開，並在右邊的表格記下次數（這就是字典的用途——不會忘記！）。</p>
      <div className="flex gap-1">{cards.map((c, i) => <button key={i} onClick={() => i === flipped && setFlipped(flipped + 1)} className={"flex h-16 w-12 items-center justify-center rounded-lg border-2 font-mono " + (i < flipped ? "border-blue-400 bg-white dark:bg-slate-800" : "border-amber-500 bg-amber-200 dark:bg-amber-800")}>{i < flipped ? c : "✉"}</button>)}</div>
      <div className="font-mono text-sm">{Object.entries(counts).map(([k, v]) => `${k}→${v}`).join("　") || "（尚未翻開）"}</div>
      <div className="flex items-center gap-2 text-sm">最熱門的歌（編號 次數）<input className="input w-32 font-mono" value={ans} onChange={(e) => { setAns(e.target.value); setOk(null); }} /><button className="btn btn-primary btn-sm" onClick={() => setOk(ans.trim().replace(/\s+/g, " ") === "33 3")}>檢查</button></div>
      <CheckResult ok={ok} okText="正確！33 號被點了 3 次。" badText="翻完所有明信片再數一次。" />
    </div>
  );
}

export function Tool() {
  const [txt, setTxt] = useState("6 55 33 44 33 22 33");
  const d = parseInts(txt); const songs = d.slice(1, 1 + (d[0] ?? 0));
  const s = useStepper(songs.length + 1, txt);
  const counts = new Map<number, number>();
  songs.slice(0, s.k).forEach((x) => counts.set(x, (counts.get(x) ?? 0) + 1));
  const entries = [...counts.entries()];
  const top = entries.length ? Math.max(...entries.map((e) => e[1])) : 0;
  const tied = entries.filter((e) => e[1] === top);
  const done = s.k === songs.length;
  const best = done && entries.length ? entries.reduce((b, c) => (c[1] > b[1] ? c : b))[0] : undefined;
  return (
    <div className="space-y-3">
      <label className="text-sm">輸入資料：<input className="input inline-block w-72 font-mono" value={txt} onChange={(e) => setTxt(e.target.value)} /></label>
      <StepControls s={s} />
      {s.k > 0 && (
        <div className="font-mono text-sm">song = {songs[s.k - 1]}：{counts.get(songs[s.k - 1]) === 1 ? `第一次出現，counts.get(${songs[s.k - 1]}, 0) 得到 0 → 設為 1` : `已經在字典中，次數 +1 → ${counts.get(songs[s.k - 1])}`}</div>
      )}
      <FreqTable counts={entries} hl={songs[s.k - 1]} best={best} />
      {done && (
        <div className="space-y-1">
          <div className="text-sm"><code className="code">max(counts, key=counts.get)</code>：在所有 Key 中，找 Value（次數）最大的那個 Key。</div>
          {tied.length > 1 && <div className="note-warn">注意：這組資料最高次數有 {tied.length} 首並列（{tied.map((t) => t[0]).join("、")}）。原題說明「不用考慮並列」，所以正式測資不會出現；max() 會回傳字典中最先加入的那個。</div>}
          <div className="note-ok font-mono">輸出：{best} {best !== undefined ? counts.get(best) : ""}</div>
        </div>
      )}
      <div className="math-box text-sm">統計觀念：<strong>次數（頻率）</strong>是每個值出現幾次；<strong>眾數</strong>是出現次數最多的值。這題要輸出眾數和它的次數。</div>
    </div>
  );
}
