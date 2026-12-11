import type { LessonContent, TestCase } from "../../types";
import { L, E, single, tf, predict, fill, bug, flow } from "../helpers";
import solution from "./solution.py?raw";
import tests from "./tests.json";

const H = "data = list(map(int, input().split()))\n\nN = data[0]\nnums = data[1:]\n\n";
const lesson: LessonContent = {
  id: "09",
  plain: {
    known: ["N 天的溫度紀錄（整數，可能為負）。"],
    input: "同一行：N 與 N 個溫度。",
    output: "最低溫第一次出現的位置（從 1 開始數）以及最低溫。",
    rules: ["位置從 1 開始（第 1 天、第 2 天…）。", "最低溫重複出現時，輸出第一次出現的位置。"],
    easyToMiss: ["程式的索引從 0 開始，輸出時要 +1。", "初始最低溫要用第一筆資料，不能設成 0。", "相同溫度時不要更新位置（用 < 而不是 <=）。"],
  },
  scenario: { title: "寒流紀錄員", story: "氣象站記錄了 6 天的最低溫：12、-2、8、-2、5、0。紀錄員要找出最冷的一天。他拿著目前最冷的紀錄，每看到更冷的就換掉；遇到一樣冷的，保留原本那天（第一次出現）。" },
  inputDemo: { text: "6 12 -2 8 -2 5 0", pipeline: "oneLineInts", note: "第一個 6 是天數 N。" },
  concepts: [
    { label: "最大值與最小值", to: "/math-lab/max-min", kind: "math" },
    { label: "數線與負數", to: "/math-lab/number-line", kind: "math" },
    { label: "大小比較", to: "/math-lab/compare", kind: "math" },
    { label: "串列索引", to: "/python/index", kind: "python" },
    { label: "for + range", to: "/python/range", kind: "python" },
    { label: "if 條件", to: "/python/if", kind: "python" },
  ],
  algorithmSteps: ["讀入資料，nums = data[1:]。", "先假設第一天最冷：lowest = nums[0]、pos = 0。", "從第二天（索引 1）開始逐一比較。", "如果 nums[i] < lowest，就更新 lowest 與 pos。", "輸出 pos + 1 與 lowest。"],
  pseudocode: "讀入 data，nums ← data[1:]\nlowest ← nums[0]，pos ← 0\n對 i = 1 … N−1：\n    如果 nums[i] < lowest：\n        lowest ← nums[i]，pos ← i\n印出 pos+1 與 lowest",
  flow: flow([["s", "start", "開始"], ["in", "io", "讀入 data、nums", [1, 3, 4]], ["init", "process", "lowest=nums[0], pos=0", [6, 7]], ["lp", "loop", "i 在 1～N-1？", [8]],
    ["d", "decision", "nums[i] < lowest ？", [9]], ["up", "process", "lowest=nums[i], pos=i", [10, 11], { col: 1, sameRow: true }], ["o", "io", "印出 pos+1, lowest", [13]], ["e", "end", "結束"]],
    [["s", "in"], ["in", "init"], ["init", "lp"], ["lp", "d", "是"], ["d", "up", "是"], ["d", "lp", "否", "left"], ["up", "lp", "", "left"], ["lp", "o", "否", "right"], ["o", "e"]]),
  referenceCodes: [{ key: "main", label: "極值搜尋（教學版）", description: "以第一筆初始化，嚴格小於才更新。", code: solution }],
  lineExplanations: [
    L(1, "讀入整行整數。", "list(map(int, input().split()))。", "取得 N 與溫度。", "data 不存在。", "—", "—", "data=[6,12,-2,8,-2,5,0]。"),
    L(3, "N 是天數。", "data[0]。", "決定迴圈範圍。", "N 不存在。", "—", "—", "N=6。"),
    L(4, "真正的溫度資料。", "data[1:]。", "排除 N。", "nums 不存在。", "nums = data 會把 6 當成溫度。", "—", "nums=[12,-2,8,-2,5,0]。"),
    L(6, "先把第一天當作目前最低溫。", "nums[0]。", "用真實資料初始化，資料全是正數或全是負數都正確。", "lowest 不存在。", "改成 lowest = 0：全是正數（25 30 21）時會輸出 0，錯！", "初始值設成 0 或 999。", "lowest=12。"),
    L(7, "最低溫的位置（索引）先設為 0。", "整數變數。", "記錄在哪一天。", "pos 不存在。", "—", "—", "pos=0。"),
    L(8, "從索引 1 走到 N−1。", "range(1, N)。", "索引 0 已經當作初始值了。", "沒有比較。", "range(N) 也正確（多比較一次自己）。", "—", "i = 1,2,3,4,5。"),
    L(9, "如果今天比目前最低溫還低。", "< 嚴格小於。", "只有「更低」才需要更新。", "永遠不會更新。", "改成 <= 會在 -2 第二次出現時把位置更新成 4，輸出 4 -2（錯）。", "用 <=。", "i=1：-2 < 12 → True；i=3：-2 < -2 → False。"),
    L(10, "更新最低溫。", "指定。", "記住新的最低溫。", "lowest 不會變。", "—", "—", "lowest=-2。"),
    L(11, "更新位置。", "指定。", "記住在哪一天。", "位置錯誤。", "—", "忘了更新 pos。", "pos=1。"),
    L(13, "輸出位置（+1 轉成從 1 開始）與最低溫。", "print(a, b) 以空格分隔。", "題目位置從 1 開始。", "沒有輸出。", "忘記 +1 會輸出 1 -2。", "索引與位置混淆。", "輸出 2 -2。"),
  ],
  advancedExplanation: "**索引 vs 位置**：程式的索引從 0 開始，人類說「第幾天」從 1 開始，所以輸出 `pos + 1`。教材明確寫「位置（從 1 開始）」。\n\n**< 與 <= 的差別**：用 `<` 時，相同溫度不更新，保留第一次；用 `<=` 會保留最後一次。\n\n**為什麼不初始化為 0？** 若溫度全是正數，0 比所有資料都小，永遠不會被更新。用 `nums[0]` 保證初始值是真實資料。\n\n**內建寫法**：`m = min(nums)`、`nums.index(m) + 1` 也能得到第一次出現的位置。",
  commonErrors: [
    E("最低溫初始化為 0", "邏輯錯誤", 6, H + "lowest = 0\npos = 0\nfor i in range(N):\n    if nums[i] < lowest:\n        lowest = nums[i]\n        pos = i\n\nprint(pos + 1, lowest)", solution, "資料全為正數時，0 永遠最小，輸出錯誤。", "用不存在於資料中的值初始化。", "用第一筆資料初始化。", "3 25 30 21"),
    E("使用 <= 造成位置錯誤", "邏輯錯誤", 9, H + "lowest = nums[0]\npos = 0\nfor i in range(1, N):\n    if nums[i] <= lowest:\n        lowest = nums[i]\n        pos = i\n\nprint(pos + 1, lowest)", solution, "相同溫度也更新，得到最後一次出現的位置。", "沒注意「第一次出現」。", "保留第一次 → 嚴格小於。"),
    E("忘記位置 +1", "邏輯錯誤", 13, H + "lowest = nums[0]\npos = 0\nfor i in range(1, N):\n    if nums[i] < lowest:\n        lowest = nums[i]\n        pos = i\n\nprint(pos, lowest)", solution, "輸出的是索引，不是位置。", "索引從 0 開始。", "題目說從 1 開始 → +1。"),
    E("只更新溫度沒更新位置", "邏輯錯誤", 11, H + "lowest = nums[0]\npos = 0\nfor i in range(1, N):\n    if nums[i] < lowest:\n        lowest = nums[i]\n\nprint(pos + 1, lowest)", solution, "位置永遠是 1。", "漏寫一行。", "需要同時記住「值」與「位置」。"),
    E("把 N 當成溫度", "邏輯錯誤", 4, "data = list(map(int, input().split()))\n\nnums = data\n\nlowest = nums[0]\npos = 0\nfor i in range(1, len(nums)):\n    if nums[i] < lowest:\n        lowest = nums[i]\n        pos = i\n\nprint(pos + 1, lowest)", solution, "位置都多 1，N 很小時還可能被當成最低溫。", "沒有 data[1:]。", "先把 N 分離出來。"),
    E("比較時用錯變數", "邏輯錯誤", 9, H + "lowest = nums[0]\npos = 0\nfor i in range(1, N):\n    if i < lowest:\n        lowest = nums[i]\n        pos = i\n\nprint(pos + 1, lowest)", solution, "比較的是索引 i 而不是溫度 nums[i]。用 3 10 20 30 測試：正確答案是 1 10，這個版本卻得到 3 30。", "索引與值混淆。", "i 是位置，nums[i] 才是溫度。", "3 10 20 30"),
  ],
  hints: ["找出最低溫，以及它「第一次」出現在第幾天（從 1 開始）。", "需要：data[1:]、用第一筆初始化、for 走訪、if 嚴格小於、輸出 pos+1。", "lowest=nums[0], pos=0 → for i in range(1,N) → 更小就更新 → print(pos+1, lowest)。", "data = list(map(int, input().split()))\nN = data[0]\nnums = data[1:]\nlowest = nums[0]\npos = 0\nfor i in range(1, N):\n    if ________:\n        lowest = nums[i]\n        pos = i\nprint(______, lowest)"],
  quizzes: [
    single("q1", "資料 3 5 5 5，答案是？", ["1 5", "3 5", "2 5", "0 5"], 0, "並列保留第一次，位置從 1 開始。"),
    tf("q2", "把 lowest 初始化成 0 一定正確。", false, "資料全為正數時會錯。"),
    predict("q3", "輸出是什麼？", "nums = [4, -1, -1]\nlow, pos = nums[0], 0\nfor i in range(1, 3):\n    if nums[i] <= low:\n        low, pos = nums[i], i\nprint(pos + 1, low)", ["2 -1", "3 -1", "1 4", "1 -1"], 1, "<= 在相同時也更新，得到最後一次。"),
    fill("q4", "保留第一次出現的位置，比較符號應為：", "if nums[i] ____ lowest:", ["<"], "嚴格小於。"),
    bug("q5", "哪一行錯？", "1  lowest = nums[0]\n2  pos = 0\n3  for i in range(1, N):\n4      if nums[i] < lowest:\n5          lowest = nums[i]\n6  print(pos + 1, lowest)", ["第 1 行", "第 3 行", "第 5 行後少了 pos = i", "第 6 行"], 2, "沒有更新位置。"),
    single("q6", "-5 和 -2 哪個比較低？", ["-5", "-2", "一樣"], 0, "在數線上 -5 在 -2 的左邊。"),
  ],
  starterCode: "data = list(map(int, input().split()))\n\nN = data[0]\nnums = data[1:]\n\nlowest = ________   # 用第一筆資料初始化\npos = 0\nfor i in range(1, N):\n    if ________:\n        lowest = nums[i]\n        pos = i\n\nprint(________, lowest)\n",
  testCases: tests as TestCase[],
  assignmentSettings: { defaultScore: 10 },
};
export default lesson;
