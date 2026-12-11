import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { MATH_UNITS, MATH_GROUPS } from "../data/mathUnits";
import Rich from "../components/common/Rich";
import RunBox, { MiniQuiz } from "../components/common/RunBox";
import { LESSONS } from "../lessons/catalog";

function Calc({ u }: { u: (typeof MATH_UNITS)[number] }) {
  const [v, setV] = useState<Record<string, string>>(() => Object.fromEntries(u.inputs.map((i) => [i.name, i.def])));
  let out = ""; try { out = u.calc(v); } catch { out = "請檢查輸入"; }
  return (
    <div className="math-box space-y-2">
      <div className="text-sm font-semibold">🧮 互動計算</div>
      <div className="flex flex-wrap gap-2">{u.inputs.map((i) => <label key={i.name} className="text-sm">{i.label} <input className="input inline-block w-48 font-mono" value={v[i.name]} onChange={(e) => setV({ ...v, [i.name]: e.target.value })} /></label>)}</div>
      <div className="font-mono text-sm">{out}</div>
    </div>
  );
}

export default function MathLabPage() {
  const { key } = useParams();
  const u = MATH_UNITS.find((x) => x.key === key) ?? MATH_UNITS[0];
  return (
    <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
      <aside className="card !p-3 lg:sticky lg:top-16 lg:max-h-[80vh] lg:self-start lg:overflow-auto">
        <h1 className="mb-2 font-bold text-violet-700 dark:text-violet-300">數學教室（{MATH_UNITS.length} 個單元）</h1>
        {MATH_GROUPS.map((g) => (
          <div key={g} className="mb-2">
            <div className="text-xs font-semibold muted">{g}</div>
            {MATH_UNITS.filter((x) => x.group === g).map((x) => <Link key={x.key} to={`/math-lab/${x.key}`} className={"block rounded px-2 py-0.5 text-sm " + (x.key === u.key ? "bg-violet-600 text-white" : "hover:bg-slate-100 dark:hover:bg-slate-800")}>{x.title}</Link>)}
          </div>
        ))}
      </aside>
      <article className="card min-w-0 space-y-3" key={u.key}>
        <div className="flex flex-wrap items-center gap-2"><h2 className="h2">{u.title}</h2><span className="chip bg-violet-100 text-violet-800 dark:bg-violet-900 dark:text-violet-200">{u.group}</span></div>
        <Rich text={u.body} />
        <Calc u={u} />
        <div><div className="mb-1 text-sm font-semibold">🐍 用 Python 驗證</div><RunBox code={u.py} /></div>
        <MiniQuiz q={u.quiz} />
        <div className="text-sm">相關題目：{u.lessons.map((id) => <Link key={id} to={`/lesson/${id}`} className="chip mr-1 border hover:border-blue-400">第 {id} 題 {LESSONS.find((l) => l.id === id)?.title}</Link>)}</div>
      </article>
    </div>
  );
}
