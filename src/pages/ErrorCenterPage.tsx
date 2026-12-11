import { Link, useParams } from "react-router-dom";
import { ERROR_TYPES } from "../data/errorTypes";
import RunBox from "../components/common/RunBox";
import CodeEditor from "../components/editor/CodeEditor";
import { LESSONS } from "../lessons/catalog";

export default function ErrorCenterPage() {
  const { key } = useParams();
  const e = ERROR_TYPES.find((x) => x.key === key) ?? ERROR_TYPES[0];
  return (
    <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
      <aside className="card !p-3 lg:sticky lg:top-16 lg:self-start">
        <h1 className="mb-2 font-bold text-red-700 dark:text-red-300">錯誤診斷中心</h1>
        {ERROR_TYPES.map((x) => <Link key={x.key} to={`/errors/${x.key}`} className={"block rounded px-2 py-0.5 text-sm " + (x.key === e.key ? "bg-red-600 text-white" : "hover:bg-slate-100 dark:hover:bg-slate-800")}><span className="font-mono text-xs">{x.name}</span> {x.zh}</Link>)}
      </aside>
      <article className="card min-w-0 space-y-3" key={e.key}>
        <h2 className="h2"><span className="font-mono">{e.name}</span>：{e.zh}</h2>
        <div className="note-info"><b>什麼時候會發生：</b>{e.when}</div>
        <div className="grid gap-3 lg:grid-cols-2">
          <div><div className="mb-1 text-sm font-semibold text-red-600">✗ 會出錯的程式（按執行看看真正的錯誤訊息）</div><RunBox code={e.code} stdin={e.stdin} /></div>
          <div><div className="mb-1 text-sm font-semibold text-emerald-600">✓ 修正後</div><CodeEditor value={e.fixed} readOnly height="160px" toolbar={false} /><div className="note-ok mt-2"><b>如何修正與避免：</b>{e.how}</div></div>
        </div>
        <div className="text-sm">常在這些題目出現：{e.lessons.map((id) => <Link key={id} to={`/lesson/${id}/errors`} className="chip mr-1 border hover:border-blue-400">第 {id} 題 {LESSONS.find((l) => l.id === id)?.title}</Link>)}</div>
        <div className="note-warn text-sm">讀錯誤訊息的方法：從 Traceback 的<strong>最後一行</strong>看起——冒號前是錯誤類型，冒號後是說明；上一行 <code className="code">line N</code> 告訴你出錯的行號。</div>
      </article>
    </div>
  );
}
