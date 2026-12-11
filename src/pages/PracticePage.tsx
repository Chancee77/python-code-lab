import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { isLessonId, lessonById } from "../lessons/catalog";
import { useLesson } from "../hooks/useLesson";
import Workspace, { type WsMode } from "../components/execution/Workspace";
import { BookOpen } from "lucide-react";

export default function PracticePage() {
  const { id = "" } = useParams();
  const meta = lessonById(id);
  const { content, error } = useLesson(meta ? meta.id : null);
  const [mode, setMode] = useState<WsMode>("independent");
  if (!isLessonId(id) || !meta) return <Navigate to="/lessons" replace />;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="text-xl font-bold">第 {meta.id} 題 {meta.title}・實作</h1>
        <Link to={`/lesson/${meta.id}`} className="btn btn-sm"><BookOpen size={14} />回教學</Link>
      </div>
      <details className="card !p-3"><summary className="cursor-pointer font-medium">題目說明</summary>
        <p className="mt-2">{meta.originalDescription}</p>
        <p className="text-sm"><b>輸入：</b>{meta.inputSpecification}　<b>輸出：</b>{meta.outputSpecification}</p>
        {meta.examples.map((e, i) => <div key={i} className="mt-2 grid grid-cols-2 gap-2"><pre className="pre">{e.input}</pre><pre className="pre">{e.output}</pre></div>)}
      </details>
      <div className="flex flex-wrap gap-1" role="tablist">
        {([["follow", "① 跟著老師學"], ["guided", "② 引導式練習"], ["independent", "③ 獨立實作（正式作業）"]] as const).map(([m, l]) => <button key={m} role="tab" aria-selected={mode === m} className={"tab border border-slate-200 dark:border-slate-700 " + (mode === m ? "tab-active" : "")} onClick={() => setMode(m)}>{l}</button>)}
      </div>
      {error && <div className="note-err">{error}</div>}
      {content ? <Workspace key={mode} meta={meta} content={content} mode={mode} /> : <div className="muted">載入中…</div>}
    </div>
  );
}
