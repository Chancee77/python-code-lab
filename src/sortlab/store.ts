// 排序實驗室的學習紀錄：只存在學生自己的瀏覽器（localStorage，前綴 pcl2: 會被「清除本機資料」一併清除）。
// 四題實作的程式碼沿用原本第 13～16 題的作答紀錄（IndexedDB），不另外複製，因此原有作答不需要搬移。
import { useSyncExternalStore } from "react";
import type { LessonId } from "../types";

export const SORTLAB_VERSION = 1;
const KEY = "pcl2:sortlab";

export interface SortLabState {
  version: number;
  visited: string[];                     // 看過的階段 id
  conceptSeen: Record<string, number>;   // 每張概念卡看到第幾步（0～8）
  quiz: Record<string, boolean>;         // 答對過的小測驗
  tasks: Record<string, boolean>;        // 完成的實作練習
  code: Record<string, string>;          // 練習區程式（非正式作業）
  level1: Record<string, boolean>;       // 四題 Level 1 活動完成狀態
  teacherPicks: LessonId[];              // 教師指定本節課練習題
  hideAnswers: boolean;                  // 教師模式：暫時隱藏答案
}

export const defaultSortLab: SortLabState = {
  version: SORTLAB_VERSION, visited: [], conceptSeen: {}, quiz: {}, tasks: {}, code: {}, level1: {},
  teacherPicks: ["13", "14", "15", "16"], hideAnswers: false,
};

/** 讀取並遷移舊版資料（未來版本變更時在這裡轉換欄位） */
export function migrate(raw: unknown): SortLabState {
  if (!raw || typeof raw !== "object") return { ...defaultSortLab };
  const r = raw as Partial<SortLabState>;
  return { ...defaultSortLab, ...r, version: SORTLAB_VERSION };
}

function load(): SortLabState {
  try { return migrate(JSON.parse(localStorage.getItem(KEY) || "null")); } catch { return { ...defaultSortLab }; }
}

let state: SortLabState = typeof localStorage === "undefined" ? { ...defaultSortLab } : load();
const subs = new Set<() => void>();
function set(patch: Partial<SortLabState>) {
  state = { ...state, ...patch };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* 空間不足時仍保留在記憶體 */ }
  subs.forEach((f) => f());
}
if (typeof window !== "undefined") window.addEventListener("storage", (e) => { if (e.key === KEY) { state = load(); subs.forEach((f) => f()); } });

export function useSortLab() {
  const lab = useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => state);
  return { lab, mark: set };
}
