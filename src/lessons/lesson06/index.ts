import type { LessonContent, TestCase } from "../../types";
import { L, E, single, tf, predict, fill, bug, order, mathq, flow } from "../helpers";
import solution from "./solution.py?raw";
import intro from "./alt_math_log10.py?raw";
import tests from "./tests.json";

const lesson: LessonContent = {
  id: "06",
  plain: {
    known: ["底數 a 與次方 b，兩者都在 1～10000。"],
    input: "一行兩個正整數 a b。",
    output: "a 的 b 次方（a^b）是幾位數。",
    rules: ["不可以直接算出 a^b（數字可能有四萬位）。", "利用對數：位數 = floor(b × log10(a)) + 1。"],
    easyToMiss: ["要乘上 b（log10(a^b) = b·log10(a)）。", "最後要 +1。", "要「無條件捨去」（floor），不是四捨五入。", "底數要用 10（log10），不是自然對數。", "a=1 時答案永遠是 1。"],
  },
  scenario: { title: "計算機螢幕裝不下的數字", story: "3 的 25 次方是 847288609443，有 12 位。10000 的 10000 次方是 1 後面跟著 4 萬個 0——連寫都寫不完。但我們不需要知道它的每一位，只想知道「有幾位」。數學家用「對數」直接算出位數，就像不用數完全部人數，也能知道人數是幾位數。" },
  inputDemo: { text: "3 25", pipeline: "twoInts", note: "兩個整數在同一行。" },
  concepts: [
    { label: "十進位位值", to: "/math-lab/decimal-place", kind: "math" },
    { label: "指數", to: "/math-lab/exponent", kind: "math" },
    { label: "對數", to: "/math-lab/logarithm", kind: "math" },
    { label: "常用對數 log10", to: "/math-lab/log10", kind: "math" },
    { label: "對數的次方性質", to: "/math-lab/log-power", kind: "math" },
    { label: "floor 向下取整", to: "/math-lab/floor", kind: "math" },
    { label: "import / math 模組", to: "/python/math-module", kind: "python" },
  ],
  algorithmSteps: ["讀入 a、b。", "計算 value = b × log10(a)（用高精度 Decimal 避免誤差）。", "digits = floor(value) + 1；value ≥ 0，所以 int() 就是 floor。", "印出 digits。"],
  pseudocode: "讀入 a, b\nvalue ← b × log10(a)   （高精度計算）\ndigits ← ⌊value⌋ + 1\n印出 digits",
  flow: flow([["s", "start", "開始"], ["in", "io", "輸入 a, b", [3]], ["ctx", "process", "設定精度 50 位", [5, 6]], ["v", "process", "value = log10(a) × b", [7]], ["d", "process", "digits = ⌊value⌋ + 1", [9]], ["o", "io", "印出 digits", [10]], ["e", "end", "結束"]],
    [["s", "in"], ["in", "ctx"], ["ctx", "v"], ["v", "d"], ["d", "o"], ["o", "e"]]),
  referenceCodes: [
    { key: "main", label: "高精度 Decimal 版（教材正式版）", description: "使用 50 位有效數字計算對數，降低在整數邊界的浮點誤差。", code: solution },
    { key: "intro", label: "入門版 math.log10()", description: "最容易理解；本站用約 3.3 萬組資料與精確值比對未發現錯誤，但浮點數理論上仍可能在臨界點出錯。", code: intro },
  ],
  lineExplanations: [
    L(1, "從 decimal 模組匯入 Decimal（高精度小數）與 localcontext（暫時設定精度）。", "from 模組 import 名稱1, 名稱2。", "一般 float 只有約 15～17 位有效數字，b 很大時乘上去的誤差可能讓取整錯一位。", "Decimal 未定義。", "改用 math.log10 是入門版。", "拼錯 Decimal 大小寫。"),
    L(3, "讀入 a、b 兩個整數。", "map(int, input().split())。", "需要底數與次方。", "a、b 不存在。", "—", "只讀一個數。", "a=3, b=25。"),
    L(5, "進入一段「暫時的精度設定」區塊。", "with … as 名稱: ；離開區塊後設定自動恢復。", "只在這裡需要高精度。", "ctx 不存在。", "—", "忘記冒號與縮排。"),
    L(6, "把有效位數設為 50 位。", "ctx.prec = 50。", "b 最多 10000，需要足夠位數讓 b·log10(a) 的整數部分正確。", "使用預設 28 位，一般也足夠，但 50 位更保險。", "設太小（例如 5）會算錯。", "—"),
    L(7, "計算 log10(a) × b。", "Decimal(a).log10() 是高精度常用對數；乘上 b 使用 log10(a^b) = b·log10(a)。", "完全不需要算出 a^b。", "value 不存在。", "忘了乘 b 只會得到 a 的位數相關值。", "寫成 Decimal(a**b).log10() 就違反題目限制。", "log10(3) ≈ 0.47712；×25 ≈ 11.928。"),
    L(9, "取整數部分再加 1。", "int() 對正數等於無條件捨去（floor）。", "由 10^(k−1) ≤ x < 10^k 推出 k = ⌊log10 x⌋ + 1。", "沒有答案。", "改成 round(value) 會在 11.928 時得到 12+1=13（錯）；忘記 +1 會少一位。", "用 round 或忘記 +1。", "int(11.928)=11 → 12。"),
    L(10, "印出位數。", "print。", "輸出答案。", "沒有輸出。", "—", "—", "12"),
  ],
  advancedExplanation: "**位數與 10 的次方**：一個正整數 $x$ 有 $k$ 位，代表 $10^{k-1} \\le x < 10^k$。例如 3 位數介於 100 和 1000 之間。\n\n**取對數**：log10 是遞增函數，不等式方向不變：$k-1 \\le \\log_{10}x < k$，所以 $k-1=\\lfloor \\log_{10}x \\rfloor$，也就是 $k=\\lfloor\\log_{10}x\\rfloor+1$。\n\n**為什麼要 +1？** 因為 $10^{k-1}$ 已經是 $k$ 位數（例如 $10^2=100$ 是 3 位），對數值的整數部分會少算 1。\n\n**次方性質**：$\\log_{10}(a^b)=b\\cdot\\log_{10}a$，因此 $\\text{digits}=\\lfloor b\\cdot\\log_{10}a\\rfloor+1$。\n\n**精度與邊界**：當 $a^b$ 剛好是 10 的次方（如 $10^3$）時，$b\\log_{10}a$ 是整數，浮點誤差若讓 3 變成 2.9999999 就會少一位。Decimal 用 50 位有效數字大幅降低風險。\n\n**floor、int、round**：$\\lfloor 2.7\\rfloor=2$、int(2.7)=2、round(2.7)=3。對負數 floor(−2.7)=−3 但 int(−2.7)=−2；本題 value ≥ 0，所以 int 與 floor 相同。",
  commonErrors: [
    E("直接計算完整次方", "違反題目限制", 3, "a, b = map(int, input().split())\n\nprint(len(str(a ** b)))", solution,
      "a ** b 在 a=b=10000 時有四萬位，題目明確禁止；也會非常耗時（新版 Python 甚至限制 str() 轉換超過 4300 位的整數）。", "沒有讀清楚「不可直接計算完整次方」。", "用對數：b × log10(a)。"),
    E("忘記乘上 b", "邏輯錯誤", 3, "import math\na, b = map(int, input().split())\ndigits = math.floor(math.log10(a)) + 1\nprint(digits)", solution,
      "算出的是 a 本身的位數。", "忘了 log10(a^b) = b·log10(a)。", "把公式寫在註解，逐項對照。"),
    E("忘記加 1", "邏輯錯誤", 3, "import math\na, b = map(int, input().split())\ndigits = math.floor(b * math.log10(a))\nprint(digits)", solution,
      "1000 的 log10 是 3，但 1000 有 4 位。", "不理解 10^(k−1) ≤ x。", "用 10、100、1000 代入檢查。"),
    E("使用 round() 四捨五入", "邏輯錯誤", 3, "import math\na, b = map(int, input().split())\ndigits = round(b * math.log10(a)) + 1\nprint(digits)", solution,
      "11.928 四捨五入成 12，答案變 13。", "把取整數部分誤用四捨五入。", "位數要用 floor 或 int（正數）。"),
    E("使用錯誤的對數底數", "邏輯錯誤", 3, "import math\na, b = map(int, input().split())\ndigits = math.floor(b * math.log(a)) + 1\nprint(digits)", solution,
      "math.log(a) 是自然對數（底數 e），不是 10。", "以為 log 就是 log10。", "十進位位數 → log10；二進位位元 → log2。"),
    E("忘記 import math", "NameError", 2, "a, b = map(int, input().split())\ndigits = math.floor(b * math.log10(a)) + 1\nprint(digits)", solution, "沒有匯入 math 模組。", "漏寫第一行。", "使用 math.xxx 前先 import math。"),
  ],
  hints: ["只要算 a^b 有幾位，不能真的算出 a^b。", "需要：位數與 10 的次方關係、log10、對數次方性質、floor、+1。", "value = b × log10(a) → digits = floor(value) + 1 → 印出。", "import math\na, b = map(int, input().split())\ndigits = math.floor(______ * math.log10(____)) + ____\nprint(digits)"],
  quizzes: [
    mathq("q1", "log10(1000) = ?", ["3"], "10³ = 1000。"),
    mathq("q2", "999 是幾位數？用公式 ⌊log10(999)⌋ + 1 計算（log10(999) ≈ 2.9996）。", ["3"], "⌊2.9996⌋ = 2，2+1 = 3。"),
    single("q3", "log10(a^b) 等於？", ["log10(a) + b", "b × log10(a)", "log10(a) ^ b", "a × log10(b)"], 1, "對數的次方性質。"),
    predict("q4", "輸出是什麼？", "import math\nprint(math.floor(2.9), round(2.9), int(2.9))", ["2 3 2", "3 3 3", "2 2 2", "3 3 2"], 0, "floor 與 int（正數）捨去，round 四捨五入。"),
    tf("q5", "本題可以用 len(str(a**b)) 求位數。", false, "題目明確禁止直接計算完整次方。"),
    fill("q6", "完成位數公式：", "digits = math.floor(b * math.log10(a)) ____", ["+ 1", "+1"], "因為 10^(k−1) 已經是 k 位數。"),
    bug("q7", "哪裡錯了？", "import math\na, b = 10, 3\nprint(math.floor(b * math.log(a)) + 1)", ["log 應該是 log10", "floor 應該是 round", "+1 應該刪掉"], 0, "math.log 是自然對數。"),
  ],
  starterCode: "import math\n\na, b = map(int, input().split())\n\n# log10(a 的 b 次方) = b × log10(a)\nvalue = ________\n\n# 位數 = 向下取整 + 1\ndigits = ________\n\nprint(digits)\n",
  testCases: tests as TestCase[],
  assignmentSettings: { defaultScore: 10 },
};
export default lesson;
