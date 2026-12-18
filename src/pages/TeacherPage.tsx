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
import { Eye, EyeOff, Download, ShieldAlert, Lock, Unlock } from "lucide-react";
import { checkTeacherPassword, isTeacherUnlocked, setTeacherUnlocked } from "../services/teacherAuth";
import { SOLUTIONS } from "../sortlab/solutions";

function TeacherLogin({ onOk }: { onOk: () => void }) {
  const [pwd, setPwd] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    if (await checkTeacherPassword(pwd)) { setTeacherUnlocked(true); onOk(); } else { setErr("密碼錯誤，請再試一次。"); setPwd(""); }
    setBusy(false);
  };
  return (
    <form onSubmit={submit} className="card mx-auto max-w-md space-y-3">
      <h1 className="h2 flex items-center gap-2"><Lock size={18} />教師模式</h1>
      <p className="text-sm">請輸入教師密碼。開啟後可以使用投影工具，並看到每一題的參考答案。</p>
      <input type="password" className="input w-full" autoComplete="off" inputMode="numeric" value={pwd} onChange={(e) => { setPwd(e.target.value); setErr(""); }} aria-label="教師密碼" autoFocus />
      {err && <div className="note-err text-sm" role="alert">{err}</div>}
      <button className="btn btn-primary" disabled={busy || !pwd}>開啟教師模式</button>
      <p className="text-xs muted">解鎖只在這個瀏覽器分頁有效，關閉分頁後需要重新輸入。這是純前端網站，密碼只能避免學生不小心打開；參考答案仍包含在網站程式碼中，懂技術的人可以繞過，不是真正的保密。</p>
    </form>
  );
}

function SortLabAnswers() {
  const [open, setOpen] = useState(false);
  return (
    <section className="card space-y-2">
      <div className="flex items-center gap-2"><h2 className="h2">排序實驗室：實作練習參考答案（{Object.keys(SOLUTIONS).length} 題）</h2><button className="btn btn-sm ml-auto" onClick={() => setOpen(!open)}>{open ? <><EyeOff size={14} />隱藏</> : <><Eye size={14} />顯示</>}</button></div>
      {open && <div className="grid gap-2 lg:grid-cols-2">{Object.entries(SOLUTIONS).map(([k, v]) => <div key={k}><div className="text-xs font-semibold">Stage {k.slice(1).split("-")[0]}・練習 {k}</div><pre className="pre text-xs">{v}</pre></div>)}</div>}
      <p className="text-xs muted">常見錯誤診療室的 22 題修正答案就是頁面上的「修正後的程式」。</p>
    </section>
  );
}

export default function TeacherPage() {
  const { ui, setUi, assignment } = useStore();
  const [unlocked, setUnlocked] = useState(isTeacherUnlocked());
  const exportNb = useExport();
  const [id, setId] = useState<LessonId>("01");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const { content } = useLesson(id);
  const meta = LESSONS.find((l) => l.id === id)!;
  const [ref, setRef] = useState(0);
  if (!unlocked) return <TeacherLogin onOk={() => { setUnlocked(true); setUi({ teacherMode: true }); }} />;
  return (
    <div className="space-y-4">
      <div className="note-warn flex items-start gap-2"><ShieldAlert size={18} className="shrink-0" /><div>教師模式需要密碼才能開啟，但這是純前端網站：密碼只能避免學生不小心打開，參考答案仍包含在公開的網站程式碼中，<strong>不是真正的保密</strong>。正式考試請另外準備題目。</div></div>
      <section className="card space-y-3">
        <div className="flex flex-wrap items-center gap-2"><h1 className="h2">教師投影設定</h1><button className="btn btn-sm ml-auto" onClick={() => { setTeacherUnlocked(false); setUi({ teacherMode: false }); setUnlocked(false); }}><Unlock size={14} />登出教師模式</button></div>
        <label className="flex items-center gap-2"><input type="checkbox" checked={ui.teacherMode} onChange={(e) => setUi({ teacherMode: e.target.checked })} />教師模式（開啟時：顯示教師工具列、討論問題、每題的完整參考答案）</label>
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
        <div className="flex flex-wrap gap-1">{LESSONS.map((l) => <button key={l.id} className={"tab border border-slate-200 dark:border-slate-700 " + (l.id === id ? "tab-active" : "")} onClick={() => { setId(l.id); setRef(0); }}>{l.id} {l.title}</button>)}</div>
        <div className="flex flex-wrap gap-2"><Link className="btn btn-sm" to={`/lesson/${id}`}>開啟教學頁</Link><Link className="btn btn-sm" to={`/lesson/${id}/trace`}>執行視覺化</Link><Link className="btn btn-sm" to={`/lesson/${id}/manual`}>互動工具</Link><Link className="btn btn-sm" to={`/lesson/${id}/errors`}>常見錯誤</Link></div>
        <p className="text-lg">{meta.originalDescription}</p>
        {show && content && (
          <div className="space-y-2">
            {content.referenceCodes.length > 1 && <div className="flex flex-wrap gap-1">{content.referenceCodes.map((r, i) => <button key={i} className={"tab border border-slate-200 dark:border-slate-700 " + (i === ref ? "tab-active" : "")} onClick={() => setRef(i)}>{r.label}</button>)}</div>}
            <div className="grid gap-3 lg:grid-cols-2">
              <CodeEditor key={id + ref} value={content.referenceCodes[Math.min(ref, content.referenceCodes.length - 1)].code} readOnly height="360px" label={`參考答案：${content.referenceCodes[Math.min(ref, content.referenceCodes.length - 1)].label}`} />
              <Flowchart flow={content.flow} compact />
            </div>
          </div>
        )}
      </section>
      <SortLabAnswers />
    </div>
  );
}
