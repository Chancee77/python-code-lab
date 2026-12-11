import type { CaseResult, JudgeReport, LessonMeta, TestCase, Verdict } from "../types";
import { runner } from "./pythonRunner";
import { compareOutput, firstDiff } from "./judgeCompare";
import { diagnose } from "../utils/diagnose";

export function verdictOf(status: string): Verdict {
  switch (status) {
    case "syntax_error": return "Syntax Error";
    case "runtime_error": return "Runtime Error";
    case "timeout": return "Time Limit Exceeded";
    case "output_limit": return "Output Limit Exceeded";
    default: return "Runtime Error";
  }
}

export const VERDICT_ZH: Record<string, string> = {
  "Accepted": "通過",
  "Wrong Answer": "答案錯誤",
  "Runtime Error": "執行錯誤",
  "Syntax Error": "語法錯誤",
  "Time Limit Exceeded": "執行超時",
  "Output Limit Exceeded": "輸出過多",
  "Rule Violation": "違反題目限制",
};

export async function judge(
  meta: LessonMeta,
  cases: TestCase[],
  code: string,
  opts: { challenge: boolean; onProgress?: (done: number, total: number) => void },
): Promise<JudgeReport> {
  const results: CaseResult[] = [];
  let syntaxFail: CaseResult | null = null;
  for (let i = 0; i < cases.length; i++) {
    const c = cases[i];
    opts.onProgress?.(i, cases.length);
    if (syntaxFail) {
      results.push({ ...syntaxFail, index: i, name: c.name, input: c.input, expected: c.expected, hidden: c.hidden });
      continue;
    }
    const r = await runner.run(code, c.input, { timeoutMs: 4000, maxOut: 200000 });
    let verdict: Verdict;
    if (r.status === "ok") verdict = compareOutput(r.stdout, c.expected, meta.judgeMode) ? "Accepted" : "Wrong Answer";
    else if (r.status === "load_error") throw new Error(r.errorMessage || "Python 尚未載入");
    else verdict = verdictOf(r.status);
    const reasons = verdict === "Accepted" ? [] : diagnose({
      errorType: r.status === "ok" ? undefined : r.errorType,
      errorMessage: r.errorMessage,
      code,
      expected: r.status === "ok" ? c.expected : undefined,
      actual: r.status === "ok" ? r.stdout : undefined,
      stdin: c.input,
    });
    if (verdict === "Time Limit Exceeded") reasons.push("執行超過 4 秒被強制停止：檢查是否有無窮迴圈（while 條件永遠成立），或在等待永遠不會來的輸入。");
    if (verdict === "Output Limit Exceeded") reasons.push("輸出超過上限：可能是 print 放在迴圈裡且迴圈停不下來。");
    const res: CaseResult = {
      index: i, name: c.name, verdict, input: c.input, expected: c.expected,
      actual: r.stdout, stderr: r.stderr || r.errorMessage || "", hidden: c.hidden, timeMs: r.timeMs,
      diff: verdict === "Wrong Answer" ? firstDiff(r.stdout, c.expected, meta.judgeMode) : undefined,
      reasons,
    };
    results.push(res);
    if (verdict === "Syntax Error") syntaxFail = res;
  }
  opts.onProgress?.(cases.length, cases.length);
  const violations = meta.forbidFullPower ? await runner.checkPower(code).catch(() => []) : [];
  const passed = results.filter((r) => r.verdict === "Accepted").length;
  const firstBad = results.find((r) => r.verdict !== "Accepted");
  const overall: JudgeReport["overall"] = firstBad ? firstBad.verdict : violations.length ? "Rule Violation" : "Accepted";
  return {
    code, at: Date.now(), passed, total: cases.length,
    allPassed: passed === cases.length && violations.length === 0,
    overall, results, violations, challenge: opts.challenge,
  };
}
