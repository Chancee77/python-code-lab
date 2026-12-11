import { useState } from "react";
import { Link } from "react-router-dom";
import { LESSONS } from "../lessons/catalog";
import { useStore } from "../hooks/useStore";
import { useLesson } from "../hooks/useLesson";
import { loadAllLessons } from "../lessons";
import { buildTeacherNotebook, downloadNotebook } from "../services/notebookExporter";
import { useExport } from "../hooks/useExport";
import CodeEditor from "../components/editor/CodeEditor";
import Flowchart from "../components/execution/Flowchart";
import type { LessonId } from "../types";
import { Eye, EyeOff, Download, ShieldAlert } from "lucide-react";

export default function TeacherPage() {
  const { ui, setUi, assignment } = useStore();
  const exportNb = useExport();
  const [id, setId] = useState<LessonId>("01");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const { content } = useLesson(id);
  const meta = LESSONS.find((l) => l.id === id)!;
  return (
    <div className="space-y-4">
      <div className="note-warn flex items-start gap-2"><ShieldAlert size={18} className="shrink-0" /><div>教師模式只是<strong>介面模式</strong>（投影放大、快速切換、顯示答案），沒有密碼或任何權限保護，學生也能開啟。請不要把它當成安全的答案保護機制。</div></div>
      <section className="card space-y-3">
        <h1 className="h2">教師投影設定</h1>
        <label className="flex items-center gap-2"><input type="checkbox" checked={ui.teacherMode} onChange={(e) => setUi({ teacherMode: e.target.checked })} />開啟教師模式標示</label>
        <label className="flex items-center gap-2 text-sm">投影放大<input type="range" min={1} max={1.8} step={0.05} value={ui.projectorScale} onChange={(e) => setUi({ projectorScale: Number(e.target.value) })} className="w-48 accent-blue-600" /> {Math.round(ui.projectorScale * 100)}%<button className="btn btn-sm" onClick={() => setUi({ projectorScale: 1 })}>還原</button></label>
        <label className="flex items-center gap-2 text-sm">程式字體大小<input type="range" min={12} max={28} value={ui.editorFontSize} onChange={(e) => setUi({ editorFontSize: Number(e.target.value) })} className="w-48 accent-blue-600" /> {ui.editorFontSize}px</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={ui.challengeMode} onChange={(e) => setUi({ challengeMode: e.target.checked })} />判題使用「挑戰模式」（先不顯示隱藏測資的內容；並非真正保密）</label>
      </section>
      <section className="card space-y-3">
        <h2 className="h2">教材下載</h2>
        <div className="flex flex-wrap gap-2">
          <button className="btn" disabled={busy} onClick={async () => { setBusy(true); const all = await loadAllLessons(); const nb = buildTeacherNotebook(LESSONS.map((m, i) => ({ meta: m, content: all[i] })), new Date()); downloadNotebook(nb, "教師詳解版_PythonCodeLab_16題.ipynb"); setBusy(false); }}><Download size={14} />下載教師詳解版 Notebook（16 題）</button>
          <button className="btn" onClick={() => exportNb(assignment.selected.length ? assignment.selected : LESSONS.map((l) => l.id), "blank", { includeRecord: false, includeOutputs: false })}><Download size={14} />下載空白作業 Notebook（作業中心所選題目）</button>
        </div>
        <p className="text-xs muted">教師詳解版的 metadata 標記為 teacher-solution，學生端的匯入功能會拒絕匯入此檔案。</p>
      </section>
      <section className="card space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="h2">快速切換題目</h2>
          <button className="btn btn-sm ml-auto" onClick={() => setShow(!show)}>{show ? <><EyeOff size={14} />隱藏答案</> : <><Eye size={14} />顯示答案</>}</button>
        </div>
        <div className="flex flex-wrap gap-1">{LESSONS.map((l) => <button key={l.id} className={"tab border border-slate-200 dark:border-slate-700 " + (l.id === id ? "tab-active" : "")} onClick={() => { setId(l.id); setShow(false); }}>{l.id} {l.title}</button>)}</div>
        <div className="flex flex-wrap gap-2"><Link className="btn btn-sm" to={`/lesson/${id}`}>開啟教學頁</Link><Link className="btn btn-sm" to={`/lesson/${id}/trace`}>執行視覺化</Link><Link className="btn btn-sm" to={`/lesson/${id}/manual`}>互動工具</Link><Link className="btn btn-sm" to={`/lesson/${id}/errors`}>常見錯誤</Link></div>
        <p className="text-lg">{meta.originalDescription}</p>
        {show && content && (
          <div className="grid gap-3 lg:grid-cols-2">
            <CodeEditor value={content.referenceCodes[0].code} readOnly height="360px" label="參考答案" />
            <Flowchart flow={content.flow} compact />
          </div>
        )}
      </section>
    </div>
  );
}
