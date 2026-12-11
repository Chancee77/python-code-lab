// 匯入 .ipynb：只讀取程式碼文字，絕不執行、絕不渲染其中的 HTML／JavaScript 輸出。
import type { LessonId } from "../types";

export interface ImportedCell {
  index: number;
  code: string;
  lessonId: LessonId | null;       // 由 Python Code Lab metadata 得到（可信對應）
  suggested: LessonId | null;      // 由前一個 Markdown 標題推測（僅供建議，需學生確認）
  heading: string;
}

export interface ImportResult {
  ok: boolean;
  error?: string;
  fromCodeLab: boolean;
  assignmentName?: string;
  profile?: { className?: string; seat?: string; name?: string };
  cells: ImportedCell[];
}

const IDS = new Set(["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12", "13", "14", "15", "16"]);

function srcText(s: unknown): string {
  if (Array.isArray(s)) return s.map(String).join("");
  if (typeof s === "string") return s;
  return "";
}

export function parseNotebook(text: string, maxBytes = 5_000_000): ImportResult {
  if (text.length > maxBytes) return { ok: false, error: "檔案太大（超過 5 MB），請確認是否為作業 Notebook。", fromCodeLab: false, cells: [] };
  let nb: any;
  try { nb = JSON.parse(text); } catch { return { ok: false, error: "這不是有效的 .ipynb（JSON 格式錯誤）。", fromCodeLab: false, cells: [] }; }
  if (!nb || typeof nb !== "object" || !Array.isArray(nb.cells)) return { ok: false, error: "找不到 cells，這可能不是 Jupyter Notebook。", fromCodeLab: false, cells: [] };
  if (nb.nbformat !== 4) return { ok: false, error: `只支援 nbformat 4（此檔案為 ${nb.nbformat}）。`, fromCodeLab: false, cells: [] };
  const meta = nb.metadata?.pythonCodeLab;
  const fromCodeLab = !!meta && typeof meta === "object";
  if (meta?.role === "teacher-solution") return { ok: false, error: "這是教師詳解版 Notebook，不能匯入成學生作答。", fromCodeLab: true, cells: [] };
  const cells: ImportedCell[] = [];
  let lastHeading = "";
  nb.cells.forEach((c: any, index: number) => {
    if (!c || typeof c !== "object") return;
    if (c.cell_type === "markdown") {
      const t = srcText(c.source);
      const h = t.split("\n").find((l) => /^#{1,4}\s/.test(l));
      if (h) lastHeading = h.replace(/^#+\s*/, "").slice(0, 80);
      return;
    }
    if (c.cell_type !== "code") return;
    const code = srcText(c.source);
    const m = c.metadata?.pythonCodeLab;
    let lessonId: LessonId | null = null;
    if (m && IDS.has(String(m.lessonId)) && (m.role === "student-answer" || m.role === undefined)) lessonId = String(m.lessonId) as LessonId;
    let suggested: LessonId | null = null;
    const hm = lastHeading.match(/第\s*0?(\d{1,2})\s*題/);
    if (hm) {
      const id = hm[1].padStart(2, "0");
      if (IDS.has(id)) suggested = id as LessonId;
    }
    cells.push({ index, code, lessonId, suggested, heading: lastHeading });
  });
  return {
    ok: true, fromCodeLab, cells,
    assignmentName: typeof meta?.assignmentName === "string" ? meta.assignmentName : undefined,
    profile: meta?.profile && typeof meta.profile === "object" ? {
      className: String(meta.profile.className ?? ""), seat: String(meta.profile.seat ?? ""), name: String(meta.profile.name ?? ""),
    } : undefined,
  };
}
