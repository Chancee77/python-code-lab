// 產生符合 nbformat 4.5 的 Jupyter Notebook（純函式，方便測試）。
import type { LessonMeta, LessonProgress, StudentProfile, LessonContent, LessonId } from "../types";

export const BANK_VERSION = "2026.12-16q";
export const APP_NAME = "Python Code Lab 2.0";

export interface NbCell {
  cell_type: "markdown" | "code";
  id: string;
  metadata: Record<string, unknown>;
  source: string[];
  execution_count?: number | null;
  outputs?: unknown[];
}
export interface Notebook {
  cells: NbCell[];
  metadata: Record<string, unknown>;
  nbformat: 4;
  nbformat_minor: 5;
}

/** 將字串轉成 nbformat 的 source 陣列：每行保留 \n，最後一行不加 */
export function toSource(text: string): string[] {
  if (!text) return [];
  const t = text.replace(/\r\n/g, "\n");
  const parts = t.split("\n");
  return parts.map((p, i) => (i < parts.length - 1 ? p + "\n" : p)).filter((p, i, arr) => !(i === arr.length - 1 && p === ""));
}

function md(id: string, text: string, metadata: Record<string, unknown> = {}): NbCell {
  return { cell_type: "markdown", id, metadata, source: toSource(text) };
}

function fence(s: string) {
  return "```text\n" + s.replace(/\n+$/, "") + "\n```";
}

export function problemMarkdown(meta: LessonMeta, score?: number) {
  const ex = meta.examples.map((e, i) =>
    `**範例輸入${meta.examples.length > 1 ? " " + (i + 1) : ""}**\n\n${fence(e.input)}\n\n**範例輸出${meta.examples.length > 1 ? " " + (i + 1) : ""}**\n\n${fence(e.output)}`,
  ).join("\n\n");
  return [
    `## 第${meta.id}題：${meta.title}${meta.sourceId.startsWith("b") ? `（${meta.sourceId}）` : ""}`,
    score !== undefined ? `**作業配分：${score} 分**` : "",
    `**題目說明**\n\n${meta.originalDescription}`,
    `**輸入說明**\n\n${meta.inputSpecification}`,
    `**輸出說明**\n\n${meta.outputSpecification}`,
    ex,
  ].filter(Boolean).join("\n\n");
}

export function isStale(p: LessonProgress) {
  return !!p.lastRun && p.lastRun.code !== p.answerCode;
}

const STATUS_ZH: Record<string, string> = {
  ok: "執行成功", runtime_error: "執行錯誤", syntax_error: "語法錯誤", timeout: "執行超時",
  output_limit: "輸出過多", stopped: "已停止", load_error: "環境載入失敗",
};

function streamLines(text: string) { return toSource(text.endsWith("\n") || !text ? text : text + "\n"); }

export function outputsFor(p: LessonProgress): unknown[] {
  const r = p.lastRun;
  if (!r || isStale(p)) return [];
  const outs: unknown[] = [];
  if (r.stdout) outs.push({ output_type: "stream", name: "stdout", text: streamLines(r.stdout) });
  if (r.status === "runtime_error" || r.status === "syntax_error") {
    outs.push({
      output_type: "error",
      ename: r.errorType || "Error",
      evalue: r.errorMessage || "",
      traceback: (r.traceback || "").split("\n").filter((x) => x !== ""),
    });
  } else if (r.status === "timeout" || r.status === "output_limit") {
    outs.push({ output_type: "stream", name: "stderr", text: streamLines(r.errorMessage || STATUS_ZH[r.status]) });
  }
  return outs;
}

function fmtTime(ts?: number) {
  if (!ts) return "—";
  const d = new Date(ts);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function recordMarkdown(meta: LessonMeta, p: LessonProgress) {
  const lines = [`### 第${meta.id}題 作答紀錄`];
  if (!p.answerCode.trim()) lines.push("- 尚未作答");
  if (p.lastRun) {
    lines.push(`- 最近一次測試輸入：`, "", fence(p.lastRun.input || "（無輸入）"), "");
    lines.push(`- 最近一次執行狀態：${STATUS_ZH[p.lastRun.status] ?? p.lastRun.status}（${fmtTime(p.lastRun.at)}）`);
    if (isStale(p)) lines.push("- ⚠️ 注意：程式在最近一次執行後又被修改，執行結果已過期，請重新執行。");
  } else if (p.answerCode.trim()) {
    lines.push("- 最近一次執行狀態：尚未在網站上執行");
  }
  if (p.judge) {
    const judgeStale = p.judge.code !== p.answerCode;
    lines.push(`- 網站測資通過情況：${p.judge.passed} / ${p.judge.total}${p.judge.violations.length ? "（違反「不可直接計算完整次方」限制）" : ""}${judgeStale ? "（判題後程式已修改，結果已過期）" : ""}`);
  } else lines.push("- 網站測資通過情況：尚未提交判題");
  lines.push(`- 學生自我反思：${p.reflection.trim() ? "\n\n" + p.reflection.trim() : "（未填寫）"}`);
  lines.push("", "> 測資通過率是練習回饋，不等於教師正式評定的成績。");
  return lines.join("\n");
}

export interface StudentNbOptions {
  profile: StudentProfile;
  lessons: LessonMeta[];
  progress: Partial<Record<LessonId, LessonProgress>>;
  scores?: Partial<Record<LessonId, number>>;
  includeOutputs: boolean;
  includeRecord: boolean;
  assignmentName: string;
  exportedAt: Date;
  kind: "single" | "selected" | "all" | "blank";
}

export function buildStudentNotebook(o: StudentNbOptions): Notebook {
  const answered = o.lessons.filter((l) => (o.progress[l.id]?.answerCode ?? "").trim() !== "").length;
  const total = o.lessons.reduce((s, l) => s + (o.scores?.[l.id] ?? 0), 0);
  const header = [
    `# ${o.profile.course || "Python 程式語言實作"}｜課堂作業`,
    "",
    `- 班級：${o.profile.className || "（未填寫）"}`,
    `- 座號：${o.profile.seat || "（未填寫）"}`,
    `- 姓名：${o.profile.name || "（未填寫）"}`,
    `- 作業名稱：${o.assignmentName || "Python課堂作業"}`,
    `- 匯出日期：${fmtTime(o.exportedAt.getTime())}`,
    `- 指定題目數量：${o.lessons.length}`,
    `- 已作答題數：${o.kind === "blank" ? 0 : answered}`,
    total > 0 ? `- 作業總分：${total} 分` : null,
    `- 網站名稱：${APP_NAME}`,
    "",
    "> 下方每一題的程式碼儲存格只包含學生自己撰寫的程式。請在 Jupyter / Colab 中重新執行確認結果。",
  ].filter((x) => x !== null).join("\n");
  const cells: NbCell[] = [md("assignment-header", header, { pythonCodeLab: { role: "header" } })];
  for (const l of o.lessons) {
    const p = o.kind === "blank" ? undefined : o.progress[l.id];
    const code = p?.answerCode ?? "";
    cells.push(md(`q${l.id}-problem`, problemMarkdown(l, o.scores?.[l.id]), { pythonCodeLab: { lessonId: l.id, role: "problem" } }));
    cells.push({
      cell_type: "code",
      id: `q${l.id}-answer`,
      execution_count: null,
      metadata: { pythonCodeLab: { lessonId: l.id, role: "student-answer", source: "student", updatedAt: p?.codeUpdatedAt ?? null } },
      outputs: o.includeOutputs && p ? outputsFor(p) : [],
      source: toSource(code),
    });
    if (o.includeRecord && p) {
      cells.push(md(`q${l.id}-record`, recordMarkdown(l, p), { pythonCodeLab: { lessonId: l.id, role: "record" } }));
    }
  }
  return {
    cells,
    metadata: {
      kernelspec: { display_name: "Python 3", language: "python", name: "python3" },
      language_info: { name: "python" },
      pythonCodeLab: {
        app: APP_NAME, bankVersion: BANK_VERSION, kind: o.kind, role: "student-assignment",
        assignmentName: o.assignmentName, exportedAt: o.exportedAt.toISOString(),
        lessonIds: o.lessons.map((l) => l.id),
        profile: o.kind === "blank" ? undefined : { className: o.profile.className, seat: o.profile.seat, name: o.profile.name },
      },
    },
    nbformat: 4,
    nbformat_minor: 5,
  };
}

/** 教師詳解版（與學生作業明確區分） */
export function buildTeacherNotebook(lessons: { meta: LessonMeta; content: LessonContent }[], exportedAt: Date): Notebook {
  const cells: NbCell[] = [md("teacher-header", [
    `# 【教師詳解版】${APP_NAME}`,
    "",
    `> ⚠️ 本檔案包含完整參考答案，請勿當作學生作業繳交。匯出日期：${fmtTime(exportedAt.getTime())}`,
  ].join("\n"), { pythonCodeLab: { role: "teacher-header" } })];
  for (const { meta, content } of lessons) {
    const id = meta.id;
    cells.push(md(`t${id}-problem`, problemMarkdown(meta), { pythonCodeLab: { lessonId: id, role: "teacher-problem" } }));
    cells.push(md(`t${id}-algo`, [
      "### 解題步驟",
      ...content.algorithmSteps.map((s, i) => `${i + 1}. ${s}`),
      "",
      "### 數學／程式觀念",
      content.advancedExplanation,
    ].join("\n"), { pythonCodeLab: { lessonId: id, role: "teacher-explanation" } }));
    content.referenceCodes.forEach((rc, k) => {
      cells.push(md(`t${id}-ref${k}-title`, `### 參考答案：${rc.label}\n\n${rc.description}`, {}));
      cells.push({ cell_type: "code", id: `t${id}-ref${k}`, execution_count: null, metadata: { pythonCodeLab: { lessonId: id, role: "teacher-solution" } }, outputs: [], source: toSource(rc.code) });
    });
    const main = content.referenceCodes[0].code.split("\n");
    cells.push(md(`t${id}-lines`, ["### 逐行說明", ...content.lineExplanations.map((e) => `- **第 ${e.line} 行** \`${(main[e.line - 1] ?? "").trim()}\`：${e.what}（為什麼：${e.why}）`)].join("\n"), {}));
    cells.push(md(`t${id}-errors`, ["### 常見錯誤", ...content.commonErrors.map((e) => `- **${e.title}**（${e.kind}）：${e.explanation} 修正：${e.cause}`)].join("\n"), {}));
    cells.push(md(`t${id}-tests`, ["### 測資", ...content.testCases.map((t) => `- ${t.name}${t.note ? "（" + t.note + "）" : ""}\n\n${fence(t.input)}\n\n預期輸出：\n\n${fence(t.expected)}`)].join("\n"), {}));
  }
  return {
    cells,
    metadata: {
      kernelspec: { display_name: "Python 3", language: "python", name: "python3" },
      language_info: { name: "python" },
      pythonCodeLab: { app: APP_NAME, bankVersion: BANK_VERSION, role: "teacher-solution", exportedAt: exportedAt.toISOString() },
    },
    nbformat: 4,
    nbformat_minor: 5,
  };
}

export function sanitizeFilePart(s: string) {
  return s.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "").replace(/\s+/g, "").replace(/^\.+/, "").slice(0, 40);
}

export function notebookFileName(p: StudentProfile, assignmentName: string, suffix = "") {
  const parts = [
    sanitizeFilePart(p.className) || "未填班級",
    sanitizeFilePart(p.seat) || "未填座號",
    sanitizeFilePart(p.name) || "未填姓名",
    sanitizeFilePart(assignmentName) || "Python課堂作業",
  ];
  return parts.join("_") + (suffix ? "_" + sanitizeFilePart(suffix) : "") + ".ipynb";
}

export function serializeNotebook(nb: Notebook) {
  return JSON.stringify(nb, null, 1) + "\n";
}

/** 使用 Blob + Object URL 下載，完成後釋放 URL */
export function downloadNotebook(nb: Notebook, filename: string) {
  const blob = new Blob([serializeNotebook(nb)], { type: "application/x-ipynb+json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
