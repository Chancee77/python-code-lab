// ===== 教師題庫資料（唯讀，不得寫入學生作答） =====
export type LessonId =
  | "01" | "02" | "03" | "04" | "05" | "06" | "07" | "08"
  | "09" | "10" | "11" | "12" | "13" | "14" | "15" | "16";

export type Difficulty = "入門" | "基礎" | "進階" | "挑戰";
export type JudgeMode = "strict" | "lines";

export interface Example { input: string; output: string }

export interface TestCase {
  name: string;
  input: string;
  expected: string;
  note: string;
  hidden: boolean;
}

/** 首頁、作業中心、Notebook 匯出都需要的資料：一次全部載入 */
export interface LessonMeta {
  id: LessonId;
  num: number;
  sourceId: string;          // 原始題庫編號
  title: string;
  unit: number;
  unitName: string;
  category: string;
  difficulty: Difficulty;
  estimatedTime: number;     // 分鐘
  programConcepts: string[];
  mathConcepts: string[];
  visualizationType: string;
  judgeMode: JudgeMode;
  forbidFullPower?: boolean; // 第 06、07 題
  originalDescription: string;
  inputSpecification: string;
  outputSpecification: string;
  constraints: string[];
  examples: Example[];
  source: string;            // 教材來源說明
}

export interface LineExplanation {
  line: number;              // 第幾行（1 起算）
  what: string;              // 這一行在做什麼
  syntax: string;            // 使用的語法
  vars?: string;             // 變數代表什麼
  why: string;               // 為什麼需要
  ifDeleted: string;
  ifChanged: string;
  pitfalls: string;
}

export type ErrorKind =
  | "SyntaxError" | "IndentationError" | "NameError" | "TypeError" | "ValueError"
  | "IndexError" | "KeyError" | "ZeroDivisionError" | "EOFError" | "AttributeError"
  | "邏輯錯誤" | "輸出格式錯誤" | "違反題目限制";

export interface CommonError {
  title: string;
  kind: ErrorKind;
  line: number;
  wrongCode: string;
  fixedCode: string;
  explanation: string;
  cause: string;
  avoid: string;
  sampleInput?: string; // 不給就用第一個範例
}

export type QuizKind = "single" | "tf" | "predict" | "fill" | "bug" | "order" | "math";
export interface QuizQuestion {
  id: string;
  kind: QuizKind;
  prompt: string;
  code?: string;
  options?: string[];
  /** single/tf/predict/bug：正確選項索引；fill/math：可接受答案；order：正確順序的程式行 */
  answer: number | string[];
  explanation: string;
}

export interface FlowNode {
  id: string;
  kind: "start" | "end" | "io" | "process" | "decision" | "loop";
  text: string;
  lines?: number[];          // 對應主要參考程式的行號（同步高亮用）
  col?: number;              // 版面欄位（0 = 主幹）
  sameRow?: boolean;         // 與上一個節點放在同一列
}
export interface FlowEdge { from: string; to: string; label?: string; route?: "left" | "right" | "down" }
export interface Flowchart { nodes: FlowNode[]; edges: FlowEdge[] }

export interface ReferenceCode {
  key: string;
  label: string;
  description: string;
  code: string;
}

export interface ConceptLink { label: string; to: string; kind: "math" | "python" }

export interface LessonContent {
  id: LessonId;
  plain: {
    known: string[];
    input: string;
    output: string;
    rules: string[];
    easyToMiss: string[];
  };
  scenario: { title: string; story: string };
  inputDemo: { text: string; pipeline: InputPipeline; note: string };
  concepts: ConceptLink[];
  algorithmSteps: string[];
  pseudocode: string;
  flow: Flowchart;
  referenceCodes: ReferenceCode[]; // 第 0 個是主要逐行講解的程式
  lineExplanations: LineExplanation[];
  advancedExplanation: string;
  commonErrors: CommonError[];
  hints: [string, string, string, string]; // 第 5 層固定為參考答案
  quizzes: QuizQuestion[];
  starterCode: string;               // 引導式練習骨架
  testCases: TestCase[];
  assignmentSettings: { defaultScore: number };
}

export type InputPipeline =
  | "oneLineInts" | "twoInts" | "oneInt" | "expression" | "digitString"
  | "floats" | "multiLineNames" | "multiLineRows";

// ===== 學生資料（只存在學生自己的瀏覽器） =====
export interface StudentProfile {
  className: string;
  seat: string;        // 字串，保留 01、02 前導零
  name: string;
  course: string;
  assignmentName: string;
}

export type RunStatus = "ok" | "runtime_error" | "syntax_error" | "timeout" | "output_limit" | "stopped" | "load_error";

export interface RunResult {
  status: RunStatus;
  stdout: string;
  stderr: string;
  errorType?: string;
  errorLine?: number;
  errorMessage?: string;
  traceback?: string;
  timeMs: number;
}

export interface RunRecord extends RunResult {
  code: string;
  input: string;
  at: number;
}

export type Verdict =
  | "Accepted" | "Wrong Answer" | "Runtime Error" | "Syntax Error"
  | "Time Limit Exceeded" | "Output Limit Exceeded";

export interface CaseResult {
  index: number;
  name: string;
  verdict: Verdict;
  input: string;
  expected: string;
  actual: string;
  stderr: string;
  hidden: boolean;
  timeMs: number;
  diff?: { line: number; col: number; expectedLine: string; actualLine: string };
  reasons: string[];
}

export interface PowerViolation { line: number; message: string }

export interface JudgeReport {
  code: string;
  at: number;
  passed: number;
  total: number;
  allPassed: boolean;
  overall: Verdict | "Rule Violation";
  results: CaseResult[];
  violations: PowerViolation[];
  challenge: boolean;
}

export interface Draft { code: string; at: number; source: string }

export interface LessonProgress {
  lessonId: LessonId;
  answerCode: string;       // 正式作業區（獨立實作）——唯一會匯出到作業 Notebook 的程式
  guidedCode: string;       // 引導式練習區
  followCode: string;       // 「跟著老師學」的練習區（不會匯出）
  customInput: string;
  lastRun?: RunRecord;      // 正式作業區最近一次執行
  judge?: JudgeReport;
  sectionsRead: string[];
  quiz: Record<string, boolean>;
  hintsShown: number;
  viewedAnswer: boolean;
  reflection: string;
  drafts: Draft[];
  codeUpdatedAt?: number;
  updatedAt?: number;
}

export interface AssignmentSettings {
  selected: LessonId[];
  scores: Partial<Record<LessonId, number>>;
  includeOutputs: boolean;
  includeRecord: boolean;
}

export interface UiSettings {
  theme: "light" | "dark";
  editorFontSize: number;
  teacherMode: boolean;
  challengeMode: boolean;
  projectorScale: number;
  reduceMotion?: boolean;   // 減少動態效果
  presenting?: boolean;     // 教師授課：隱藏導覽列等元件
}

export interface ActivityItem { lessonId?: LessonId; path: string; label: string; at: number }
