import { useState } from "react";
import type { JudgeReport } from "../../types";
import { VERDICT_ZH } from "../../services/judgeService";
import { visibleWhitespace } from "../../services/judgeCompare";
import { CheckCircle2, XCircle, AlertTriangle, EyeOff } from "lucide-react";

export default function JudgeResults({ report, stale }: { report: JudgeReport; stale?: boolean }) {
  const [open, setOpen] = useState<number | null>(() => report.results.find((r) => r.verdict !== "Accepted")?.index ?? null);
  const [ws, setWs] = useState(true);
  const ok = report.allPassed;
  return (
    <div className="space-y-2">
      <div className={ok ? "note-ok" : "note-err"}>
        <div className="flex flex-wrap items-center gap-2 text-base font-bold">
          {ok ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
          {report.overall}（{VERDICT_ZH[report.overall]}）・通過 {report.passed} / {report.total} 組
          {report.total - report.passed > 0 && <span className="text-sm font-normal">未通過 {report.total - report.passed} 組</span>}
        </div>
        {stale && <div className="mt-1 text-sm">⚠️ 判題之後程式已修改，這是舊程式的結果，請重新提交。</div>}
        <div className="mt-1 text-xs">測資通過率是練習回饋，不等於教師正式評定的成績。</div>
      </div>
      {report.violations.length > 0 && (
        <div className="note-warn">
          <div className="flex items-center gap-1 font-semibold"><AlertTriangle size={14} />違反題目限制：不可直接計算完整次方</div>
          {report.violations.map((v, i) => <div key={i} className="text-sm">第 {v.line} 行：{v.message}</div>)}
          <div className="mt-1 text-xs">（這是用 AST 靜態分析找出常見寫法，無法辨識所有規避方式；最終仍以教師判斷為準。）</div>
        </div>
      )}
      <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={ws} onChange={(e) => setWs(e.target.checked)} />顯示不可見字元（· 代表空格、⏎ 代表換行）</label>
      <div className="flex flex-wrap gap-1">
        {report.results.map((r) => (
          <button key={r.index} onClick={() => setOpen(open === r.index ? null : r.index)}
            className={"chip border " + (r.verdict === "Accepted" ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200" : "border-red-300 bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-200") + (open === r.index ? " ring-2 ring-blue-400" : "")}>
            #{r.index + 1} {r.verdict === "Accepted" ? "✓" : "✗"} {VERDICT_ZH[r.verdict]}
          </button>
        ))}
      </div>
      {open !== null && (() => {
        const r = report.results[open];
        const hide = report.challenge && r.hidden;
        return (
          <div className="rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700">
            <div className="mb-2 font-semibold">測資 #{r.index + 1}：{hide ? "隱藏測資" : r.name}（{r.verdict}，{r.timeMs} ms）</div>
            {hide ? (
              <div className="flex items-center gap-1 muted"><EyeOff size={14} />挑戰模式：這組測資內容先隱藏。（注意：純前端網站的測資仍可透過開發者工具看到，並非真正保密。）</div>
            ) : (
              <div className="grid gap-2 md:grid-cols-3">
                <div><div className="text-xs font-bold muted">輸入</div><pre className="pre max-h-48 text-xs">{ws ? visibleWhitespace(r.input) : r.input}</pre></div>
                <div><div className="text-xs font-bold text-emerald-600">預期輸出</div><pre className="pre max-h-48 text-xs">{ws ? visibleWhitespace(r.expected) : r.expected}</pre></div>
                <div><div className="text-xs font-bold text-red-600">你的輸出</div><pre className="pre max-h-48 text-xs">{(ws ? visibleWhitespace(r.actual) : r.actual) || "（沒有輸出）"}</pre></div>
              </div>
            )}
            {!hide && r.diff && <div className="mt-2 note-warn">第一個不同處：第 {r.diff.line} 行、第 {r.diff.col} 個字元<br />預期：<code className="code">{visibleWhitespace(r.diff.expectedLine)}</code><br />實際：<code className="code">{visibleWhitespace(r.diff.actualLine)}</code></div>}
            {r.stderr && r.verdict !== "Accepted" && r.verdict !== "Wrong Answer" && <pre className="mt-2 whitespace-pre-wrap rounded bg-red-50 p-2 font-mono text-xs text-red-800 dark:bg-red-950 dark:text-red-200">{r.stderr}</pre>}
            {r.reasons.length > 0 && <div className="mt-2 space-y-1">{r.reasons.map((x, i) => <div key={i}>💡 可能原因：{x}</div>)}<div className="text-xs muted">（規則式診斷只能提供可能原因，不代表完全理解你的程式意圖。）</div></div>}
          </div>
        );
      })()}
    </div>
  );
}
