import type { LessonMeta, LessonProgress } from "../types";

export const READ_STEPS = ["problem", "scenario", "input", "concepts", "manual", "algorithm", "lines", "trace", "errors", "quiz", "guided", "practice"] as const;

export function lessonStatus(meta: LessonMeta, p: LessonProgress, quizTotal?: number) {
  const readCount = p.sectionsRead.length;
  const tutorialDone = readCount >= 8;
  const quizAnswered = Object.keys(p.quiz).length;
  const quizCorrect = Object.values(p.quiz).filter(Boolean).length;
  const quizDone = quizTotal ? quizCorrect >= Math.min(5, quizTotal) : quizCorrect >= 5;
  const written = p.answerCode.trim().length > 0;
  const ran = !!p.lastRun;
  const judgeFresh = !!p.judge && p.judge.code === p.answerCode;
  const allPassed = judgeFresh && !!p.judge?.allPassed;
  return { readCount, tutorialDone, quizAnswered, quizCorrect, quizDone, written, ran, judgeFresh, allPassed, passed: p.judge?.passed ?? 0, total: p.judge?.total ?? 0 };
}

export function fmtTime(ts?: number) {
  if (!ts) return "—";
  const d = new Date(ts);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getMonth() + 1}/${d.getDate()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
