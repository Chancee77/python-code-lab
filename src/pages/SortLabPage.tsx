import { lazy, Suspense, useEffect, useState, type ComponentType } from "react";
import { Link, NavLink, Navigate, useParams } from "react-router-dom";
import { Maximize, Minimize, EyeOff, Eye, ZoomIn, Presentation, Download, Upload, PanelTopClose } from "lucide-react";
import { useStore } from "../hooks/useStore";
import { useSortLab } from "../sortlab/store";
import { useExport } from "../hooks/useExport";
import { lessonById } from "../lessons/catalog";
import type { LessonId } from "../types";

const pick = <K extends string>(loader: () => Promise<Record<K, ComponentType>>, k: K) => lazy(() => loader().then((m) => ({ default: m[k] })));
const A = () => import("../sortlab/stages/S0to3");
const B = () => import("../sortlab/stages/S4to7");
const C = () => import("../sortlab/stages/S8to10");
const D = () => import("../sortlab/stages/S11");

export const STAGES: { n: number; title: string; icon: string; concepts: string[]; C: ComponentType }[] = [
  { n: 0, title: "什麼是排序", icon: "🔢", concepts: ["s0-what"], C: pick(A, "Stage0") },
  { n: 1, title: "Python 基礎：串列、比較、交換、迴圈", icon: "📦", concepts: ["s1-list", "s1-compare", "s1-swap", "s1-loop"], C: pick(A, "Stage1") },
  { n: 2, title: "Python 內建排序", icon: "🧰", concepts: ["s2-sort"], C: pick(A, "Stage2") },
  { n: 3, title: "整數排序與字串排序", icon: "🔤", concepts: ["s3-strint", "s3-input"], C: pick(A, "Stage3") },
  { n: 4, title: "氣泡排序法", icon: "🫧", concepts: ["s4-bubble", "s4-math"], C: pick(B, "Stage4") },
  { n: 5, title: "選擇排序法", icon: "🎯", concepts: ["s5-selection"], C: pick(B, "Stage5") },
  { n: 6, title: "插入排序法", icon: "🃏", concepts: ["s6-insertion"], C: pick(B, "Stage6") },
  { n: 7, title: "三種排序比較實驗室", icon: "⚖️", concepts: [], C: pick(B, "Stage7") },
  { n: 8, title: "key 與 lambda", icon: "🔑", concepts: ["s8-key", "s8-lambda"], C: pick(C, "Stage8") },
  { n: 9, title: "多條件排序（tuple）", icon: "🏆", concepts: ["s9-rule", "s9-multikey"], C: pick(C, "Stage9") },
  { n: 10, title: "計數與排序（字典）", icon: "🎵", concepts: ["s10-count"], C: pick(C, "Stage10") },
  { n: 11, title: "四題實作：b005、b019、b020、b021", icon: "🧑‍💻", concepts: [], C: pick(D, "Stage11") },
];
const ProblemPage = lazy(() => import("../sortlab/stages/S11").then((m) => ({ default: m.ProblemPage })));
const Clinic = lazy(() => import("../sortlab/Clinic"));
const PROBLEMS: LessonId[] = ["13", "14", "15", "16"];
export const SORT_ASSIGNMENT = "Python計數與排序實作";

function useStagePct() {
  const { lab } = useSortLab();
  const { progress } = useStore();
  return (n: number) => {
    const s = STAGES[n];
    if (n === 11) return Math.round((PROBLEMS.filter((id) => progress[id]?.judge?.allPassed).length / 4) * 100);
    if (!s.concepts.length) return lab.visited.includes(String(n)) ? 100 : 0;
    return Math.round((s.concepts.reduce((a, c) => a + ((lab.conceptSeen[c] ?? -1) + 1) / 9, 0) / s.concepts.length) * 100);
  };
}

function TeacherBar() {
  const { ui, setUi } = useStore();
  const { lab, mark } = useSortLab();
  const [fs, setFs] = useState(!!document.fullscreenElement);
  useEffect(() => { const h = () => setFs(!!document.fullscreenElement); document.addEventListener("fullscreenchange", h); return () => document.removeEventListener("fullscreenchange", h); }, []);
  const toggleFs = async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch { alert("這個瀏覽器不允許全螢幕，請改用 F11。"); } };
  return (
    <div className="flex flex-wrap items-center gap-1 rounded-xl border border-amber-300 bg-amber-50 p-2 text-sm dark:border-amber-700 dark:bg-amber-950">
      <b className="mr-1 flex items-center gap-1"><Presentation size={14} />教師工具</b>
      <button className="btn btn-sm" onClick={toggleFs}>{fs ? <Minimize size={12} /> : <Maximize size={12} />}{fs ? "離開全螢幕" : "全螢幕"}</button>
      <button className={"btn btn-sm " + (ui.presenting ? "btn-primary" : "")} onClick={() => setUi({ presenting: !ui.presenting })}><PanelTopClose size={12} />{ui.presenting ? "顯示導覽列" : "隱藏導覽列"}</button>
      <button className={"btn btn-sm " + (ui.projectorScale > 1 ? "btn-primary" : "")} onClick={() => setUi({ projectorScale: ui.projectorScale > 1 ? 1 : 1.25 })}><ZoomIn size={12} />放大程式與數學</button>
      <button className={"btn btn-sm " + (lab.hideAnswers ? "btn-primary" : "")} onClick={() => mark({ hideAnswers: !lab.hideAnswers })}>{lab.hideAnswers ? <Eye size={12} /> : <EyeOff size={12} />}{lab.hideAnswers ? "恢復顯示提示與答案" : "暫時隱藏提示與答案"}</button>
      <button className={"btn btn-sm " + (ui.teacherMode ? "btn-primary" : "")} onClick={() => setUi({ teacherMode: !ui.teacherMode })}>{ui.teacherMode ? "隱藏討論問題" : "顯示討論問題"}</button>
      <span className="text-xs muted">動畫都可以「下一步」手動逐步講解。隱藏答案只是畫面上的隱藏，學生仍可從原始碼看到，不是真正的保密。</span>
    </div>
  );
}

function NotebookPanel() {
  const { profile } = useStore();
  const { lab, mark } = useSortLab();
  const exp = useExport();
  const [msg, setMsg] = useState("");
  const go = async (ids: LessonId[], kind: "single" | "selected" | "blank", suffix: string) => {
    const name = await exp(ids, kind, { assignmentName: SORT_ASSIGNMENT, suffix });
    setMsg(`已下載：${name}`);
  };
  const missing = !profile.className || !profile.seat || !profile.name;
  return (
    <section className="card space-y-3">
      <h2 className="h2">📓 匯出 / 匯入 Jupyter Notebook（.ipynb）</h2>
      {missing && <div className="note-warn text-sm">還沒有填寫班級、座號、姓名，檔名會出現「未填」。<Link className="link" to="/profile">去填寫基本資料</Link></div>}
      <p className="text-sm">預設檔名：<code className="code">{(profile.className || "班級")}_{(profile.seat || "座號")}_{(profile.name || "姓名")}_{SORT_ASSIGNMENT}.ipynb</code>。檔案內含作業名稱、學生資料、題號、完整題目、輸入輸出規則、範例與你的程式（Level 3 獨立實作），<b>不包含教師參考答案</b>。</p>
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-primary btn-sm" onClick={() => go(PROBLEMS, "selected", "")}><Download size={12} />四題全部</button>
        {PROBLEMS.map((id) => <button key={id} className="btn btn-sm" onClick={() => go([id], "single", lessonById(id)!.sourceId)}><Download size={12} />只匯出 {lessonById(id)!.sourceId}</button>)}
        <button className="btn btn-sm" onClick={() => go(lab.teacherPicks, "selected", "")} disabled={!lab.teacherPicks.length}><Download size={12} />教師指定題目（{lab.teacherPicks.map((id) => lessonById(id)!.sourceId).join("、") || "未指定"}）</button>
        <button className="btn btn-sm" onClick={() => go(lab.teacherPicks.length ? lab.teacherPicks : PROBLEMS, "blank", "空白作業")}><Download size={12} />空白作業版本</button>
      </div>
      <div className="text-sm"><b>教師指定本節課練習題：</b>{PROBLEMS.map((id) => <label key={id} className="mr-3 inline-flex items-center gap-1"><input type="checkbox" checked={lab.teacherPicks.includes(id)} onChange={(e) => mark({ teacherPicks: e.target.checked ? PROBLEMS.filter((x) => x === id || lab.teacherPicks.includes(x)) : lab.teacherPicks.filter((x) => x !== id) })} />{lessonById(id)!.sourceId} {lessonById(id)!.title}</label>)}</div>
      <p className="text-sm"><Upload size={12} className="inline" /> 匯入 .ipynb：請到 <Link className="link" to="/assignment">作業中心</Link> 的「匯入 Notebook」，它會讓你先預覽、選擇要匯入的題目，並處理和目前程式的衝突。匯入的程式<b>不會自動執行</b>。</p>
      <p className="text-xs muted">空白版本的程式碼儲存格是空的，不含任何作答（開頭仍會列出班級、座號、姓名欄位）。學生資料只存在這台電腦的瀏覽器裡，不會上傳。</p>
      {msg && <div className="note-ok text-sm">{msg}</div>}
    </section>
  );
}

function Overview() {
  const pct = useStagePct();
  return (
    <div className="space-y-4">
      <section className="card space-y-2">
        <h1 className="text-2xl font-bold">🧪 排序視覺化學習實驗室</h1>
        <p>從「什麼是排序」開始，一步一步學到能獨立完成 b005、b019、b020、b021 四題。每個新概念都依照：生活化情境 → 白話解釋 → 圖像示範 → 手動操作 → Python 語法 → 程式逐行解說 → 常見錯誤 → 小測驗 → 實作練習。</p>
        <p className="text-sm muted">動畫是「教學模擬」（用 JavaScript 依照 Python 程式的邏輯逐步呈現，已用 Pyodide 實際追蹤驗證每一步的行號）；所有「執行」按鈕和學生自己的程式都是在瀏覽器中用真正的 Python 執行。第一次執行需要下載 Python 環境，之後才可在同一個瀏覽器中重複使用。</p>
      </section>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {STAGES.map((s) => { const p = pct(s.n); return (
          <Link key={s.n} to={`/sort-lab/${s.n}`} className="card block !p-3 hover:ring-2 hover:ring-blue-400">
            <div className="flex items-center gap-2"><span className="text-2xl">{s.icon}</span><div><div className="text-xs muted">Stage {s.n}</div><div className="font-semibold">{s.title}</div></div></div>
            <div className="mt-2 h-2 rounded bg-slate-200 dark:bg-slate-700" role="progressbar" aria-valuenow={p} aria-valuemin={0} aria-valuemax={100}><div className="h-2 rounded bg-emerald-500" style={{ width: `${p}%` }} /></div>
            <div className="mt-1 text-xs">{p === 100 ? "✓ 完成" : `進度 ${p}%`}</div>
          </Link>); })}
        <Link to="/sort-lab/mistakes" className="card block !p-3 hover:ring-2 hover:ring-blue-400"><div className="flex items-center gap-2"><span className="text-2xl">🩺</span><div><div className="text-xs muted">診療室</div><div className="font-semibold">22 個常見錯誤</div></div></div></Link>
      </div>
      <NotebookPanel />
    </div>
  );
}

export default function SortLabPage() {
  const { stage, id } = useParams();
  const { ui, setUi } = useStore();
  const { lab, mark } = useSortLab();
  const pct = useStagePct();
  const n = stage !== undefined && /^\d+$/.test(stage) ? Number(stage) : null;
  useEffect(() => { if (n !== null && n >= 0 && n < STAGES.length && !lab.visited.includes(String(n))) mark({ visited: [...lab.visited, String(n)] }); /* eslint-disable-next-line */ }, [n]);
  if (stage !== undefined && stage !== "mistakes" && (n === null || n < 0 || n >= STAGES.length)) return <Navigate to="/sort-lab" replace />;
  if (id !== undefined && !PROBLEMS.includes(id as LessonId)) return <Navigate to="/sort-lab/11" replace />;
  const S = n !== null ? STAGES[n] : null;
  let body;
  if (id) body = <ProblemPage id={id as LessonId} />;
  else if (stage === "mistakes") body = <><h1 className="text-2xl font-bold">🩺 常見錯誤診療室</h1><Clinic /></>;
  else if (S) body = <><h1 className="text-2xl font-bold">{S.icon} Stage {S.n}｜{S.title}</h1><S.C /></>;
  else body = <Overview />;
  return (
    <div className={"space-y-3 " + (lab.hideAnswers ? "sl-hide-answers " : "") + (ui.teacherMode && ui.projectorScale > 1 ? "sl-big" : "")}>
      {ui.teacherMode && <TeacherBar />}
      {(stage !== undefined || id) && (
        <nav className="flex gap-1 overflow-x-auto pb-1" aria-label="排序實驗室階段">
          <NavLink end to="/sort-lab" className="tab shrink-0 border border-slate-200 dark:border-slate-700">總覽</NavLink>
          {STAGES.map((s) => <NavLink key={s.n} to={`/sort-lab/${s.n}`} className={({ isActive }) => "tab shrink-0 border border-slate-200 dark:border-slate-700 " + (isActive || (s.n === 11 && id) ? "tab-active" : "")} title={s.title}>{pct(s.n) === 100 ? "✓" : ""}{s.n}</NavLink>)}
          <NavLink to="/sort-lab/mistakes" className={({ isActive }) => "tab shrink-0 border border-slate-200 dark:border-slate-700 " + (isActive ? "tab-active" : "")}>診療室</NavLink>
        </nav>
      )}
      <div className="flex flex-wrap items-center justify-end gap-3 text-xs">
        <label className="flex items-center gap-1"><input type="checkbox" checked={!!ui.reduceMotion} onChange={(e) => setUi({ reduceMotion: e.target.checked })} />減少動態效果（動畫改為直接切換）</label>
        {!ui.teacherMode && <Link className="link" to="/teacher">老師要投影？開啟教師模式後會出現教師工具列</Link>}
      </div>
      <Suspense fallback={<div className="muted">載入中…</div>}>{body}</Suspense>
      {S && (
        <div className="flex justify-between">
          {S.n > 0 ? <Link className="btn" to={`/sort-lab/${S.n - 1}`}>← Stage {S.n - 1}</Link> : <span />}
          {S.n < STAGES.length - 1 ? <Link className="btn btn-primary" to={`/sort-lab/${S.n + 1}`}>Stage {S.n + 1}：{STAGES[S.n + 1].title} →</Link> : <Link className="btn btn-primary" to="/sort-lab/mistakes">前往常見錯誤診療室 →</Link>}
        </div>
      )}
    </div>
  );
}
