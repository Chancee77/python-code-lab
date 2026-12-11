import type { LessonContent, TestCase } from "../../types";
import { L, E, single, tf, predict, fill, bug, order, flow } from "../helpers";
import solution from "./solution.py?raw";
import alt from "./alt_fstring.py?raw";
import tests from "./tests.json";

const lesson: LessonContent = {
  id: "04",
  plain: {
    known: ["一個正整數（可能很長，也可能只有 1 位）。"],
    input: "一行，一個正整數（沒有前導零）。",
    output: "[ + 5 顆 * + 5 格（最後五位，不足左補 *）+ ]，總共 12 個字元。",
    rules: ["只顯示最後五位數字。", "前五格固定是 *****。", "數字不足五位時，在左邊補 *。"],
    easyToMiss: ["要取「最後」五位，不是前五位。", "要用字串處理，整數不能切片。", "補星號在左邊（靠右對齊）。", "總寬度固定 10 格，再加上兩個中括號。"],
  },
  scenario: { title: "加油機的電子顯示器", story: "顯示器只有 10 格：左邊 5 格是裝飾用的 *，右邊 5 格顯示數字的最後五位。如果數字很短，例如 12，右邊 5 格就變成 ***12，讓數字靠右排好。" },
  inputDemo: { text: "987654321", pipeline: "digitString", note: "保留成字串，才能使用負索引取出最後五位。" },
  concepts: [
    { label: "正索引與負索引", to: "/python/neg-index", kind: "python" },
    { label: "字串切片", to: "/python/slice", kind: "python" },
    { label: "rjust()", to: "/python/rjust", kind: "python" },
    { label: "字串串接", to: "/python/concat", kind: "python" },
    { label: "十進位位值", to: "/math-lab/decimal-place", kind: "math" },
  ],
  algorithmSteps: ["讀入字串 s（不要轉成整數）。", "tail = s[-5:]：取最後五個字元（不足五個就全部取）。", "padded = tail.rjust(5, '*')：寬度補到 5，左邊補 *。", "印出 '[' + '*****' + padded + ']'。"],
  pseudocode: "讀入字串 s\ntail ← s 的最後五個字元\npadded ← 把 tail 靠右放進 5 格，左邊空位補 *\n印出 [ + ***** + padded + ]",
  flow: flow([["s", "start", "開始"], ["in", "io", "輸入字串 s", [1]], ["t", "process", "tail = s[-5:]", [3]], ["p", "process", "padded = tail.rjust(5,'*')", [4]], ["o", "io", "印出 [*****padded]", [6]], ["e", "end", "結束"]],
    [["s", "in"], ["in", "t"], ["t", "p"], ["p", "o"], ["o", "e"]]),
  referenceCodes: [
    { key: "main", label: "負索引 + rjust（教學版）", description: "每一步都存成變數，方便觀察。", code: solution },
    { key: "fstring", label: "f-string 填補版", description: "{x:*>5} 表示寬度 5、靠右、用 * 填補。", code: alt },
  ],
  lineExplanations: [
    L(1, "讀入數字字串，去掉頭尾空白。", "input() 本來就是字串，這裡刻意不用 int()。", "字串才能用索引與切片。", "s 不存在。", "改成 int(input()) 後 s[-5:] 會 TypeError。", "習慣性加上 int()。", "s = '987654321'。"),
    L(3, "取出最後五個字元。", "負索引：-1 是最後一個、-5 是倒數第五個；s[-5:] 從倒數第五個取到結尾。字串不足五個時，Python 會取全部，不會出錯。", "題目只顯示最後五位。",
      "tail 不存在。", "寫成 s[:5] 會取前五位 '98765'。", "取錯方向。", "tail = '54321'；若 s='12' 則 tail='12'。"),
    L(4, "把 tail 補到寬度 5，不足的部分在左邊補 *。", "字串.rjust(寬度, 填補字元)：r = right，文字靠右，左邊補字元。", "數字不足五位時要補星號。",
      "短數字的顯示寬度不足。", "改成 ljust 會補在右邊（方向錯）。", "rjust 只能用在字串；第二個參數只能是一個字元。", "'12'.rjust(5,'*') = '***12'。"),
    L(6, "把四段字串接起來印出。", "+ 串接字串。", "組合出完整顯示畫面。", "沒有輸出。", "少寫一顆 * 或少中括號都會格式錯誤。", "數錯星號數量。", "'[' + '*****' + '54321' + ']' = '[*****54321]'。"),
  ],
  advancedExplanation: "**負索引**：`'987654321'` 的索引 −1 是 `'1'`、−5 是 `'5'`。`s[-5:]` 就是從 −5 到結尾。\n\n**切片不會超出範圍**：`'12'[-5:]` 直接得到 `'12'`，切片會自動截在字串邊界；但 `'12'[-5]`（單一索引）會 IndexError。\n\n**rjust 與 f-string**：`tail.rjust(5, '*')` 等於 `f\"{tail:*>5}\"`；`>` 靠右、`<` 靠左、`^` 置中。",
  commonErrors: [
    E("把整數直接切片", "TypeError", 1, "s = int(input())\n\ntail = s[-5:]\npadded = tail.rjust(5, \"*\")\n\nprint(\"[\" + \"*****\" + padded + \"]\")", solution, "整數沒有索引，不能切片。", "多加了 int()。", "要處理「位數」時，保留字串。"),
    E("取到前五位", "邏輯錯誤", 3, "s = input().strip()\n\ntail = s[:5]\npadded = tail.rjust(5, \"*\")\n\nprint(\"[\" + \"*****\" + padded + \"]\")", solution, "s[:5] 是前五個字元。", "沒有使用負索引。", "最後 k 個 → s[-k:]。"),
    E("補星號方向錯誤", "輸出格式錯誤", 4, "s = input().strip()\n\ntail = s[-5:]\npadded = tail.ljust(5, \"*\")\n\nprint(\"[\" + \"*****\" + padded + \"]\")", solution, "ljust 讓文字靠左、右邊補 *，得到 12***。", "rjust/ljust 混淆。", "r = right（文字靠右）。", "12"),
    E("顯示寬度錯誤", "輸出格式錯誤", 6, "s = input().strip()\n\ntail = s[-5:]\npadded = tail.rjust(5, \"*\")\n\nprint(\"[\" + \"****\" + padded + \"]\")", solution, "固定星號只有 4 顆，總寬度不是 10。", "數錯字元。", "可以寫成 '*' * 5 避免數錯。"),
    E("括號格式錯誤", "輸出格式錯誤", 6, "s = input().strip()\n\ntail = s[-5:]\npadded = tail.rjust(5, \"*\")\n\nprint(\"(\" + \"*****\" + padded + \")\")", solution, "題目要求中括號 [ ]。", "看錯符號。", "對照範例輸出逐字檢查。"),
    E("單一負索引超出範圍", "IndexError", 3, "s = input().strip()\n\ntail = s[-5] + s[-4] + s[-3] + s[-2] + s[-1]\npadded = tail.rjust(5, \"*\")\n\nprint(\"[\" + \"*****\" + padded + \"]\")", solution, "s 只有 2 個字元時 s[-5] 不存在。", "用單一索引逐個取字元。", "使用切片 s[-5:]，切片不會超出範圍。", "12"),
  ],
  hints: ["只顯示最後五位，前面固定五顆星，總共十格，外面再加中括號。", "需要：字串負索引切片、rjust() 或 f-string 填補、字串串接。", "s = input() → tail = s[-5:] → padded = tail.rjust(5,'*') → 印出 '[' + '*****' + padded + ']'。", "s = input().strip()\ntail = s[____]\npadded = tail.______(5, \"*\")\nprint(\"[\" + ______ + padded + \"]\")"],
  quizzes: [
    predict("q1", "輸出是什麼？", "s = '987654321'\nprint(s[-5:])", ["98765", "54321", "4321", "1"], 1, "最後五個字元。"),
    predict("q2", "輸出是什麼？", "print('7'.rjust(3, '*'))", ["7**", "**7", "*7*", "7"], 1, "靠右，左邊補兩顆 *。"),
    tf("q3", "'12'[-5:] 會出現 IndexError。", false, "切片會自動截在邊界，結果是 '12'。"),
    fill("q4", "用 f-string 寫出寬度 5、靠右、補 * 的格式：", "f\"{tail:______}\"", ["*>5"], "填補字元 * 、對齊 > 、寬度 5。"),
    bug("q5", "輸入 12345 時哪裡錯？", "s = int(input())\nprint(s[-5:])", ["第 1 行轉成整數後不能切片", "第 2 行應該是 [5:]", "沒有錯"], 0, "整數不能切片。"),
    single("q6", "輸入 1 時正確輸出為？", ["[*****1]", "[*********1]", "[*****    1]", "[1*********]"], 1, "最後五位為 ****1，前面固定 *****。"),
  ],
  starterCode: "s = input().strip()\n\n# 1. 取出最後五個字元\ntail = ________\n\n# 2. 不足五位時左邊補 *\npadded = ________\n\nprint(\"[\" + \"*****\" + padded + \"]\")\n",
  testCases: tests as TestCase[],
  assignmentSettings: { defaultScore: 10 },
};
export default lesson;
