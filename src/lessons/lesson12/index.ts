import type { LessonContent, TestCase } from "../../types";
import { L, E, single, tf, predict, fill, bug, flow } from "../helpers";
import solution from "./solution.py?raw";
import tests from "./tests.json";

const H = "data = list(map(int, input().split()))\n\ncounts = {}\nfor x in data[1:]:\n    counts[x] = counts.get(x, 0) + 1\n\n";
const lesson: LessonContent = {
  id: "12",
  plain: {
    known: ["N 筆銷售紀錄，每筆是一個商品編號（最大一億）。"],
    input: "同一行：N 與 N 個商品編號。",
    output: "出現次數最多的商品編號與次數。",
    rules: ["先比次數：次數多的勝出。", "次數相同（並列）時，輸出編號「較小」的。"],
    easyToMiss: ["眾數 ≠ 最大值：要找出現最多次的，不是編號最大的。", "範例中 90 與 20 都 3 次，答案是 20。", "編號很大（一億），不能開一億格的串列。"],
  },
  scenario: { title: "福利社的熱銷排行", story: "福利社記錄了每一筆賣出的商品編號。店長想知道哪一樣賣最多。如果兩樣一樣多，就選編號小的那一樣上架到最前面。店員用一本筆記本（字典），每賣一樣就在那個商品的頁面畫一筆。" },
  inputDemo: { text: "8 90 20 90 20 5 90 20 7", pipeline: "oneLineInts", note: "第一個 8 是筆數 N。" },
  concepts: [
    { label: "次數統計", to: "/math-lab/frequency", kind: "math" },
    { label: "眾數", to: "/math-lab/mode", kind: "math" },
    { label: "字典 Dictionary", to: "/python/dict", kind: "python" },
    { label: "get()", to: "/python/get", kind: "python" },
    { label: "and / or 複合條件", to: "/python/if", kind: "python" },
  ],
  algorithmSteps: ["讀入資料。", "建立空字典 counts；每讀到一個編號 x，counts[x] = counts.get(x, 0) + 1。", "先讓 best = 最小編號作為候選。", "逐一比較：次數更多，或次數相同但編號更小，就換成 best。", "輸出 best 與 counts[best]。"],
  pseudocode: "讀入 data\ncounts ← 空字典\n對每個商品 x：counts[x] ← counts[x]（沒有就當 0）+ 1\nbest ← 最小的編號\n對字典中的每個 x：\n    如果 次數(x) > 次數(best) 或 (次數相同 且 x < best)：best ← x\n印出 best 與 次數(best)",
  flow: flow([["s", "start", "開始"], ["in", "io", "讀入 data", [1]], ["c", "process", "counts = {}", [3]], ["l1", "loop", "還有下一個 x？", [4]], ["u", "process", "counts[x] = get(x,0)+1", [5]],
    ["b", "process", "best = min(counts)", [7]], ["l2", "loop", "字典中還有 x？", [8]], ["d", "decision", "次數更多，或同次數且編號更小？", [9]], ["bx", "process", "best = x", [10], { col: 1, sameRow: true }],
    ["o", "io", "印出 best, counts[best]", [12]], ["e", "end", "結束"]],
    [["s", "in"], ["in", "c"], ["c", "l1"], ["l1", "u", "是"], ["u", "l1", "", "left"], ["l1", "b", "否", "right"], ["b", "l2"], ["l2", "d", "是"], ["d", "bx", "是"], ["d", "l2", "否", "left"], ["bx", "l2", "", "left"], ["l2", "o", "否", "right"], ["o", "e"]]),
  referenceCodes: [{ key: "main", label: "字典統計 + 雙條件比較（教材版）", description: "先統計，再用「次數優先、編號次之」的規則選出答案。", code: solution }],
  lineExplanations: [
    L(1, "讀入整行整數。", "list(map(int, …))。", "取得全部商品編號。", "—", "—", "—", "data=[8,90,20,90,20,5,90,20,7]。"),
    L(3, "建立空字典。", "{} 是空字典；字典存「Key（鍵）→ Value（值）」。這裡 Key 是商品編號，Value 是次數。", "需要記錄每個商品出現幾次。", "counts 不存在。", "—", "寫成 [] 變成串列。", "counts={}。"),
    L(4, "逐一取出每個商品編號（跳過 N）。", "for x in data[1:]。", "每筆都要統計。", "—", "寫成 data 會把 N=8 也統計進去。", "忘記跳過 N。", "x 依序為 90,20,90,…"),
    L(5, "把 x 的次數加 1；第一次出現時從 0 開始。", "counts.get(x, 0)：有 x 就回傳它的值，沒有就回傳 0。", "避免第一次出現時 KeyError。",
      "字典永遠是空的。", "寫成 counts[x] += 1 第一次會 KeyError；寫成 counts[x] = 1 每次都變回 1。", "忘記 get 的預設值。", "讀完後 counts={90:3, 20:3, 5:1, 7:1}。"),
    L(7, "先用最小的編號當作目前答案的候選。", "min(字典) 會比較所有 Key，回傳最小的 Key。", "給 best 一個合法的起始值。", "best 不存在。", "改成 best = data[1] 也可以，因為後面的比較會修正。", "—", "best=5。"),
    L(8, "逐一檢查字典中的每個商品。", "for x in 字典：走訪所有 Key。", "比較每個候選。", "—", "—", "—"),
    L(9, "次數更多；或次數相同而且編號更小，就更新。", "or（或）、and（且）；括號讓 and 先成立。", "這就是題目的兩階段比較規則。",
      "best 永遠是最小編號。", "只寫 counts[x] > counts[best] 會在並列時保留先遇到的那個（可能是 90）。", "忘記處理並列；比較方向寫反（x > best）。", "x=90：3 > 1 → best=90；x=20：3 == 3 且 20 < 90 → best=20。"),
    L(10, "更新答案。", "指定。", "記住目前最好的商品。", "—", "—", "—"),
    L(12, "輸出商品編號與次數。", "counts[best] 用 Key 取 Value。", "題目要求兩個數。", "—", "只印 best 少了次數。", "—", "20 3"),
  ],
  advancedExplanation: "**眾數 vs 最大值**：眾數是「出現最多次的值」，最大值是「數值最大的值」。範例中最大值是 90，眾數是 90 和 20（並列），依題意選 20。\n\n**兩階段比較**：先比次數；次數相同才比編號。也可以寫成元組比較：`min(counts, key=lambda x: (-counts[x], x))`——次數取負號讓「次數多」變成「比較小」。\n\n**為什麼用字典？** 編號最大一億，若用 `cnt = [0] * 100000001` 需要一億格記憶體；字典只存出現過的編號，N ≤ 30 時最多 30 個 Key。",
  commonErrors: [
    E("找最大編號而不是眾數", "邏輯錯誤", 7, "data = list(map(int, input().split()))\nnums = data[1:]\nbest = max(nums)\nprint(best, nums.count(best))", solution, "最大編號不一定出現最多次：6 9 8 8 7 7 7 中最大編號 9 只出現 1 次，眾數是 7（3 次）。", "眾數與最大值混淆。", "先統計次數，再比較次數。", "6 9 8 8 7 7 7"),
    E("沒有處理並列", "邏輯錯誤", 9, H + "best = data[1]\nfor x in counts:\n    if counts[x] > counts[best]:\n        best = x\n\nprint(best, counts[best])", solution, "並列時保留第一個遇到的 90，答案應為 20。", "漏掉第二條件。", "題目有「若並列」就要寫進條件。"),
    E("第一次出現時 KeyError", "KeyError", 5, "data = list(map(int, input().split()))\n\ncounts = {}\nfor x in data[1:]:\n    counts[x] += 1\n\nbest = min(counts)\nfor x in counts:\n    if counts[x] > counts[best] or (counts[x] == counts[best] and x < best):\n        best = x\n\nprint(best, counts[best])", solution, "字典裡還沒有 x 時不能 +=。", "沒有預設值。", "counts.get(x, 0) + 1。"),
    E("每次都設成 1", "邏輯錯誤", 5, "data = list(map(int, input().split()))\n\ncounts = {}\nfor x in data[1:]:\n    counts[x] = 1\n\nbest = min(counts)\nfor x in counts:\n    if counts[x] > counts[best] or (counts[x] == counts[best] and x < best):\n        best = x\n\nprint(best, counts[best])", solution, "沒有累加，所有次數都是 1。", "忘記加上原本的值。", "新值 = 舊值 + 1。"),
    E("並列時選了較大的編號", "邏輯錯誤", 9, H + "best = min(counts)\nfor x in counts:\n    if counts[x] > counts[best] or (counts[x] == counts[best] and x > best):\n        best = x\n\nprint(best, counts[best])", solution, "比較方向寫反。", "> 與 < 混淆。", "題目要較小者 → x < best。"),
    E("把 N 也統計進去", "邏輯錯誤", 4, "data = list(map(int, input().split()))\n\ncounts = {}\nfor x in data:\n    counts[x] = counts.get(x, 0) + 1\n\nbest = min(counts)\nfor x in counts:\n    if counts[x] > counts[best] or (counts[x] == counts[best] and x < best):\n        best = x\n\nprint(best, counts[best])", solution, "N 被當成商品，可能被選為答案。", "沒有跳過第一個數。", "data[1:]。", "1 100000000"),
  ],
  hints: ["統計每個商品出現幾次；次數最多者勝，並列取編號小的。", "需要：字典、get(x, 0)+1、走訪字典、or/and 雙條件比較。", "counts 統計 → best = min(counts) → 若次數更多或（相同且編號更小）就更新 → 印出。", "data = list(map(int, input().split()))\ncounts = {}\nfor x in data[1:]:\n    counts[x] = counts.get(____, ____) + 1\nbest = min(counts)\nfor x in counts:\n    if counts[x] > counts[best] or (________ and ________):\n        best = x\nprint(best, counts[best])"],
  quizzes: [
    predict("q1", "輸出是什麼？", "d = {}\nfor x in [5, 3, 5]:\n    d[x] = d.get(x, 0) + 1\nprint(d)", ["{5: 2, 3: 1}", "{5: 1, 3: 1}", "{3: 1, 5: 2}", "[2, 1]"], 0, "字典依第一次加入的順序保存。"),
    single("q2", "資料 9 2 9 2 的答案是？", ["9 2", "2 2", "2 1", "9 1"], 1, "都 2 次，選較小的 2。"),
    tf("q3", "眾數就是資料中最大的數。", false, "眾數是出現次數最多的數。"),
    fill("q4", "第一次遇到 x 時回傳 0：", "counts.get(x, ____)", ["0"], "預設值 0。"),
    bug("q5", "為什麼會出現 KeyError？", "counts = {}\ncounts[7] += 1", ["7 還不是字典的 Key", "+= 寫錯", "字典不能存整數"], 0, "還沒有這個 Key 就不能取值。"),
    single("q6", "為什麼不用 cnt = [0] * 100000001？", ["Python 不支援", "太浪費記憶體，字典只存出現過的編號", "串列不能存次數", "會比較慢一點點而已"], 1, "一億格串列需要大量記憶體。"),
  ],
  starterCode: "data = list(map(int, input().split()))\n\ncounts = {}\nfor x in data[1:]:\n    counts[x] = ________\n\nbest = min(counts)\nfor x in counts:\n    # 次數更多，或次數相同而且編號更小\n    if ________:\n        best = x\n\nprint(best, counts[best])\n",
  testCases: tests as TestCase[],
  assignmentSettings: { defaultScore: 10 },
};
export default lesson;
