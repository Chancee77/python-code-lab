// 教師模式密碼。
// 注意：這是純前端網站，密碼只能避免學生「不小心」打開教師模式。
// 網站程式碼與參考答案都是公開下載的，懂技術的人仍可繞過，這不是真正的保密。
// 這裡只存放加鹽後的 SHA-256 雜湊，不存放密碼原文。
export const TEACHER_HASH = "e40994ccfe801c5aba065a9f5b908ce981739d422fc462c06cbbebd8f7a0181e";
const SALT = "pcl2-teacher:";
const KEY = "pcl2-teacher-unlocked";

export async function hashPassword(pwd: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(SALT + pwd));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function checkTeacherPassword(pwd: string): Promise<boolean> {
  return (await hashPassword(pwd.trim())) === TEACHER_HASH;
}

/** 解鎖只在這個分頁有效（sessionStorage），關閉分頁或瀏覽器後需要重新輸入密碼 */
export function isTeacherUnlocked(): boolean {
  try { return sessionStorage.getItem(KEY) === "1"; } catch { return false; }
}
export function setTeacherUnlocked(v: boolean) {
  try { if (v) sessionStorage.setItem(KEY, "1"); else sessionStorage.removeItem(KEY); } catch { /* 無法使用 sessionStorage 時只在記憶體中有效 */ }
}
