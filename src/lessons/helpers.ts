import type { LineExplanation, CommonError, QuizQuestion, FlowNode, FlowEdge, Flowchart, ErrorKind } from "../types";

export const L = (
  line: number, what: string, syntax: string, why: string,
  ifDeleted: string, ifChanged: string, pitfalls: string, vars?: string,
): LineExplanation => ({ line, what, syntax, why, ifDeleted, ifChanged, pitfalls, vars });

export const E = (
  title: string, kind: ErrorKind, line: number, wrongCode: string, fixedCode: string,
  explanation: string, cause: string, avoid: string, sampleInput?: string,
): CommonError => ({ title, kind, line, wrongCode: wrongCode.replace(/^\n/, ""), fixedCode: fixedCode.replace(/^\n/, ""), explanation, cause, avoid, sampleInput });

export const single = (id: string, prompt: string, options: string[], answer: number, explanation: string, code?: string): QuizQuestion =>
  ({ id, kind: "single", prompt, options, answer, explanation, code });
export const tf = (id: string, prompt: string, answer: boolean, explanation: string, code?: string): QuizQuestion =>
  ({ id, kind: "tf", prompt, options: ["正確（○）", "錯誤（✕）"], answer: answer ? 0 : 1, explanation, code });
export const predict = (id: string, prompt: string, code: string, options: string[], answer: number, explanation: string): QuizQuestion =>
  ({ id, kind: "predict", prompt, code, options, answer, explanation });
export const fill = (id: string, prompt: string, code: string, answers: string[], explanation: string): QuizQuestion =>
  ({ id, kind: "fill", prompt, code, answer: answers, explanation });
export const bug = (id: string, prompt: string, code: string, options: string[], answer: number, explanation: string): QuizQuestion =>
  ({ id, kind: "bug", prompt, code, options, answer, explanation });
export const order = (id: string, prompt: string, lines: string[], explanation: string): QuizQuestion =>
  ({ id, kind: "order", prompt, answer: lines, explanation });
export const mathq = (id: string, prompt: string, answers: string[], explanation: string): QuizQuestion =>
  ({ id, kind: "math", prompt, answer: answers, explanation });

type N = [string, FlowNode["kind"], string, number[]?, Partial<FlowNode>?];
export function flow(nodes: N[], edges: [string, string, string?, FlowEdge["route"]?][]): Flowchart {
  return {
    nodes: nodes.map(([id, kind, text, lines, extra]) => ({ id, kind, text, lines, ...(extra ?? {}) })),
    edges: edges.map(([from, to, label, route]) => ({ from, to, label, route })),
  };
}
