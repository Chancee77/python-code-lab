import type { LessonContent, TestCase } from "../../types";
import { L, E, single, tf, predict, fill, bug, flow } from "../helpers";
import solution from "./solution.py?raw";
import tests from "./tests.json";

const lesson: LessonContent = {
  id: "11",
  plain: {
    known: ["N 台設備，編號 101 到 100+N。", "M 台已歸還，給出它們的編號（不重複、順序不固定）。"],
    input: "同一行：N、M，接著 M 個已歸還的編號。",
    output: "由小到大列出還沒歸還的編號，空格分隔。",
    rules: ["0 ≤ M < N ≤ 30，所以一定至少有一台未歸還。", "設備編號從 101 開始，不是從 1 或 0 開始。"],
    easyToMiss: ["M 可能是 0（後面沒有任何編號）。", "已歸還的編號順序是亂的。", "集合 set 本身不保證輸出順序，要依編號順序走訪。"],
  },
  scenario: { title: "資訊教室的平板借還", story: "資訊教室有 6 台平板，編號 101～106。下課後收回了 106、102、104。管理員拿出完整清單，從 101 開始逐一檢查是否在「已歸還」那一籃裡，沒有的就記下來：101、103、105。" },
  inputDemo: { text: "6 3 106 102 104", pipeline: "oneLineInts", note: "data[0]=N、data[1]=M、data[2:] 是已歸還編號。" },
  concepts: [
    { label: "集合與差集", to: "/math-lab/set-diff", kind: "math" },
    { label: "set 集合", to: "/python/set", kind: "python" },
    { label: "in / not in", to: "/python/in", kind: "python" },
    { label: "range(101, 101+N)", to: "/python/range", kind: "python" },
    { label: "append()", to: "/python/append", kind: "python" },
  ],
  algorithmSteps: ["讀入 data，N = data[0]、M = data[1]。", "returned = set(data[2:])：已歸還的集合。", "編號 number 從 101 走到 100+N（依序走訪保證由小到大）。", "若 number 不在 returned 中，就加入 missing。", "印出 missing。"],
  pseudocode: "讀入 data\nN ← data[0]，M ← data[1]\nreturned ← data[2:] 組成的集合\nmissing ← 空串列\n對 number = 101 … 100+N：\n    如果 number 不在 returned：\n        把 number 加入 missing\n印出 missing",
  flow: flow([["s", "start", "開始"], ["in", "io", "讀入 data、N、M", [1, 3, 4]], ["set", "process", "returned = set(data[2:])", [5]], ["m", "process", "missing = []", [7]],
    ["lp", "loop", "number 在 101～100+N？", [8]], ["d", "decision", "number not in returned ？", [9]], ["ap", "process", "missing.append(number)", [10], { col: 1, sameRow: true }],
    ["o", "io", "print(*missing)", [12]], ["e", "end", "結束"]],
    [["s", "in"], ["in", "set"], ["set", "m"], ["m", "lp"], ["lp", "d", "是"], ["d", "ap", "是"], ["d", "lp", "否", "left"], ["ap", "lp", "", "left"], ["lp", "o", "否", "right"], ["o", "e"]]),
  referenceCodes: [{ key: "main", label: "集合查詢（教材版）", description: "依編號順序走訪，用 not in 查詢集合。", code: solution }],
  lineExplanations: [
    L(1, "讀入整行整數。", "list(map(int, …))。", "取得 N、M 與編號。", "—", "—", "—", "data=[6,3,106,102,104]。"),
    L(3, "設備總數 N。", "data[0]。", "決定編號範圍。", "—", "—", "—", "N=6。"),
    L(4, "已歸還台數 M。", "data[1]。", "可用來確認資料數量（本解法沒有直接用到）。", "不影響結果。", "—", "—", "M=3。"),
    L(5, "把已歸還的編號放進集合。", "set(串列) 建立集合；集合查詢 in 很快。", "方便判斷某編號是否已歸還。", "returned 不存在。", "改用串列 data[2:] 也正確，只是查詢較慢。", "M=0 時 data[2:] 是空串列，set() 為空集合，仍正確。", "returned={102,104,106}。"),
    L(7, "準備存放未歸還編號。", "[]。", "收集結果。", "—", "—", "—"),
    L(8, "編號從 101 到 100+N。", "range(101, 101+N)，不含 101+N。", "依序走訪，結果自然由小到大。", "—", "寫成 range(1, N+1) 編號錯誤；range(101, 100+N) 少最後一台。", "起點或終點錯誤。", "number = 101…106。"),
    L(9, "如果這個編號不在已歸還集合中。", "not in 判斷「不屬於」。", "找出未歸還的。", "—", "改成 in 會找出已歸還的。", "—", "101 not in {102,104,106} → True。"),
    L(10, "加入未歸還清單。", "append。", "收集。", "—", "—", "—"),
    L(12, "空格分隔印出。", "print(*missing)。", "題目格式。", "—", "print(missing) 有中括號。", "—", "101 103 105"),
  ],
  advancedExplanation: "**差集**：全部設備 $U=\\{101,\\dots,100+N\\}$，已歸還 $R$，未歸還就是 $U\\setminus R$。Python 可寫 `set(range(101, 101+N)) - returned`，但集合沒有固定順序，所以還要 `sorted()`。\n\n**為什麼依序走訪就不用排序？** `range(101, 101+N)` 本身由小到大，依序檢查並 append，結果自然有序。\n\n**特殊情況**：M = 0 時沒有任何人歸還，輸出全部編號。題目限制 M < N，所以不會出現「全部歸還、輸出空行」的情況。",
  commonErrors: [
    E("編號從 1 開始", "邏輯錯誤", 8, "data = list(map(int, input().split()))\n\nN = data[0]\nM = data[1]\nreturned = set(data[2:])\n\nmissing = []\nfor number in range(1, N + 1):\n    if number not in returned:\n        missing.append(number)\n\nprint(*missing)", solution, "設備編號是 101 起，不是 1 起。", "沒看清楚編號範圍。", "把題目給的範圍直接寫進 range。"),
    E("少了最後一台", "邏輯錯誤", 8, "data = list(map(int, input().split()))\n\nN = data[0]\nM = data[1]\nreturned = set(data[2:])\n\nmissing = []\nfor number in range(101, 100 + N):\n    if number not in returned:\n        missing.append(number)\n\nprint(*missing)", solution, "range 不含終點，100+N 不會被檢查。用 5 2 101 102 測試：應輸出 103 104 105，這個版本少了 105。", "range 終點。", "要包含 100+N → 寫 101+N。", "5 2 101 102"),
    E("直接印出集合差集", "輸出格式錯誤", 7, "data = list(map(int, input().split()))\n\nN = data[0]\nreturned = set(data[2:])\nprint(set(range(101, 101 + N)) - returned)", solution, "印出 {101, 103, 105} 含大括號，而且集合不保證順序。", "直接 print 集合。", "sorted() 後再用 print(*…)。"),
    E("編號從 100 開始", "邏輯錯誤", 8, "data = list(map(int, input().split()))\n\nN = data[0]\nM = data[1]\nreturned = set(data[2:])\n\nmissing = []\nfor number in range(100, 101 + N):\n    if number not in returned:\n        missing.append(number)\n\nprint(*missing)", solution, "設備編號從 101 開始，這個版本多檢查了不存在的 100 號，輸出變成 100 101 103 105。", "沒看清楚編號範圍 101～100+N。", "range(101, 101 + N) 剛好是 101、102、…、100+N 共 N 個。", "6 3 106 102 104"),
    E("用 in 寫反", "邏輯錯誤", 9, "data = list(map(int, input().split()))\n\nN = data[0]\nM = data[1]\nreturned = set(data[2:])\n\nmissing = []\nfor number in range(101, 101 + N):\n    if number in returned:\n        missing.append(number)\n\nprint(*missing)", solution, "找出的是已歸還的設備。", "in 與 not in 混淆。", "把條件唸出來：「不在已歸還裡」。"),
    E("set 打成 Set", "NameError", 5, "data = list(map(int, input().split()))\n\nN = data[0]\nM = data[1]\nreturned = Set(data[2:])\n\nmissing = []\nfor number in range(101, 101 + N):\n    if number not in returned:\n        missing.append(number)\n\nprint(*missing)", solution, "Python 區分大小寫。", "大小寫錯誤。", "內建函數都是小寫。"),
  ],
  hints: ["列出 101～100+N 中沒有出現在已歸還清單裡的編號，由小到大。", "需要：data[2:]、set()、range(101, 101+N)、not in、append。", "returned = set(data[2:]) → for number in range(101, 101+N) → not in 就加入 → 印出。", "data = list(map(int, input().split()))\nN = data[0]\nreturned = set(data[____])\nmissing = []\nfor number in range(____, ____):\n    if number ________ returned:\n        missing.append(number)\nprint(*missing)"],
  quizzes: [
    predict("q1", "輸出是什麼？", "print(3 in {1, 2, 3}, 5 not in {1, 2, 3})", ["True True", "True False", "False True", "False False"], 0, "3 在集合中；5 不在。"),
    single("q2", "N=4 時設備編號為？", ["1～4", "100～103", "101～104", "101～105"], 2, "101 到 100+N。"),
    tf("q3", "set 會自動把元素由小到大排好，輸出時一定有序。", false, "集合不保證順序（小整數常看起來有序，但不能依賴）。"),
    fill("q4", "建立已歸還集合：", "returned = ____(data[2:])", ["set"], "set()。"),
    bug("q5", "哪裡錯？", "for number in range(101, 100 + N):", ["起點錯", "終點少 1，應為 101 + N", "沒有錯"], 1, "range 不含終點。"),
    single("q6", "U={101,102,103}、R={102}，U−R = ?", ["{102}", "{101,103}", "{101,102,103}", "{}"], 1, "差集：在 U 但不在 R。"),
  ],
  starterCode: "data = list(map(int, input().split()))\n\nN = data[0]\nM = data[1]\nreturned = set(________)\n\nmissing = []\nfor number in range(________):\n    if ________:\n        missing.append(number)\n\nprint(*missing)\n",
  testCases: tests as TestCase[],
  assignmentSettings: { defaultScore: 10 },
};
export default lesson;
