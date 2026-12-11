// 每題教學內容延遲載入（不一次載入 16 題的資料與動畫）
import type { LessonContent, LessonId } from "../types";

const loaders: Record<LessonId, () => Promise<{ default: LessonContent }>> = {
  "01": () => import("./lesson01"), "02": () => import("./lesson02"), "03": () => import("./lesson03"), "04": () => import("./lesson04"),
  "05": () => import("./lesson05"), "06": () => import("./lesson06"), "07": () => import("./lesson07"), "08": () => import("./lesson08"),
  "09": () => import("./lesson09"), "10": () => import("./lesson10"), "11": () => import("./lesson11"), "12": () => import("./lesson12"),
  "13": () => import("./lesson13"), "14": () => import("./lesson14"), "15": () => import("./lesson15"), "16": () => import("./lesson16"),
};

const cache = new Map<LessonId, LessonContent>();
export async function loadLesson(id: LessonId): Promise<LessonContent> {
  const c = cache.get(id);
  if (c) return c;
  const m = await loaders[id]();
  cache.set(id, m.default);
  return m.default;
}
export async function loadAllLessons(): Promise<LessonContent[]> {
  return Promise.all((Object.keys(loaders) as LessonId[]).map(loadLesson));
}
