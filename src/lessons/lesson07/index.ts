import type { LessonContent, TestCase } from "../../types";
import { L, E, single, tf, predict, fill, bug, mathq, flow } from "../helpers";
import solution from "./solution.py?raw";
import intro from "./alt_math_log2.py?raw";
import tests from "./tests.json";

const lesson: LessonContent = {
  id: "07",
  plain: {
    known: ["底數 a、次方 b（1～10000）。"],
    input: "一行兩個正整數 a b。",
    output: "a^b 寫成二進位時需要幾個位元（不含前導零）。",
    rules: ["不可直接計算完整次方。", "位元數 = floor(b × log2(a)) + 1。", "a 是 2 的整數次方時可以精確計算：a = 2^m → a^b = 2^(m·b) → 需要 m·b+1 位元。"],
    easyToMiss: ["「不含前導零」：5 = 101₂ 需要 3 位，不是 8 位。", "a = 1 時 1^b = 1，需要 1 個位元。", "log 的底數要用 2。", "2 的次方是臨界點，最容易出現浮點誤差。"],
  },
  scenario: { title: "電腦用幾個開關存一個數字？", story: "電腦的記憶體是一排排開關（位元），每個開關只有 0 和 1。要存 5 需要 3 個開關（101），要存 5 的 12 次方需要 28 個。題目問：存 a 的 b 次方至少要幾個開關？" },
  inputDemo: { text: "5 12", pipeline: "twoInts", note: "兩個整數在同一行。" },
  concepts: [
    { label: "二進位位值", to: "/math-lab/binary-place", kind: "math" },
    { label: "位元與位數", to: "/math-lab/bits-digits", kind: "math" },
    { label: "以 2 為底的對數", to: "/math-lab/log2", kind: "math" },
    { label: "換底公式", to: "/math-lab/change-base", kind: "math" },
    { label: "對數的次方性質", to: "/math-lab/log-power", kind: "math" },
    { label: "floor 向下取整", to: "/math-lab/floor", kind: "math" },
  ],
  algorithmSteps: ["讀入 a、b。", "若 a 是 2 的整數次方（a & (a−1) == 0）：位元數 = (a.bit_length()−1) × b + 1（完全精確）。", "否則用高精度計算 value = b × ln(a)/ln(2)，位元數 = ⌊value⌋ + 1。", "印出位元數。"],
  pseudocode: "讀入 a, b\n如果 a 是 2 的整數次方：\n    m ← a 的位元數 − 1      （a = 2^m）\n    bits ← m × b + 1\n否則：\n    value ← b × log2(a)    （高精度）\n    bits ← ⌊value⌋ + 1\n印出 bits",
  flow: flow([["s", "start", "開始"], ["in", "io", "輸入 a, b", [3]], ["d", "decision", "a & (a-1) == 0 ？（2 的次方）", [5]],
    ["p1", "process", "bits = (bit_length-1)×b+1", [6], { col: 1, sameRow: true }], ["p2", "process", "value = b×ln(a)/ln(2)", [8, 9, 10]], ["p3", "process", "bits = ⌊value⌋+1", [11]],
    ["o", "io", "印出 bits", [13]], ["e", "end", "結束"]],
    [["s", "in"], ["in", "d"], ["d", "p1", "是"], ["d", "p2", "否"], ["p2", "p3"], ["p3", "o"], ["p1", "o", "", "right"], ["o", "e"]]),
  referenceCodes: [
    { key: "main", label: "高精度正式版（教材）", description: "2 的次方用 bit_length 精確計算；其他用 50 位精度的 Decimal 換底。", code: solution },
    { key: "intro", label: "入門版 math.log2()", description: "最容易理解；在本站的邊界測試中未發現錯誤，但浮點數理論上仍可能在臨界點出錯。", code: intro },
  ],
  lineExplanations: [
    L(1, "匯入 Decimal 與 localcontext。", "from … import …。", "需要高精度對數。", "Decimal 未定義。", "—", "—"),
    L(3, "讀入 a、b。", "map(int, …)。", "需要底數與次方。", "a、b 不存在。", "—", "—", "a=5, b=12。"),
    L(5, "判斷 a 是否為 2 的整數次方。", "& 是位元 AND。2 的次方在二進位只有一個 1（例如 8 = 1000₂），減 1 後變成 0111₂，兩者 AND 為 0。", "2 的次方剛好落在位元數的臨界點，用整數精確計算可避免浮點誤差。",
      "所有情況都走對數，臨界點有出錯風險。", "寫成 a & a-1 == 0 由於運算優先順序（& 比 == 高），結果相同，但加括號更清楚。", "把 & 寫成 and（邏輯 AND，意思完全不同）。", "a=5：5 & 4 = 4 ≠ 0 → False；a=8：8 & 7 = 0 → True。"),
    L(6, "a = 2^m 時，a^b = 2^(m·b)，需要 m·b+1 個位元。", "bit_length() 回傳整數的二進位位數，8.bit_length() = 4，所以 m = 4−1 = 3。", "精確、不需要對數。", "2 的次方的情況沒有答案。", "忘記 +1 會少一位：2^12 = 1 後面 12 個 0，共 13 位。", "忘記 −1 或 +1。", "a=8,b=4：m=3 → 3×4+1 = 13。"),
    L(7, "不是 2 的次方時。", "else。", "一般情況。", "—", "—", "—"),
    L(8, "暫時設定高精度。", "with localcontext() as ctx:。", "降低浮點誤差。", "—", "—", "—"),
    L(9, "精度 50 位。", "ctx.prec。", "同第 06 題。", "—", "—", "—"),
    L(10, "用換底公式計算 log2(a) × b。", "Decimal 有 ln()（自然對數）；log2(a) = ln(a)/ln(2)。", "Decimal 沒有 log2()，所以用換底公式。", "value 不存在。", "寫成 log10(a)/log10(2) 也正確（換底到 10）。", "忘了除以 ln(2)。", "ln(5)/ln(2) ≈ 2.321928；×12 ≈ 27.863137。"),
    L(11, "取整數部分 +1。", "int() 對正數等於 floor。", "由 2^(k−1) ≤ x < 2^k 推出 k = ⌊log2 x⌋ + 1。", "沒有答案。", "改成 round 在 27.86 時會錯。", "用 round。", "⌊27.863⌋ = 27 → 28。"),
    L(13, "印出位元數。", "print。", "輸出答案。", "沒有輸出。", "—", "—", "28"),
  ],
  advancedExplanation: "**位元數範圍**：恰好需要 $k$ 個位元（不含前導零）的正整數是 $2^{k-1}\\le x<2^k$。例如 3 位元：$4\\sim7$（100₂～111₂）。注意：「3 個位元能表示的所有非負整數」是 0～7，這是不同的問題。\n\n**推導**：$k-1\\le\\log_2x<k \\Rightarrow k=\\lfloor\\log_2x\\rfloor+1$，再用 $\\log_2(a^b)=b\\log_2a$。\n\n**範例**：$\\log_2 5\\approx2.321928$，$12\\times2.321928\\approx27.863137$，$\\lfloor27.863137\\rfloor=27$，$27+1=28$。\n\n**換底公式**：$\\log_2a=\\dfrac{\\ln a}{\\ln 2}=\\dfrac{\\log_{10}a}{\\log_{10}2}$。\n\n**為什麼特別處理 2 的次方？** $8^4=2^{12}$，$4\\cdot\\log_2 8=12$ 剛好是整數，若浮點誤差算成 11.9999999 就會少一位。用 `bit_length()` 求出 $m$，答案 $m\\cdot b+1$ 完全精確。\n\n**bit_length()**：`(5).bit_length()` 是 3，因為 5 = 101₂。對小數字可以用來驗證：`(5**12).bit_length()` = 28（僅作為驗證，正式解不能直接算次方）。",
  commonErrors: [
    E("直接計算完整次方", "違反題目限制", 3, "a, b = map(int, input().split())\n\nprint((a ** b).bit_length())", solution, "會算出可能十幾萬位元的大整數，題目禁止。", "沒讀題目限制。", "用 b × log2(a)。"),
    E("用 log10 代替 log2", "邏輯錯誤", 3, "import math\na, b = map(int, input().split())\nprint(math.floor(b * math.log10(a)) + 1)", solution, "算出的是十進位位數。", "底數用錯。", "二進位 → 底數 2。"),
    E("忘記加 1", "邏輯錯誤", 3, "import math\na, b = map(int, input().split())\nprint(math.floor(b * math.log2(a)))", solution, "8 = 1000₂ 有 4 位元，但 log2(8) = 3。", "同第 06 題。", "代入 2、4、8 檢查。"),
    E("2 的次方時忘記減 1", "邏輯錯誤", 6, "from decimal import Decimal, localcontext\n\na, b = map(int, input().split())\n\nif a & (a - 1) == 0:\n    bits = a.bit_length() * b + 1\nelse:\n    with localcontext() as ctx:\n        ctx.prec = 50\n        value = Decimal(a).ln() / Decimal(2).ln() * b\n    bits = int(value) + 1\n\nprint(bits)", solution,
      "8 = 1000₂ 的 bit_length() 是 4，但 8 = 2³，log₂8 = 3。8⁴ = 2¹² 需要 13 個位元，這個版本卻算出 17。", "把「位元數」與「log₂」混為一談：位元數 = log₂ + 1。", "a = 2ᵏ 時 k = a.bit_length() − 1，答案是 k × b + 1。", "8 4"),
    E("以為要固定 8 位元", "邏輯錯誤", 3, "a, b = map(int, input().split())\nprint(8)", solution, "題目要「不含前導零」的位元數。", "誤解為 1 個 byte。", "看清楚題意。"),
    E("Decimal 沒有 log2", "AttributeError", 10, "from decimal import Decimal, localcontext\n\na, b = map(int, input().split())\n\nwith localcontext() as ctx:\n    ctx.prec = 50\n    value = Decimal(a).log2() * b\nbits = int(value) + 1\n\nprint(bits)", solution, "Decimal 只有 ln() 與 log10()。", "以為所有對數都有。", "用換底公式 ln(a)/ln(2)。"),
  ],
  hints: ["要算 a^b 的二進位位元數，不能真的算出 a^b。", "需要：二進位位值、2^(k−1) ≤ x < 2^k、log2、floor、+1。", "bits = floor(b × log2(a)) + 1；若 a 是 2 的次方可用 bit_length 精確算。", "import math\na, b = map(int, input().split())\nbits = math.floor(____ * math.log2(____)) + 1\nprint(bits)"],
  quizzes: [
    mathq("q1", "二進位 1011 等於十進位多少？", ["11"], "8 + 0 + 2 + 1 = 11。"),
    mathq("q2", "恰好需要 4 個位元的最小正整數是？", ["8"], "1000₂ = 8。"),
    predict("q3", "輸出是什麼？", "print((5).bit_length())", ["2", "3", "5", "8"], 1, "5 = 101₂，3 個位元。"),
    predict("q4", "輸出是什麼？", "print(8 & 7, 6 & 5)", ["0 4", "1 1", "15 11", "0 0"], 0, "1000&0111=0；110&101=100=4。"),
    single("q5", "log2(a) 用自然對數表示是？", ["ln(a) × ln(2)", "ln(a) / ln(2)", "ln(2) / ln(a)", "ln(a) − ln(2)"], 1, "換底公式。"),
    tf("q6", "3 個位元能表示 0～7，所以「恰好需要 3 位元」的正整數也是 0～7。", false, "恰好 3 位元（不含前導零）是 4～7。"),
    fill("q7", "判斷 a 是否為 2 的次方：", "if a ____ (a - 1) == 0:", ["&"], "位元 AND。"),
    bug("q8", "為什麼答案少 1？", "import math\nprint(math.floor(4 * math.log2(8)))", ["應該用 log10", "少了 +1", "4 和 8 寫反"], 1, "2^12 有 13 位元。"),
  ],
  starterCode: "import math\n\na, b = map(int, input().split())\n\n# log2(a 的 b 次方) = b × log2(a)\nvalue = ________\n\nbits = ________\n\nprint(bits)\n",
  testCases: tests as TestCase[],
  assignmentSettings: { defaultScore: 10 },
};
export default lesson;
