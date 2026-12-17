// 學生資料只存在自己的瀏覽器：IndexedDB（程式碼、執行紀錄、作業草稿）＋ localStorage（設定、基本資料）。
import type { ActivityItem, AssignmentSettings, LessonId, LessonProgress, StudentProfile, UiSettings } from "../types";

const DB_NAME = "python-code-lab-2";
const STORE = "kv";
const LS_PREFIX = "pcl2:";

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDb(): Promise<IDBDatabase | null> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    try {
      if (typeof indexedDB === "undefined") return resolve(null);
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => { req.result.createObjectStore(STORE); };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch { resolve(null); }
  });
  return dbPromise;
}

async function idbGet<T>(key: string): Promise<T | undefined> {
  const db = await openDb();
  if (!db) {
    const v = localStorage.getItem(LS_PREFIX + "idb:" + key);
    return v ? JSON.parse(v) : undefined;
  }
  return new Promise((res, rej) => {
    const tx = db.transaction(STORE, "readonly");
    const r = tx.objectStore(STORE).get(key);
    r.onsuccess = () => res(r.result as T | undefined);
    r.onerror = () => rej(r.error);
  });
}

async function idbSet(key: string, value: unknown): Promise<void> {
  const db = await openDb();
  if (!db) { localStorage.setItem(LS_PREFIX + "idb:" + key, JSON.stringify(value)); return; }
  return new Promise((res, rej) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(value, key);
    tx.oncomplete = () => res();
    tx.onerror = () => rej(tx.error);
    tx.onabort = () => rej(tx.error);
  });
}

async function idbClear(): Promise<void> {
  const db = await openDb();
  if (db) {
    await new Promise<void>((res, rej) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).clear();
      tx.oncomplete = () => res();
      tx.onerror = () => rej(tx.error);
    });
  }
}

export function emptyProgress(id: LessonId): LessonProgress {
  return {
    lessonId: id, answerCode: "", guidedCode: "", followCode: "", customInput: "",
    sectionsRead: [], quiz: {}, hintsShown: 0, viewedAnswer: false, reflection: "", drafts: [],
  };
}

export async function loadProgress(id: LessonId): Promise<LessonProgress> {
  const v = await idbGet<LessonProgress>("lesson:" + id);
  return { ...emptyProgress(id), ...(v ?? {}) };
}

export async function saveProgress(p: LessonProgress): Promise<void> {
  await idbSet("lesson:" + p.lessonId, p);
}

function lsGet<T>(k: string, def: T): T {
  try {
    const v = localStorage.getItem(LS_PREFIX + k);
    return v ? { ...def, ...JSON.parse(v) } : def;
  } catch { return def; }
}
function lsSet(k: string, v: unknown) { localStorage.setItem(LS_PREFIX + k, JSON.stringify(v)); }

export const defaultProfile: StudentProfile = { className: "", seat: "", name: "", course: "程式語言實作", assignmentName: "" };
export const loadProfile = () => lsGet<StudentProfile>("profile", defaultProfile);
export const saveProfile = (p: StudentProfile) => lsSet("profile", p);

export const defaultAssignment: AssignmentSettings = {
  selected: ["13", "14", "15", "16"],
  scores: { "13": 25, "14": 25, "15": 25, "16": 25 },
  includeOutputs: false,
  includeRecord: true,
};
export const loadAssignment = () => lsGet<AssignmentSettings>("assignment", defaultAssignment);
export const saveAssignment = (a: AssignmentSettings) => lsSet("assignment", a);

export const defaultUi: UiSettings = { theme: "light", editorFontSize: 15, teacherMode: false, challengeMode: false, projectorScale: 1, reduceMotion: false, presenting: false };
export const loadUi = () => lsGet<UiSettings>("ui", defaultUi);
export const saveUi = (u: UiSettings) => lsSet("ui", u);

export function loadActivity(): ActivityItem[] {
  try { return JSON.parse(localStorage.getItem(LS_PREFIX + "activity") || "[]"); } catch { return []; }
}
export function pushActivity(a: ActivityItem) {
  const list = loadActivity().filter((x) => x.path !== a.path);
  list.unshift(a);
  localStorage.setItem(LS_PREFIX + "activity", JSON.stringify(list.slice(0, 12)));
}

export function profileSeen() { return localStorage.getItem(LS_PREFIX + "profileSeen") === "1"; }
export function markProfileSeen() { localStorage.setItem(LS_PREFIX + "profileSeen", "1"); }

/** 清除本機全部學習資料（共用電腦用） */
export async function clearAllLocalData() {
  await idbClear();
  Object.keys(localStorage).filter((k) => k.startsWith(LS_PREFIX)).forEach((k) => localStorage.removeItem(k));
}
