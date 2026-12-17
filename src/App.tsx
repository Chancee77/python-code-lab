import { lazy, Suspense, useEffect, useState } from "react";
import { HashRouter, Routes, Route, Navigate, NavLink, useLocation, Link } from "react-router-dom";
import { StoreProvider, useStore } from "./hooks/useStore";
import { PyStatusBadge, SaveIndicator } from "./components/common/ui";
import { Moon, Sun, Menu, X, Code2, Presentation } from "lucide-react";
import { markProfileSeen, profileSeen } from "./services/storageService";

const Home = lazy(() => import("./pages/HomePage"));
const Lesson = lazy(() => import("./pages/LessonPage"));
const Practice = lazy(() => import("./pages/PracticePage"));
const Assignment = lazy(() => import("./pages/AssignmentPage"));
const Profile = lazy(() => import("./pages/ProfilePage"));
const MathLab = lazy(() => import("./pages/MathLabPage"));
const PythonBasics = lazy(() => import("./pages/PythonBasicsPage"));
const SortingLab = lazy(() => import("./pages/SortingLabPage"));
const SortLab = lazy(() => import("./pages/SortLabPage"));
const ErrorCenter = lazy(() => import("./pages/ErrorCenterPage"));
const Teacher = lazy(() => import("./pages/TeacherPage"));
const Lessons = lazy(() => import("./pages/LessonsPage"));
const About = lazy(() => import("./pages/AboutPage"));

const NAV = [
  ["/home", "首頁"], ["/lessons", "16 題課程"], ["/python", "Python 教室"], ["/math-lab", "數學教室"],
  ["/sort-lab", "排序視覺化實驗室"], ["/errors", "錯誤診斷"], ["/assignment", "作業中心"],
] as const;

function Header() {
  const { ui, setUi, profile } = useStore();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);
  return (
    <header className="site-header sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
      <div className="mx-auto flex max-w-[1600px] items-center gap-3 px-3 py-2">
        <Link to="/home" className="flex items-center gap-2 font-bold"><span className="rounded-lg bg-blue-600 p-1.5 text-white"><Code2 size={18} /></span><span className="hidden sm:inline">Python Code Lab <span className="text-blue-600">2.0</span></span></Link>
        <nav className="ml-2 hidden items-center gap-1 lg:flex" aria-label="主選單">
          {NAV.map(([to, label]) => <NavLink key={to} to={to} className={({ isActive }) => "tab " + (isActive ? "tab-active" : "")}>{label}</NavLink>)}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <SaveIndicator />
          <PyStatusBadge />
          <NavLink to="/teacher" className={({ isActive }) => "btn btn-sm " + (isActive || ui.teacherMode ? "btn-primary" : "")} title="教師投影模式"><Presentation size={14} /><span className="hidden md:inline">教師模式</span></NavLink>
          <Link to="/profile" className="btn btn-sm hidden md:inline-flex" title="學生基本資料">{profile.name ? `${profile.className} ${profile.seat} ${profile.name}` : "填寫基本資料"}</Link>
          <button className="btn btn-sm" onClick={() => setUi({ theme: ui.theme === "dark" ? "light" : "dark" })} aria-label="切換深淺色模式">{ui.theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}</button>
          <button className="btn btn-sm lg:hidden" onClick={() => setOpen(!open)} aria-label="開啟選單">{open ? <X size={14} /> : <Menu size={14} />}</button>
        </div>
      </div>
      {open && (
        <nav className="grid grid-cols-2 gap-1 border-t border-slate-200 p-2 lg:hidden dark:border-slate-800" aria-label="手機選單">
          {[...NAV, ["/profile", "基本資料"], ["/about", "關於與安全說明"]].map(([to, label]) => <NavLink key={to} to={to} className={({ isActive }) => "tab " + (isActive ? "tab-active" : "")}>{label}</NavLink>)}
        </nav>
      )}
    </header>
  );
}

function FirstVisit() {
  const { profile } = useStore();
  const [show, setShow] = useState(() => !profileSeen() && !profile.name);
  if (!show) return null;
  return (
    <div className="mx-auto mt-3 max-w-[1600px] px-3">
      <div className="note-info flex flex-wrap items-center gap-2">
        <span>歡迎使用！建議先填寫班級、座號、姓名，匯出作業時會自動帶入。所有資料只存在這台電腦的瀏覽器中。</span>
        <Link to="/profile" className="btn btn-sm btn-primary" onClick={() => { markProfileSeen(); setShow(false); }}>填寫基本資料</Link>
        <button className="btn btn-sm" onClick={() => { markProfileSeen(); setShow(false); }}>稍後再說</button>
      </div>
    </div>
  );
}

function Loading() { return <div className="p-10 text-center muted">載入中…</div>; }

export default function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <Header />
        <div className="hide-when-presenting"><FirstVisit /></div>
        <main className="mx-auto max-w-[1600px] px-3 py-4">
          <Suspense fallback={<Loading />}>
            <Routes>
              <Route path="/" element={<Navigate to="/home" replace />} />
              <Route path="/home" element={<Home />} />
              <Route path="/lessons" element={<Lessons />} />
              <Route path="/lesson/:id" element={<Lesson />} />
              <Route path="/lesson/:id/:step" element={<Lesson />} />
              <Route path="/practice/:id" element={<Practice />} />
              <Route path="/assignment" element={<Assignment />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/math-lab" element={<MathLab />} />
              <Route path="/math-lab/:key" element={<MathLab />} />
              <Route path="/python" element={<PythonBasics />} />
              <Route path="/python/:key" element={<PythonBasics />} />
              <Route path="/sorting-lab" element={<SortingLab />} />
              <Route path="/sort-lab" element={<SortLab />} />
              <Route path="/sort-lab/problem/:id" element={<SortLab />} />
              <Route path="/sort-lab/:stage" element={<SortLab />} />
              <Route path="/errors" element={<ErrorCenter />} />
              <Route path="/errors/:key" element={<ErrorCenter />} />
              <Route path="/teacher" element={<Teacher />} />
              <Route path="/about" element={<About />} />
              <Route path="*" element={<div className="card text-center"><p className="mb-3">找不到這個頁面。</p><Link className="btn btn-primary" to="/home">回首頁</Link></div>} />
            </Routes>
          </Suspense>
        </main>
        <footer className="site-footer no-print mx-auto max-w-[1600px] px-3 pb-6 text-xs muted">
          Python Code Lab 2.0・所有作答只存在你自己的瀏覽器；清除瀏覽器資料、使用無痕模式或換電腦都可能遺失進度，請定期到「作業中心」下載 Notebook 備份。・<Link className="underline" to="/about">安全與限制說明</Link>
        </footer>
      </HashRouter>
    </StoreProvider>
  );
}
