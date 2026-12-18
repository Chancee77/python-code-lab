import { isTeacherUnlocked } from "../services/teacherAuth";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { AssignmentSettings, LessonId, LessonProgress, StudentProfile, UiSettings } from "../types";
import { LESSON_IDS } from "../lessons/catalog";
import * as S from "../services/storageService";

type SaveState = "idle" | "saving" | "saved" | "error";

interface Store {
  loaded: boolean;
  progress: Record<LessonId, LessonProgress>;
  update: (id: LessonId, patch: Partial<LessonProgress> | ((p: LessonProgress) => Partial<LessonProgress>)) => void;
  replaceAll: (p: Record<LessonId, LessonProgress>) => void;
  saveState: SaveState;
  saveError: string;
  profile: StudentProfile;
  setProfile: (p: StudentProfile) => void;
  assignment: AssignmentSettings;
  setAssignment: (a: AssignmentSettings) => void;
  ui: UiSettings;
  setUi: (u: Partial<UiSettings>) => void;
  flush: () => Promise<void>;
}

const Ctx = createContext<Store | null>(null);

function emptyAll() {
  return Object.fromEntries(LESSON_IDS.map((id) => [id, S.emptyProgress(id)])) as Record<LessonId, LessonProgress>;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [loaded, setLoaded] = useState(false);
  const [progress, setProgress] = useState<Record<LessonId, LessonProgress>>(emptyAll);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [saveError, setSaveError] = useState("");
  const [profile, setProfileState] = useState(S.loadProfile);
  const [assignment, setAssignmentState] = useState(S.loadAssignment);
  // 教師模式需要在本分頁輸入過密碼才算開啟
  const [ui, setUiState] = useState(() => { const u = S.loadUi(); return isTeacherUnlocked() ? u : { ...u, teacherMode: false }; });
  const dirty = useRef(new Set<LessonId>());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef(progress);
  latest.current = progress;

  useEffect(() => {
    Promise.all(LESSON_IDS.map((id) => S.loadProgress(id)))
      .then((list) => { setProgress(Object.fromEntries(list.map((p) => [p.lessonId, p])) as Record<LessonId, LessonProgress>); })
      .catch((e) => { setSaveState("error"); setSaveError(String(e)); })
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", ui.theme === "dark");
    document.documentElement.style.setProperty("--projector-scale", String(ui.teacherMode ? ui.projectorScale : 1));
    document.documentElement.classList.toggle("reduce-motion", !!ui.reduceMotion);
    document.documentElement.classList.toggle("presenting", !!ui.presenting);
  }, [ui.theme, ui.teacherMode, ui.projectorScale, ui.reduceMotion, ui.presenting]);

  const flush = useCallback(async () => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    const ids = Array.from(dirty.current);
    dirty.current.clear();
    if (!ids.length) return;
    setSaveState("saving");
    try {
      await Promise.all(ids.map((id) => S.saveProgress(latest.current[id])));
      setSaveState("saved");
      setSaveError("");
    } catch (e: any) {
      ids.forEach((id) => dirty.current.add(id));
      setSaveState("error");
      setSaveError(String(e?.message ?? e));
    }
  }, []);

  useEffect(() => {
    const onHide = () => { flush(); };
    window.addEventListener("beforeunload", onHide);
    document.addEventListener("visibilitychange", onHide);
    return () => { window.removeEventListener("beforeunload", onHide); document.removeEventListener("visibilitychange", onHide); };
  }, [flush]);

  const update: Store["update"] = useCallback((id, patch) => {
    setProgress((prev) => {
      const cur = prev[id];
      const p = typeof patch === "function" ? patch(cur) : patch;
      const next = { ...cur, ...p, updatedAt: Date.now() };
      return { ...prev, [id]: next };
    });
    dirty.current.add(id);
    setSaveState("saving");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => { flush(); }, 800); // 延遲寫入，避免每次按鍵都寫入
  }, [flush]);

  const replaceAll = useCallback((p: Record<LessonId, LessonProgress>) => {
    setProgress(p);
    LESSON_IDS.forEach((id) => dirty.current.add(id));
    setTimeout(() => flush(), 0);
  }, [flush]);

  const value = useMemo<Store>(() => ({
    loaded, progress, update, replaceAll, saveState, saveError, flush,
    profile, setProfile: (p) => { setProfileState(p); S.saveProfile(p); },
    assignment, setAssignment: (a) => { setAssignmentState(a); S.saveAssignment(a); },
    ui, setUi: (u) => { setUiState((prev) => { const n = { ...prev, ...u }; S.saveUi(n); return n; }); },
  }), [loaded, progress, update, replaceAll, saveState, saveError, flush, profile, assignment, ui]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const c = useContext(Ctx);
  if (!c) throw new Error("StoreProvider missing");
  return c;
}
