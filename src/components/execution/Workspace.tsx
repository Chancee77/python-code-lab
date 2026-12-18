import { useEffect, useMemo, useState } from "react";
import { Play, Square, Send, Eraser, RotateCcw, Save, Lightbulb, ListPlus, Download, Loader2, Copy, History } from "lucide-react";
import type { JudgeReport, LessonContent, LessonMeta, RunResult } from "../../types";
import CodeEditor from "../editor/CodeEditor";
import { useStore } from "../../hooks/useStore";
import { runner } from "../../services/pythonRunner";
import { judge } from "../../services/judgeService";
import { diagnose } from "../../utils/diagnose";
import { PyStatusPanel, Modal } from "../common/ui";
import JudgeResults from "./JudgeResults";
import Hints from "./Hints";
import { useExport } from "../../hooks/useExport";
import { fmtTime } from "../../utils/progress";

export type WsMode = "follow" | "guided" | "independent";

const STATUS_ZH: Record<string, string> = { ok: "執行成功", runtime_error: "執行錯誤", syntax_error: "語法錯誤", timeout: "執行超時（已強制停止）", output_limit: "輸出過多（已停止）", stopped: "已停止", load_error: "Python 環境載入失敗" };

export default function Workspace({ meta, content, mode }: { meta: LessonMeta; content: LessonContent; mode: WsMode }) {
  const { progress, update, flush, assignment, setAssignment, ui } = useStore();
  const p = progress[meta.id];
  const exportNb = useExport();
  const ref = content.referenceCodes[0].code;
  const field = mode === "follow" ? "followCode" : mode === "guided" ? "guidedCode" : "answerCode";
  const fallback = mode === "follow" ? ref : mode === "guided" ? content.starterCode : "";
  const code = p[field] || (mode === "independent" ? "" : fallback);
  const [input, setInput] = useState(p.customInput || meta.examples[0].input);
  const [out, setOut] = useState<RunResult | null>(mode === "independent" && p.lastRun && p.lastRun.code === p.answerCode ? p.lastRun : null);
  const [running, setRunning] = useState(false);
  const [judging, setJudging] = useState<string | null>(null);
  const [localJudge, setLocalJudge] = useState<JudgeReport | null>(null);
  const [showHints, setShowHints] = useState(false);
  const [msg, setMsg] = useState("");
  const [drafts, setDrafts] = useState(false);

  useEffect(() => { setOut(mode === "independent" && p.lastRun && p.lastRun.code === p.answerCode ? p.lastRun : null); setLocalJudge(null); /* eslint-disable-next-line */ }, [mode, meta.id]);

  const setCode = (v: string) => update(meta.id, mode === "independent" ? { answerCode: v, codeUpdatedAt: Date.now() } : { [field]: v } as any);
  const flash = (s: string) => { setMsg(s); setTimeout(() => setMsg(""), 2500); };

  const run = async () => {
    setRunning(true); setOut(null);
    const r = await runner.run(code, input, { timeoutMs: 5000 });
    setOut(r); setRunning(false);
    if (mode === "independent") update(meta.id, { lastRun: { ...r, code, input, at: Date.now() }, customInput: input });
    else update(meta.id, { customInput: input });
  };

  const submit = async () => {
    setJudging("0");
    try {
      const rep = await judge(meta, content.testCases, code, { challenge: ui.challengeMode, onProgress: (d, t) => setJudging(`${d}/${t}`) });
      if (mode === "independent") update(meta.id, { judge: rep });
      else setLocalJudge(rep);
    } catch (e: any) {
      flash("判題失敗：" + (e?.message ?? e));
    }
    setJudging(null);
  };

  const reset = () => {
    const what = mode === "independent" ? "清空正式作業區的程式" : mode === "guided" ? "還原成引導骨架" : "還原成教師參考程式";
    if (!confirm(`確定要${what}嗎？（這只會重設本題這個區域的程式，不會清除其他資料）`)) return;
    update(meta.id, mode === "independent" ? { answerCode: "", codeUpdatedAt: Date.now() } : { [field]: fallback } as any);
    setOut(null);
  };

  const saveDraft = async () => {
    update(meta.id, (q) => ({ drafts: [{ code, at: Date.now(), source: mode === "independent" ? "手動儲存" : mode === "guided" ? "引導練習" : "跟著老師學" }, ...q.drafts].slice(0, 10) }));
    await flush();
    flash("已儲存草稿（並已寫入瀏覽器）");
  };

  const copyToAnswer = () => {
    if (p.answerCode.trim() && !confirm("正式作業區已經有程式，確定要用目前的引導練習程式覆蓋嗎？（原本的程式會先存成草稿）")) return;
    update(meta.id, (q) => ({
      drafts: q.answerCode.trim() ? [{ code: q.answerCode, at: Date.now(), source: "覆蓋前自動備份" }, ...q.drafts].slice(0, 10) : q.drafts,
      answerCode: code, codeUpdatedAt: Date.now(),
    }));
    flash("已複製到正式作業區（獨立實作）");
  };

  const addToAssignment = () => {
    if (assignment.selected.includes(meta.id)) { flash("本題已在作業清單中"); return; }
    setAssignment({ ...assignment, selected: [...assignment.selected, meta.id].sort() as any });
    flash("已加入本次作業");
  };

  const report = mode === "independent" ? p.judge : localJudge;
  const errLine = out && (out.status === "runtime_error" || out.status === "syntax_error") ? out.errorLine : null;
  const reasons = useMemo(() => out && out.status !== "ok" ? diagnose({ errorType: out.errorType, errorMessage: out.errorMessage, code }) : [], [out, code]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1">
        <button className="btn btn-primary" onClick={run} disabled={running || !!judging}>{running ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}執行程式</button>
        <button className="btn btn-danger" onClick={() => runner.stop()} disabled={!running && !judging}><Square size={14} />停止執行</button>
        <button className="btn btn-success" onClick={submit} disabled={running || !!judging || !code.trim()}>{judging ? <><Loader2 size={14} className="animate-spin" />判題中 {judging}</> : <><Send size={14} />提交判題</>}</button>
        <button className="btn" onClick={() => setOut(null)}><Eraser size={14} />清除輸出</button>
        <button className="btn" onClick={reset}><RotateCcw size={14} />重設程式碼</button>
        <button className="btn" onClick={saveDraft}><Save size={14} />儲存草稿</button>
        <button className="btn" onClick={() => setDrafts(true)}><History size={14} />草稿（{p.drafts.length}）</button>
        <button className="btn" data-hint-ui onClick={() => setShowHints(!showHints)}><Lightbulb size={14} />取得提示</button>
        {mode === "guided" && <button className="btn" onClick={copyToAnswer}><Copy size={14} />複製到正式作業區</button>}
        <button className="btn" onClick={addToAssignment}><ListPlus size={14} />加入作業</button>
        <button className="btn" onClick={() => exportNb([meta.id], "single").then((n) => flash("已下載：" + n))}><Download size={14} />下載單題 Notebook</button>
        {msg && <span className="chip bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200">{msg}</span>}
      </div>
      {mode === "follow" && <div className="note-info">「跟著老師學」：這裡是教師參考程式的練習副本，可以修改、執行觀察。<strong>這裡的程式不會被放進作業 Notebook。</strong></div>}
      {mode === "guided" && <div className="note-info">「引導式練習」：把 ____ 換成正確的程式。這是練習區，與正式作業區分開；完成後可以按「複製到正式作業區」。</div>}
      {mode === "independent" && <div className="note-ok">「獨立實作」：這是<strong>正式作業區</strong>，只有這裡的程式會匯出到作業 Notebook。程式會自動儲存在你的瀏覽器中。</div>}
      {showHints && <div className="card" data-hint-ui><Hints allowAnswer={ui.teacherMode} hints={content.hints} answer={ref} shown={Math.max(1, p.hintsShown)} onShow={(n) => update(meta.id, { hintsShown: n, viewedAnswer: p.viewedAnswer || n >= 5 })} /></div>}
      <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_380px]">
        <CodeEditor value={code} onChange={setCode} errorLine={errLine} height="420px" label={mode === "independent" ? "正式作業區（獨立實作）" : mode === "guided" ? "引導練習區" : "跟著老師學（練習副本）"} />
        <div className="space-y-2">
          <label className="text-sm font-medium">輸入資料（可自訂；每一行對應一次 input()）</label>
          <textarea className="input h-32 font-mono" value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} />
          <div className="flex flex-wrap gap-1">
            {meta.examples.map((e, i) => <button key={i} className="btn btn-sm" onClick={() => setInput(e.input)}>載入範例{meta.examples.length > 1 ? i + 1 : ""}</button>)}
          </div>
          <PyStatusPanel />
          <div>
            <div className="mb-1 flex items-center gap-2 text-sm font-medium">輸出 {out && <span className={"chip " + (out.status === "ok" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200" : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200")}>{STATUS_ZH[out.status]}・{out.timeMs} ms</span>}</div>
            <pre className="pre min-h-24 max-h-72 overflow-auto">{out ? (out.stdout || (out.status === "ok" ? "（程式執行完畢，沒有輸出）" : "")) : running ? "執行中…" : "按「執行程式」查看結果"}</pre>
            {out && out.status !== "ok" && (
              <div className="note-err mt-2">
                {out.errorLine ? <div className="font-semibold">錯誤位置：第 {out.errorLine} 行（{out.errorType}）</div> : null}
                <pre className="whitespace-pre-wrap font-mono text-xs">{out.traceback || out.errorMessage}</pre>
                {reasons.map((r, i) => <p key={i} className="mt-1">💡 {r}</p>)}
              </div>
            )}
          </div>
        </div>
      </div>
      {report && <JudgeResults report={report} stale={report.code !== code} />}
      {mode === "independent" && (
        <div>
          <label className="text-sm font-medium">學習反思（選填，會一起匯出到 Notebook）</label>
          <textarea className="input h-20" value={p.reflection} onChange={(e) => update(meta.id, { reflection: e.target.value })} placeholder="例如：我一開始忘了把 N 去掉，後來用 data[1:] 解決。" />
        </div>
      )}
      <Modal open={drafts} onClose={() => setDrafts(false)} title="草稿紀錄（最多 10 份）">
        {p.drafts.length === 0 && <p className="muted">還沒有草稿。按「儲存草稿」可以保留目前的程式版本。</p>}
        <div className="space-y-2">
          {p.drafts.map((d, i) => (
            <div key={i} className="rounded-lg border p-2 dark:border-slate-700">
              <div className="mb-1 flex items-center gap-2 text-xs muted">{fmtTime(d.at)}・{d.source}
                <button className="btn btn-sm ml-auto" onClick={() => { if (confirm("用這份草稿取代目前編輯區的程式？")) { setCode(d.code); setDrafts(false); } }}>載入到目前編輯區</button>
              </div>
              <pre className="pre max-h-32 text-xs">{d.code || "（空白）"}</pre>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
}
