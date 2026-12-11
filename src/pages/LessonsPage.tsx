import { Link } from "react-router-dom";
import { LESSONS, UNITS } from "../lessons/catalog";
import { useStore } from "../hooks/useStore";
import { lessonStatus } from "../utils/progress";

export default function LessonsPage() {
  const { progress } = useStore();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">16 題課程</h1>
      {UNITS.map((u) => (
        <section key={u.unit} className="card">
          <h2 className="h2 mb-2">單元 {u.unit}：{u.name}</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left muted"><th className="p-1">題號</th><th>題目</th><th>原始編號</th><th>難度</th><th>程式觀念</th><th>數學觀念</th><th>狀態</th><th></th></tr></thead>
              <tbody>
                {LESSONS.filter((l) => l.unit === u.unit).map((m) => {
                  const s = lessonStatus(m, progress[m.id]);
                  return (
                    <tr key={m.id} className="border-t border-slate-100 dark:border-slate-800">
                      <td className="p-1 font-mono">{m.id}</td><td className="font-medium">{m.title}</td><td className="text-xs muted">{m.sourceId}</td><td>{m.difficulty}</td>
                      <td className="text-xs">{m.programConcepts.join("、")}</td><td className="text-xs text-violet-700 dark:text-violet-300">{m.mathConcepts.join("、")}</td>
                      <td className="text-xs">{s.allPassed ? "✓ 通過" : s.written ? "◐ 作答中" : "○ 未作答"}</td>
                      <td className="whitespace-nowrap"><Link className="btn btn-sm" to={`/lesson/${m.id}`}>教學</Link> <Link className="btn btn-sm" to={`/practice/${m.id}`}>實作</Link></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  );
}
