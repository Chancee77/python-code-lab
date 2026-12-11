import type { LessonContent, TestCase } from "../../types";
import { L, E, single, tf, predict, fill, bug, flow } from "../helpers";
import solution from "./solution.py?raw";
import tests from "./tests.json";

const lesson: LessonContent = {
  id: "10",
  plain: {
    known: ["N 個成績（0～100）", "及格門檻 M（0～100）"],
    input: "同一行：N、N 個成績、最後一個是門檻 M。",
    output: "「達到或超過門檻」人數與「低於門檻」人數，空格分隔。",
    rules: ["成績 ≥ M 算達標。", "成績 < M 算未達標。"],
    easyToMiss: ["最後一個數字是門檻，不是成績。", "剛好等於門檻算達標（>=）。", "兩個人數加起來等於 N。"],
  },
  scenario: { title: "段考成績分組", story: "老師把考卷一張張分成兩疊：達到及格門檻的放左邊，沒達到的放右邊。剛好考 60 分、門檻也是 60 的同學，要放在「達標」那一疊。" },
  inputDemo: { text: "6 60 85 40 60 92 59 60", pipeline: "oneLineInts", note: "data[0]=N，data[1:N+1] 是成績，data[-1] 是門檻。" },
  concepts: [
    { label: "大小比較與不等式", to: "/math-lab/compare", kind: "math" },
    { label: "數線", to: "/math-lab/number-line", kind: "math" },
    { label: "切片 data[1:N+1]", to: "/python/slice", kind: "python" },
    { label: "負索引 data[-1]", to: "/python/neg-index", kind: "python" },
    { label: "if / else", to: "/python/if", kind: "python" },
  ],
  algorithmSteps: ["讀入 data。", "N = data[0]、scores = data[1:N+1]、M = data[-1]。", "passed、failed 都從 0 開始。", "逐一檢查成績：≥ M 則 passed+1，否則 failed+1。", "印出 passed failed。"],
  pseudocode: "讀入 data\nN ← data[0]；scores ← data[1 … N]；M ← 最後一個數字\npassed ← 0，failed ← 0\n對每個 score：\n    如果 score ≥ M：passed ← passed + 1\n    否則：failed ← failed + 1\n印出 passed, failed",
  flow: flow([["s", "start", "開始"], ["in", "io", "讀入 data", [1]], ["sp", "process", "N, scores, M", [3, 4, 5]], ["init", "process", "passed=0, failed=0", [7, 8]], ["lp", "loop", "還有下一個 score？", [9]],
    ["d", "decision", "score >= M ？", [10]], ["a", "process", "passed += 1", [11]], ["b", "process", "failed += 1", [12, 13], { col: 1, sameRow: true }], ["o", "io", "印出 passed failed", [15]], ["e", "end", "結束"]],
    [["s", "in"], ["in", "sp"], ["sp", "init"], ["init", "lp"], ["lp", "d", "是"], ["d", "a", "是"], ["d", "b", "否"], ["a", "lp", "", "left"], ["b", "lp", "", "left"], ["lp", "o", "否", "right"], ["o", "e"]]),
  referenceCodes: [{ key: "main", label: "計數器（教學版）", description: "兩個計數器分別累加。", code: solution }],
  lineExplanations: [
    L(1, "讀入整行整數。", "list(map(int, …))。", "取得全部資料。", "—", "—", "—", "data=[6,60,85,40,60,92,59,60]。"),
    L(3, "人數 N。", "data[0]。", "決定成績範圍。", "—", "—", "—", "N=6。"),
    L(4, "取索引 1 到 N 的成績。", "切片 data[1:N+1]（不含 N+1）。", "排除前面的 N 與最後的 M。", "scores 不存在。", "寫成 data[1:] 會把門檻 M 也當成成績。", "結束位置寫成 N。", "scores=[60,85,40,60,92,59]。"),
    L(5, "最後一個數字是門檻。", "負索引 -1 取最後一個。", "取得門檻。", "M 不存在。", "寫成 data[N] 會取到最後一個成績 59（錯）。", "—", "M=60。"),
    L(7, "達標人數從 0 開始。", "計數器初始化。", "累加前必須先有初始值。", "passed += 1 會 NameError。", "—", "—"),
    L(8, "未達標人數從 0 開始。", "同上。", "同上。", "—", "—", "—"),
    L(9, "逐一取出每個成績。", "for 變數 in 串列：直接取得每個元素。", "每個成績都要分類。", "—", "—", "—", "score 依序 60,85,40,60,92,59。"),
    L(10, "成績是否達到或超過門檻。", ">= 大於或等於。", "等於門檻也算達標。", "—", "改成 > 會讓剛好 60 分的人被算成未達標。", "> 與 >= 混淆。", "60 >= 60 → True。"),
    L(11, "達標人數加 1。", "passed += 1 等於 passed = passed + 1。", "計數。", "—", "寫成 passed = 1 會一直重設成 1。", "忘記累加。"),
    L(12, "否則。", "else。", "二選一。", "—", "—", "—"),
    L(13, "未達標人數加 1。", "+=。", "計數。", "—", "—", "—"),
    L(15, "輸出兩個人數。", "print(a, b)。", "題目要求。", "—", "—", "—", "4 2"),
  ],
  advancedExplanation: "**不等式與數線**：$x \\ge 60$ 在數線上是「60（實心點）以及右邊所有點」；$x > 60$ 不包含 60（空心點）。題目說「達到或超過」，所以用 `>=`。\n\n**為什麼切片是 `data[1:N+1]`？** 成績在索引 1～N，切片右邊不含，所以寫 N+1。\n\n**互斥分類**：用 if/else 保證每個成績只會被算一次，`passed + failed == N`。",
  commonErrors: [
    E("用 > 代替 >=", "邏輯錯誤", 10, "data = list(map(int, input().split()))\n\nN = data[0]\nscores = data[1:N + 1]\nM = data[-1]\n\npassed = 0\nfailed = 0\nfor score in scores:\n    if score > M:\n        passed += 1\n    else:\n        failed += 1\n\nprint(passed, failed)", solution, "剛好等於門檻的人被算成不及格。", "沒注意「達到」包含等於。", "用剛好等於門檻的測資檢查。"),
    E("把門檻當成成績", "邏輯錯誤", 4, "data = list(map(int, input().split()))\n\nN = data[0]\nscores = data[1:]\nM = data[-1]\n\npassed = 0\nfailed = 0\nfor score in scores:\n    if score >= M:\n        passed += 1\n    else:\n        failed += 1\n\nprint(passed, failed)", solution, "門檻 M 也被分類，人數多 1。", "切片沒有排除最後一個。", "data[1:N+1] 或 data[1:-1]。"),
    E("門檻取錯位置", "邏輯錯誤", 5, "data = list(map(int, input().split()))\n\nN = data[0]\nscores = data[1:N + 1]\nM = data[N]\n\npassed = 0\nfailed = 0\nfor score in scores:\n    if score >= M:\n        passed += 1\n    else:\n        failed += 1\n\nprint(passed, failed)", solution, "data[N] 是最後一個成績，不是門檻。", "索引算錯。", "最後一個 → data[-1] 或 data[N+1]。"),
    E("計數器放在迴圈內", "邏輯錯誤", 7, "data = list(map(int, input().split()))\n\nN = data[0]\nscores = data[1:N + 1]\nM = data[-1]\n\nfor score in scores:\n    passed = 0\n    failed = 0\n    if score >= M:\n        passed += 1\n    else:\n        failed += 1\n\nprint(passed, failed)", solution, "每次迴圈都歸零，最後只剩最後一個成績的結果。", "初始化位置錯。", "計數器在迴圈前初始化。"),
    E("沒有初始化計數器", "NameError", 11, "data = list(map(int, input().split()))\n\nN = data[0]\nscores = data[1:N + 1]\nM = data[-1]\n\nfor score in scores:\n    if score >= M:\n        passed += 1\n    else:\n        failed += 1\n\nprint(passed, failed)", solution, "passed += 1 需要 passed 已經存在。", "漏寫初始值。", "累加前先設為 0。"),
  ],
  hints: ["最後一個數字是門檻，計算 ≥ 門檻與 < 門檻各有幾人。", "需要：切片取出成績、data[-1]、兩個計數器、if/else、>=。", "scores = data[1:N+1]、M = data[-1] → 逐一比較 → 累加 → 印出。", "data = list(map(int, input().split()))\nN = data[0]\nscores = data[______]\nM = data[____]\npassed = failed = 0\nfor score in scores:\n    if score ____ M:\n        passed += 1\n    else:\n        failed += 1\nprint(passed, failed)"],
  quizzes: [
    tf("q1", "60 >= 60 的結果是 True。", true, "大於或等於，包含等於。"),
    predict("q2", "輸出是什麼？", "data = [3, 10, 20, 30, 25]\nprint(data[1:data[0] + 1], data[-1])", ["[10, 20, 30] 25", "[10, 20, 30, 25] 25", "[3, 10, 20] 30", "[10, 20] 30"], 0, "切片索引 1～3，最後一個是 25。"),
    single("q3", "輸入 3 60 60 60 60，答案是？", ["3 0", "0 3", "2 1", "4 0"], 0, "三人都剛好等於門檻，全部達標。"),
    fill("q4", "取得最後一個元素：", "M = data[____]", ["-1"], "負索引 -1。"),
    bug("q5", "為什麼人數總和會比 N 多 1？", "scores = data[1:]\nM = data[-1]", ["scores 包含了門檻 M", "M 取錯", "沒有錯"], 0, "data[1:] 包含最後一個門檻。"),
  ],
  starterCode: "data = list(map(int, input().split()))\n\nN = data[0]\nscores = ________   # 只取 N 個成績\nM = ________        # 最後一個是門檻\n\npassed = 0\nfailed = 0\nfor score in scores:\n    # 請完成分類\n\nprint(passed, failed)\n",
  testCases: tests as TestCase[],
  assignmentSettings: { defaultScore: 10 },
};
export default lesson;
