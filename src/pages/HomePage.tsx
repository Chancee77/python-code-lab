import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { LESSONS, UNITS } from "../lessons/catalog";
import { useStore } from "../hooks/useStore";
import { lessonStatus, fmtTime } from "../utils/progress";
import { loadActivity } from "../services/storageService";
import { BookOpen, Calculator, BarChart3, Bug, ClipboardList, PlayCircle, Code2 } from "lucide-react";

export default function HomePage() {
  const { progress, profile, assignment } = useStore();
  const stats = useMemo(() => {
    const st = LESSONS.map((m) => ({ m, s: lessonStatus(m, progress[m.id]) }));
    return {
      list: st,
      tutorial: st.filter((x) => x.s.tutorialDone).length,
      written: st.filter((x) => x.s.written).length,
      passed: st.filter((x) => x.s.allPassed).length,
      quiz: st.filter((x) => x.s.quizDone).length,
      assigned: assignment.selected.length,
      assignedDone: st.filter((x) => assignment.selected.includes(x.m.id) && x.s.allPassed).length,
    };
  }, [progress, assignment]);
  const activity = loadActivity();
  const cont = activity[0];
  const nextUp = stats.list.find((x) => !x.s.allPassed)?.m;
  const [filter, setFilter] = useState("all");
  const filtered = stats.list.filter(({ s }) => filter === "all" || (filter === "todo" && !s.written) || (filter === "wip" && s.written && !s.allPassed) || (filter === "done" && s.allPassed));
  const Card = ({ v, t, total = 16, color }: { v: number; t: string; total?: number; color: string }) => (
    <div className="card !p-3"><div className="text-xs muted">{t}</div><div className="text-2xl font-bold" style={{ color }}>{v}<span className="text-sm font-normal muted"> / {total}</span></div>
      <div className="mt-1 h-1.5 rounded bg-slate-200 dark:bg-slate-700"><div className="h-1.5 rounded" style={{ width: `${(v / Math.max(1, total)) * 100}%`, background: color }} /></div></div>
  );
  return (
    <div className="space-y-4">
      <section className="card flex flex-wrap items-center gap-4 bg-gradient-to-r from-blue-50 to-violet-50 dark:from-slate-900 dark:to-slate-900">
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{profile.name ? `${profile.name}，歡迎回來！` : "歡迎來到 Python Code Lab 2.0"}</h1>
          <p className="mt-1 muted">16 道題目，從巢狀迴圈到多條件排序。每題都有白話拆解、真正的 Python 逐行執行視覺化、即時判題與作業 Notebook 匯出。</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {cont && <Link to={cont.path} className="btn btn-primary"><PlayCircle size={16} />繼續學習：{cont.label.slice(0, 18)}</Link>}
          {!cont && nextUp && <Link to={`/lesson/${nextUp.id}`} className="btn btn-primary"><PlayCircle size={16} />從第 {nextUp.id} 題開始</Link>}
          <Link to="/assignment" className="btn"><ClipboardList size={16} />作業中心</Link>
        </div>
      </section>
      <section className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <Card v={stats.tutorial} t="已完成教學（讀過 8 個步驟）" color="#2563eb" />
        <Card v={stats.quiz} t="觀念測驗完成" color="#8b5cf6" />
        <Card v={stats.written} t="已撰寫程式" color="#f59e0b" />
        <Card v={stats.passed} t="測資全部通過" color="#10b981" />
        <Card v={stats.assignedDone} total={stats.assigned} t="本次作業完成" color="#0ea5e9" />
      </section>
      <section className="grid gap-3 md:grid-cols-5">
        {[["/python", "Python 基礎教室", <Code2 key="a" size={18} />], ["/math-lab", "數學教室（28 個單元）", <Calculator key="b" size={18} />], ["/sort-lab", "排序視覺化實驗室（12 階段）", <BarChart3 key="c" size={18} />], ["/errors", "錯誤診斷中心", <Bug key="d" size={18} />], ["/sorting-lab", "排序快速實驗（舊版）", <BarChart3 key="e" size={18} />]].map(([to, label, icon]) => (
          <Link key={to as string} to={to as string} className="card flex items-center gap-2 !p-3 hover:border-blue-400">{icon}<span className="font-medium">{label}</span></Link>
        ))}
      </section>
      <section className="card">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <h2 className="h2">課程進度</h2>
          <div className="ml-auto flex gap-1">{[["all", "全部"], ["todo", "尚未作答"], ["wip", "進行中"], ["done", "已通過"]].map(([k, l]) => <button key={k} className={"tab " + (filter === k ? "tab-active" : "")} onClick={() => setFilter(k)}>{l}</button>)}</div>
        </div>
        {UNITS.map((u) => {
          const items = filtered.filter((x) => x.m.unit === u.unit);
          if (!items.length) return null;
          return (
            <div key={u.unit} className="mb-3">
              <div className="mb-1 text-sm font-semibold muted">單元 {u.unit}：{u.name}</div>
              <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                {items.map(({ m, s }) => (
                  <Link key={m.id} to={`/lesson/${m.id}`} className="rounded-xl border border-slate-200 p-3 hover:border-blue-400 dark:border-slate-700">
                    <div className="flex items-center gap-2"><span className="font-mono text-xs muted">{m.id}</span><span className="font-semibold">{m.title}</span>
                      <span className={"ml-auto chip " + (s.allPassed ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200" : s.written ? "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200" : "bg-slate-100 dark:bg-slate-800")}>{s.allPassed ? "✓ 已通過" : s.written ? (s.judgeFresh ? `◐ ${s.passed}/${s.total}` : "◐ 進行中") : "○ 未作答"}</span></div>
                    <div className="mt-1 text-xs muted">{m.difficulty}・{m.programConcepts.slice(0, 3).join("、")}</div>
                    <div className="mt-2 flex gap-0.5">{Array.from({ length: 12 }).map((_, i) => <div key={i} className={"h-1.5 flex-1 rounded " + (i < s.readCount ? "bg-blue-500" : "bg-slate-200 dark:bg-slate-700")} />)}</div>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </section>
      <section className="card">
        <h2 className="h2 mb-2">最近活動</h2>
        {activity.length === 0 ? <p className="muted">還沒有學習紀錄。</p> : (
          <ul className="space-y-1 text-sm">{activity.slice(0, 8).map((a) => <li key={a.path}><Link className="hover:underline" to={a.path}><BookOpen size={12} className="mr-1 inline" />{a.label}</Link> <span className="text-xs muted">{fmtTime(a.at)}</span></li>)}</ul>
        )}
      </section>
    </div>
  );
}
