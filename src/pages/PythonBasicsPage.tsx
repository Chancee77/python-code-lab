import { Link, useParams } from "react-router-dom";
import { PY_CONCEPTS, PY_GROUPS } from "../data/pythonConcepts";
import Rich from "../components/common/Rich";
import RunBox, { MiniQuiz } from "../components/common/RunBox";
import { LESSONS } from "../lessons/catalog";

export default function PythonBasicsPage() {
  const { key } = useParams();
  const c = PY_CONCEPTS.find((x) => x.key === key) ?? PY_CONCEPTS[0];
  return (
    <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
      <aside className="card !p-3 lg:sticky lg:top-16 lg:max-h-[80vh] lg:self-start lg:overflow-auto">
        <h1 className="mb-2 font-bold text-blue-700 dark:text-blue-300">Python 基礎教室（{PY_CONCEPTS.length} 個觀念）</h1>
        {PY_GROUPS.map((g) => (
          <div key={g} className="mb-2">
            <div className="text-xs font-semibold muted">{g}</div>
            {PY_CONCEPTS.filter((x) => x.group === g).map((x) => <Link key={x.key} to={`/python/${x.key}`} className={"block rounded px-2 py-0.5 text-sm " + (x.key === c.key ? "bg-blue-600 text-white" : "hover:bg-slate-100 dark:hover:bg-slate-800")}>{x.title}</Link>)}
          </div>
        ))}
      </aside>
      <article className="card min-w-0 space-y-3" key={c.key}>
        <div className="flex flex-wrap items-center gap-2"><h2 className="h2">{c.title}</h2><span className="chip bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">{c.group}</span></div>
        <Rich text={c.body} />
        <RunBox code={c.code} stdin={c.stdin} />
        <MiniQuiz q={c.quiz} />
        <div className="text-sm">用到這個觀念的題目：{c.lessons.map((id) => <Link key={id} to={`/lesson/${id}`} className="chip mr-1 border hover:border-blue-400">第 {id} 題 {LESSONS.find((l) => l.id === id)?.title}</Link>)}</div>
      </article>
    </div>
  );
}
