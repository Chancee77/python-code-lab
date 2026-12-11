import { Suspense, useEffect } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, CheckCircle2, Circle, Code2, BookOpen } from "lucide-react";
import { isLessonId, lessonById, LESSONS } from "../lessons/catalog";
import { useLesson } from "../hooks/useLesson";
import { useStore } from "../hooks/useStore";
import { READ_STEPS } from "../utils/progress";
import Rich from "../components/common/Rich";
import { Section } from "../components/common/ui";
import InputPipeline from "../components/execution/InputPipeline";
import Flowchart from "../components/execution/Flowchart";
import LineExplainer from "../components/execution/LineExplainer";
import TraceViewer from "../components/execution/TraceViewer";
import ErrorsPanel from "../components/execution/ErrorsPanel";
import Quiz from "../components/quiz/Quiz";
import Workspace from "../components/execution/Workspace";
import CodeEditor from "../components/editor/CodeEditor";
import { VIS } from "../visualizations";
import { pushActivity } from "../services/storageService";
import type { LessonContent, LessonMeta } from "../types";

export const STEP_LABELS: Record<(typeof READ_STEPS)[number], string> = {
  problem: "1 題目拆解", scenario: "2 生活情境", input: "3 輸入資料視覺化", concepts: "4 先備觀念", manual: "5 手動解題",
  algorithm: "6 演算法與流程圖", lines: "7 逐行講解", trace: "8 執行視覺化", errors: "9 常見錯誤", quiz: "10 觀念測驗",
  guided: "11 引導式練習", practice: "12 獨立實作",
};

function ProblemStep({ meta, c }: { meta: LessonMeta; c: LessonContent }) {
  return (
    <div className="space-y-3">
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="space-y-2">
          <h3 className="h3">原始題目（{meta.sourceId}）</h3>
          <p className="rounded-lg bg-slate-50 p-3 leading-relaxed dark:bg-slate-800/60">{meta.originalDescription}</p>
          <div className="text-sm"><b>輸入說明：</b>{meta.inputSpecification}</div>
          <div className="text-sm"><b>輸出說明：</b>{meta.outputSpecification}</div>
          <ul className="list-disc pl-5 text-sm">{meta.constraints.map((x) => <li key={x}>{x}</li>)}</ul>
          {meta.examples.map((e, i) => (
            <div key={i} className="grid grid-cols-2 gap-2">
              <div><div className="text-xs font-bold muted">範例輸入 {meta.examples.length > 1 ? i + 1 : ""}</div><pre className="pre">{e.input}</pre></div>
              <div><div className="text-xs font-bold muted">範例輸出</div><pre className="pre">{e.output}</pre></div>
            </div>
          ))}
          <p className="text-xs muted">來源：{meta.source}</p>
        </div>
        <div className="space-y-2">
          <h3 className="h3">白話拆解</h3>
          <div className="rounded-lg border p-2 dark:border-slate-700"><div className="text-xs font-bold text-blue-600">已知條件</div><ul className="list-disc pl-5 text-sm">{c.plain.known.map((x) => <li key={x}><Rich text={x} className="inline" /></li>)}</ul></div>
          <div className="rounded-lg border p-2 dark:border-slate-700"><div className="text-xs font-bold text-blue-600">輸入是什麼</div><Rich text={c.plain.input} /></div>
          <div className="rounded-lg border p-2 dark:border-slate-700"><div className="text-xs font-bold text-emerald-600">要輸出什麼</div><Rich text={c.plain.output} /></div>
          <div className="rounded-lg border p-2 dark:border-slate-700"><div className="text-xs font-bold text-violet-600">處理規則</div><ul className="list-disc pl-5 text-sm">{c.plain.rules.map((x) => <li key={x}><Rich text={x} className="inline" /></li>)}</ul></div>
          <div className="note-warn"><div className="text-xs font-bold">⚠️ 容易忽略的地方</div><ul className="list-disc pl-5 text-sm">{c.plain.easyToMiss.map((x) => <li key={x}><Rich text={x} className="inline" /></li>)}</ul></div>
        </div>
      </div>
    </div>
  );
}

export default function LessonPage() {
  const { id = "", step } = useParams();
  const nav = useNavigate();
  const { progress, update, ui } = useStore();
  const meta = lessonById(id);
  const { content: c, error } = useLesson(meta ? meta.id : null);
  const cur = (READ_STEPS as readonly string[]).includes(step ?? "") ? (step as (typeof READ_STEPS)[number]) : "problem";
  const idx = READ_STEPS.indexOf(cur);

  useEffect(() => {
    if (!meta) return;
    update(meta.id, (p) => (p.sectionsRead.includes(cur) ? {} : { sectionsRead: [...p.sectionsRead, cur] }));
    pushActivity({ at: Date.now(), lessonId: meta.id, path: `/lesson/${meta.id}/${cur}`, label: `第 ${meta.id} 題 ${meta.title}：${STEP_LABELS[cur]}` });
    window.scrollTo({ top: 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meta?.id, cur]);

  if (!isLessonId(id) || !meta) return <Navigate to="/lessons" replace />;
  const p = progress[meta.id];
  const V = VIS[meta.id];
  const go = (k: number) => nav(`/lesson/${meta.id}/${READ_STEPS[k]}`);
  const n = LESSONS.findIndex((l) => l.id === meta.id);

  return (
    <div className="grid gap-4 lg:grid-cols-[230px_1fr]">
      <aside className="no-print lg:sticky lg:top-16 lg:self-start">
        <div className="card !p-3">
          <div className="mb-2 text-xs muted">第 {meta.id} 題・{meta.unitName}・{meta.difficulty}・約 {meta.estimatedTime} 分鐘</div>
          <h1 className="mb-2 text-lg font-bold">{meta.title}</h1>
          <nav className="relative flex gap-1 overflow-x-auto lg:flex-col" aria-label="課程步驟">
            {READ_STEPS.map((s, k) => (
              <Link key={s} to={`/lesson/${meta.id}/${s}`} className={"flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-sm " + (s === cur ? "bg-blue-600 text-white" : "hover:bg-slate-100 dark:hover:bg-slate-800")}>
                {p.sectionsRead.includes(s) ? <CheckCircle2 size={14} className={s === cur ? "" : "text-emerald-600"} /> : <Circle size={14} className="opacity-40" />}{STEP_LABELS[s]}
                <span className="sr-only">{p.sectionsRead.includes(s) ? "（已讀）" : ""}</span>
              </Link>
            ))}
          </nav>
          <div className="mt-3 flex flex-col gap-1">
            <Link className="btn btn-primary btn-sm justify-center" to={`/practice/${meta.id}`}><Code2 size={14} />開啟完整實作頁</Link>
            <div className="flex gap-1">
              {n > 0 && <Link className="btn btn-sm flex-1 justify-center" to={`/lesson/${LESSONS[n - 1].id}`}><ChevronLeft size={12} />上一題</Link>}
              {n < LESSONS.length - 1 && <Link className="btn btn-sm flex-1 justify-center" to={`/lesson/${LESSONS[n + 1].id}`}>下一題<ChevronRight size={12} /></Link>}
            </div>
          </div>
        </div>
      </aside>
      <div className="min-w-0 space-y-4">
        {error && <div className="note-err">課程內容載入失敗：{error}</div>}
        {!c && !error && <div className="card muted">載入課程內容中…</div>}
        {c && (
          <Section title={STEP_LABELS[cur]} icon={<BookOpen size={18} className="text-blue-600" />}>
            {cur === "problem" && <ProblemStep meta={meta} c={c} />}
            {cur === "scenario" && <div className="space-y-2"><h3 className="h3">{c.scenario.title}</h3><Rich text={c.scenario.story} /></div>}
            {cur === "input" && <InputPipeline text={c.inputDemo.text} pipeline={c.inputDemo.pipeline} note={c.inputDemo.note} />}
            {cur === "concepts" && (
              <div className="space-y-2">
                <p className="text-sm">開始寫程式前，先確認你懂這些觀念。點選可以到對應的教室複習：</p>
                <div className="flex flex-wrap gap-2">
                  {c.concepts.map((x) => <Link key={x.to + x.label} to={x.to} className={"chip border px-3 py-1 text-sm " + (x.kind === "math" ? "border-violet-300 bg-violet-50 text-violet-800 dark:bg-violet-950 dark:text-violet-200" : "border-blue-300 bg-blue-50 text-blue-800 dark:bg-blue-950 dark:text-blue-200")}>{x.kind === "math" ? "∑ 數學" : "🐍 Python"}：{x.label}</Link>)}
                </div>
                <div className="flex flex-wrap gap-2 text-xs"><span>程式觀念：{meta.programConcepts.join("、")}</span><span>數學觀念：{meta.mathConcepts.join("、")}</span></div>
              </div>
            )}
            {cur === "manual" && (
              <Suspense fallback={<div className="muted">載入互動工具…</div>}>
                <div className="space-y-6">
                  <div><h3 className="h3 mb-2">先不寫程式，用手動方式解題</h3><V.Manual /></div>
                  <div><h3 className="h3 mb-2">專屬工具：{V.name}</h3><V.Tool /></div>
                </div>
              </Suspense>
            )}
            {cur === "algorithm" && (
              <div className="space-y-3">
                <div className="grid gap-3 lg:grid-cols-2">
                  <div><h3 className="h3 mb-1">演算法步驟</h3><ol className="list-decimal space-y-1 pl-5 text-sm">{c.algorithmSteps.map((s) => <li key={s}><Rich text={s} className="inline" /></li>)}</ol></div>
                  <div><h3 className="h3 mb-1">虛擬碼</h3><pre className="pre">{c.pseudocode}</pre></div>
                </div>
                <h3 className="h3">流程圖</h3>
                <Flowchart flow={c.flow} />
                <p className="text-xs muted">在「8 執行視覺化」中，流程圖會跟著真正的程式執行同步亮起。</p>
              </div>
            )}
            {cur === "lines" && (
              <div className="space-y-4">
                <LineExplainer code={c.referenceCodes[0].code} explanations={c.lineExplanations} />
                {c.referenceCodes.length > 1 && (
                  <div className="space-y-2">
                    <h3 className="h3">其他寫法</h3>
                    {c.referenceCodes.slice(1).map((r) => <details key={r.key} className="rounded-lg border p-2 dark:border-slate-700"><summary className="cursor-pointer font-medium">{r.label}</summary><p className="my-1 text-sm">{r.description}</p><CodeEditor value={r.code} readOnly height="200px" toolbar={false} /></details>)}
                  </div>
                )}
                {c.advancedExplanation && <div className="note-info"><div className="font-semibold">進階補充</div><Rich text={c.advancedExplanation} /></div>}
              </div>
            )}
            {cur === "trace" && <TraceViewer codes={c.referenceCodes.map((r) => ({ label: r.label, code: r.code }))} defaultInput={meta.examples[0].input} flow={c.flow} explanations={c.lineExplanations} allowEdit />}
            {cur === "errors" && <ErrorsPanel errors={c.commonErrors} defaultInput={meta.examples[0].input} />}
            {cur === "quiz" && <Quiz questions={c.quizzes} results={p.quiz} onResult={(qid, ok) => update(meta.id, (q) => ({ quiz: { ...q.quiz, [qid]: ok } }))} />}
            {cur === "guided" && <Workspace meta={meta} content={c} mode="guided" />}
            {cur === "practice" && <Workspace meta={meta} content={c} mode="independent" />}
            {ui.teacherMode && cur !== "practice" && <p className="mt-2 text-xs muted">教師模式開啟中（僅為介面模式）。</p>}
          </Section>
        )}
        <div className="no-print flex justify-between">
          <button className="btn" disabled={idx === 0} onClick={() => go(idx - 1)}><ChevronLeft size={14} />上一步</button>
          {idx < READ_STEPS.length - 1 ? <button className="btn btn-primary" onClick={() => go(idx + 1)}>下一步：{STEP_LABELS[READ_STEPS[idx + 1]]}<ChevronRight size={14} /></button>
            : <Link className="btn btn-success" to="/assignment">前往作業中心<ChevronRight size={14} /></Link>}
        </div>
      </div>
    </div>
  );
}
