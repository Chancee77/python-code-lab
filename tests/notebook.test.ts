import { describe, expect, it, afterAll } from "vitest";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { LESSONS } from "../src/lessons/catalog";
import { loadAllLessons } from "../src/lessons";
import { buildStudentNotebook, buildTeacherNotebook, notebookFileName, sanitizeFilePart, serializeNotebook, outputsFor, isStale } from "../src/services/notebookExporter";
import { parseNotebook } from "../src/services/notebookImporter";
import { emptyProgress } from "../src/services/storageService";
import type { LessonId, LessonProgress, StudentProfile } from "../src/types";
import { ROOT } from "./helpers";

const OUT = join(ROOT, "tests", "out");
mkdirSync(OUT, { recursive: true });
const written: string[] = [];
function save(name: string, nb: unknown) { const p = join(OUT, name); writeFileSync(p, serializeNotebook(nb as any)); written.push(p); }
afterAll(() => writeFileSync(join(OUT, "_index.json"), JSON.stringify(written.map((p) => p.split("/").pop()))));

const profile: StudentProfile = { className: "101", seat: "05", name: "王小明", course: "程式語言實作", assignmentName: "第二次段考練習" };
const at = new Date("2026-12-11T08:00:00Z");
function prog(over: Partial<Record<LessonId, Partial<LessonProgress>>> = {}) {
  const p = {} as Record<LessonId, LessonProgress>;
  for (const l of LESSONS) p[l.id] = { ...emptyProgress(l.id), ...(over[l.id] ?? {}) };
  return p;
}
const base = { profile, includeOutputs: false, includeRecord: true, assignmentName: profile.assignmentName, exportedAt: at };
const pick = (ids: LessonId[]) => LESSONS.filter((l) => ids.includes(l.id));
const codeCells = (nb: any) => nb.cells.filter((c: any) => c.cell_type === "code");

describe("Notebook 匯出（15 個情境）", () => {
  it("1. 單題、已作答：只含學生程式", () => {
    const nb = buildStudentNotebook({ ...base, lessons: pick(["13"]), progress: prog({ "13": { answerCode: "print('hi')\n", codeUpdatedAt: 1 } }), kind: "single", scores: { "13": 25 } });
    save("01_single.ipynb", nb);
    expect(nb.nbformat).toBe(4); expect(nb.nbformat_minor).toBe(5);
    expect(codeCells(nb)).toHaveLength(1); expect(codeCells(nb)[0].source.join("")).toBe("print('hi')\n");
  });
  it("2. 未作答 → 空白程式儲存格（不插入教師答案）", async () => {
    const all = await loadAllLessons();
    const nb = buildStudentNotebook({ ...base, lessons: LESSONS, progress: prog(), kind: "all" });
    save("02_all_empty.ipynb", nb);
    for (const c of codeCells(nb)) expect(c.source).toEqual([]);
    const text = JSON.stringify(nb);
    for (const l of all) expect(text.includes(JSON.stringify(l.referenceCodes[0].code).slice(1, -1))).toBe(false);
  });
  it("3. 預設作業 Q13～16，每題 25 分，總分 100", () => {
    // 範例學生作答：使用「其他寫法」檔案模擬學生自己寫的程式（第 16 題故意留白，示範未作答）
    const ans = (id: LessonId, f: string) => readFileSync(join(ROOT, "src", "lessons", `lesson${id}`, f), "utf8");
    const p = prog({
      "13": { answerCode: ans("13", "alt_count.py"), codeUpdatedAt: at.getTime(), reflection: "一開始忘了 counts.get 的預設值，出現 KeyError。" },
      "14": { answerCode: ans("14", "alt_sort.py"), codeUpdatedAt: at.getTime() },
      "15": { answerCode: ans("15", "solution.py").replace("names = []", "names = []  # 存放所有名字"), codeUpdatedAt: at.getTime() },
    });
    const nb = buildStudentNotebook({ ...base, lessons: pick(["13", "14", "15", "16"]), progress: p, kind: "selected", scores: { "13": 25, "14": 25, "15": 25, "16": 25 } });
    save("03_selected_13_16.ipynb", nb);
    mkdirSync(join(ROOT, "docs", "samples"), { recursive: true });
    writeFileSync(join(ROOT, "docs", "samples", "範例_101_05_王小明_第二次段考練習.ipynb"), serializeNotebook(nb));
    expect(nb.cells[0].source.join("")).toContain("作業總分：100 分");
    expect(nb.cells.filter((c: any) => c.source.join("").includes("作業配分：25 分"))).toHaveLength(4);
  });
  it("4. cell id 全部唯一，且符合 nbformat 規則", () => {
    const nb = buildStudentNotebook({ ...base, lessons: LESSONS, progress: prog(), kind: "all" });
    const ids = nb.cells.map((c: any) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-zA-Z0-9-_]{1,64}$/);
  });
  it("5. 空白作業不含任何作答與個資", () => {
    const nb = buildStudentNotebook({ ...base, lessons: pick(["13", "14"]), progress: prog({ "13": { answerCode: "secret()" } }), kind: "blank" });
    save("05_blank.ipynb", nb);
    expect(JSON.stringify(nb)).not.toContain("secret()");
    expect((nb.metadata as any).pythonCodeLab.profile).toBeUndefined();
  });
  it("6. 輸出：程式修改後的過期輸出不匯出", () => {
    const fresh: Partial<LessonProgress> = { answerCode: "print(1)", lastRun: { status: "ok", stdout: "1\n", stderr: "", timeMs: 1, code: "print(1)", input: "", at: 1 } };
    const stale: Partial<LessonProgress> = { answerCode: "print(2)", lastRun: { status: "ok", stdout: "1\n", stderr: "", timeMs: 1, code: "print(1)", input: "", at: 1 } };
    const p = prog({ "01": fresh, "02": stale });
    expect(isStale(p["01"])).toBe(false); expect(isStale(p["02"])).toBe(true);
    const nb = buildStudentNotebook({ ...base, includeOutputs: true, lessons: pick(["01", "02"]), progress: p, kind: "selected" });
    save("06_outputs.ipynb", nb);
    expect(codeCells(nb)[0].outputs).toHaveLength(1); expect(codeCells(nb)[1].outputs).toHaveLength(0);
  });
  it("7. 執行錯誤輸出為 error 型別", () => {
    const p = prog({ "03": { answerCode: "x", lastRun: { status: "runtime_error", stdout: "", stderr: "NameError", errorType: "NameError", errorMessage: "name 'x' is not defined", traceback: "Traceback...", timeMs: 1, code: "x", input: "", at: 1 } } });
    const o = outputsFor(p["03"]) as any[];
    expect(o.some((x) => x.output_type === "error" && x.ename === "NameError")).toBe(true);
    save("07_error_output.ipynb", buildStudentNotebook({ ...base, includeOutputs: true, lessons: pick(["03"]), progress: p, kind: "single" }));
  });
  it("8. 不勾選學習紀錄就沒有 record 儲存格", () => {
    const nb = buildStudentNotebook({ ...base, includeRecord: false, lessons: pick(["01"]), progress: prog({ "01": { answerCode: "pass" } }), kind: "single" });
    expect(nb.cells.some((c: any) => c.id.endsWith("-record"))).toBe(false);
  });
  it("9. 學習紀錄包含判題、提示與反思", () => {
    const p = prog({ "16": { answerCode: "pass", hintsShown: 5, viewedAnswer: true, reflection: "先比總分再比數學", judge: { code: "pass", at: 1, passed: 3, total: 8, allPassed: false, overall: "Wrong Answer", results: [], violations: [], challenge: false } } });
    const nb = buildStudentNotebook({ ...base, lessons: pick(["16"]), progress: p, kind: "single" });
    save("09_record.ipynb", nb);
    const rec = nb.cells.find((c: any) => c.id === "q16-record")!.source.join("");
    expect(rec).toContain("3 / 8"); expect(rec).toContain("先比總分再比數學");
  });
  it("10. 多行程式與特殊字元保持原樣", () => {
    const code = 'name = "王小明"\nprint(f"{name}：\\t✓")\n# 註解 </script>\n';
    const nb = buildStudentNotebook({ ...base, lessons: pick(["15"]), progress: prog({ "15": { answerCode: code } }), kind: "single" });
    save("10_unicode.ipynb", nb);
    expect(codeCells(nb)[0].source.join("")).toBe(code);
    expect(JSON.parse(serializeNotebook(nb)).cells.at(-2).source.join("")).toBe(code);
  });
  it("11. 檔名：班級_座號_姓名_作業名稱，保留座號前導零並移除非法字元", () => {
    expect(notebookFileName(profile, "第二次段考練習")).toBe("101_05_王小明_第二次段考練習.ipynb");
    expect(notebookFileName({ ...profile, name: "a/b:c*?" }, "作業 1")).toBe("101_05_abc_作業1.ipynb");
    expect(notebookFileName({ ...profile, className: "", seat: "", name: "" }, "")).toBe("未填班級_未填座號_未填姓名_Python課堂作業.ipynb");
    expect(sanitizeFilePart("..\\x<>|")).toBe("x");
  });
  it("12. 教師詳解版與學生作業明確區分", async () => {
    const all = await loadAllLessons();
    const nb = buildTeacherNotebook(LESSONS.map((m, i) => ({ meta: m, content: all[i] })), at);
    save("12_teacher.ipynb", nb);
    expect((nb.metadata as any).pythonCodeLab.role).toBe("teacher-solution");
    expect(parseNotebook(serializeNotebook(nb)).ok).toBe(false);
  });
  it("13. 匯入：本站 Notebook 依 metadata 自動對應題號", () => {
    const nb = buildStudentNotebook({ ...base, lessons: pick(["13", "14"]), progress: prog({ "13": { answerCode: "print(13)" }, "14": { answerCode: "print(14)" } }), kind: "selected" });
    const r = parseNotebook(serializeNotebook(nb));
    expect(r.ok && r.fromCodeLab).toBe(true);
    expect(r.cells.map((c) => [c.lessonId, c.code])).toEqual([["13", "print(13)"], ["14", "print(14)"]]);
    expect(r.profile?.seat).toBe("05");
  });
  it("14. 匯入：一般 Notebook 只給「建議」，不自動對應，也不讀取輸出", () => {
    const foreign = { nbformat: 4, nbformat_minor: 4, metadata: {}, cells: [
      { cell_type: "markdown", metadata: {}, source: "## 第 3 題 計算器" },
      { cell_type: "code", metadata: {}, source: ["print(1)\n"], outputs: [{ output_type: "display_data", data: { "text/html": "<script>alert(1)</script>" } }], execution_count: 1 },
    ] };
    const r = parseNotebook(JSON.stringify(foreign));
    expect(r.ok).toBe(true); expect(r.fromCodeLab).toBe(false);
    expect(r.cells[0].lessonId).toBeNull(); expect(r.cells[0].suggested).toBe("03");
    expect(JSON.stringify(r)).not.toContain("<script>");
  });
  it("15. 匯入：拒絕損壞、非 nbformat 4 與過大的檔案", () => {
    expect(parseNotebook("{not json").ok).toBe(false);
    expect(parseNotebook(JSON.stringify({ nbformat: 3, cells: [] })).ok).toBe(false);
    expect(parseNotebook(JSON.stringify({ hello: 1 })).ok).toBe(false);
    expect(parseNotebook("x".repeat(100), 50).ok).toBe(false);
  });
});

describe("排序實驗室：計數與排序實作 Notebook", () => {
  const SORT = "Python計數與排序實作";
  const four: LessonId[] = ["13", "14", "15", "16"];
  it("預設檔名 班級_座號_姓名_Python計數與排序實作.ipynb", () => {
    expect(notebookFileName(profile, SORT, "")).toBe("101_05_王小明_Python計數與排序實作.ipynb");
  });
  it("四題：含完整題目與學生程式，不含教師答案", async () => {
    const all = await loadAllLessons();
    const nb = buildStudentNotebook({ ...base, assignmentName: SORT, lessons: pick(four), progress: prog({ "16": { answerCode: "print(1)\n", codeUpdatedAt: 1 } }), kind: "selected" });
    save("sort_four.ipynb", nb);
    const text = JSON.stringify(nb);
    expect(text).toContain(SORT);
    for (const id of four) expect(text).toContain(LESSONS.find((l) => l.id === id)!.sourceId);
    expect(codeCells(nb)).toHaveLength(4);
    expect(codeCells(nb)[3].source.join("")).toBe("print(1)\n");
    for (const id of four) expect(text).not.toContain(JSON.stringify(all.find((c) => c.id === id)!.referenceCodes[0].code).slice(1, -1));
  });
  it("空白版本：程式儲存格全空、不含任何作答", () => {
    const nb = buildStudentNotebook({ ...base, assignmentName: SORT, lessons: pick(four), progress: prog({ "13": { answerCode: "print('secret')\n" } }), kind: "blank" });
    save("sort_blank.ipynb", nb);
    for (const c of codeCells(nb)) expect(c.source).toEqual([]);
    expect(JSON.stringify(nb)).not.toContain("secret");
  });
  it("匯出後可以再匯入（題號對應正確）", () => {
    const nb = buildStudentNotebook({ ...base, assignmentName: SORT, lessons: pick(["14"]), progress: prog({ "14": { answerCode: "print(2)\n", codeUpdatedAt: 1 } }), kind: "single" });
    const r: any = parseNotebook(serializeNotebook(nb));
    expect(JSON.stringify(r)).toContain("print(2)");
  });
});
