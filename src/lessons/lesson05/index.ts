import type { LessonContent, TestCase } from "../../types";
import { L, E, single, tf, predict, fill, bug, order, mathq, flow } from "../helpers";
import solution from "./solution.py?raw";
import basic from "./alt_basic.py?raw";
import tests from "./tests.json";

const FIX = solution;
const wrap = (body: string) => "import math\n\n" + body;

const lesson: LessonContent = {
  id: "05",
  plain: {
    known: ["A 點座標 (x1, y1, z1)", "B 點座標 (x2, y2, z2)"],
    input: "一行六個數字（可能有小數），依序是 x1 y1 z1 x2 y2 z2。",
    output: "兩點之間的直線距離，四捨五入到小數點後兩位。",
    rules: ["距離 = √(Δx² + Δy² + Δz²)。", "座標可以是小數或負數。"],
    easyToMiss: ["要用 float() 而不是 int()。", "三個方向都要算，不能忽略 z。", "Python 的次方是 **，不是 ^。", "最後要開平方根。", "輸出固定兩位小數，0 要印成 0.00。"],
  },
  scenario: { title: "無人機的飛行距離", story: "無人機從 A 點 (1,2,3) 起飛，直線飛到 B 點 (4,6,8)。它往東飛了 3 公尺、往北 4 公尺、往上 5 公尺，但實際飛的是一條斜直線。要算這條直線有多長，就要用到畢氏定理——而且要用兩次。" },
  inputDemo: { text: "1 2 3 4 6 8", pipeline: "floats", note: "六個數字在同一行，用 map(float, …) 轉成浮點數。" },
  concepts: [
    { label: "數線與絕對值", to: "/math-lab/abs", kind: "math" },
    { label: "平方", to: "/math-lab/square", kind: "math" },
    { label: "平方根", to: "/math-lab/sqrt", kind: "math" },
    { label: "畢氏定理", to: "/math-lab/pythagoras", kind: "math" },
    { label: "二維距離", to: "/math-lab/dist2d", kind: "math" },
    { label: "三維距離", to: "/math-lab/dist3d", kind: "math" },
    { label: "def 與 return", to: "/python/def", kind: "python" },
    { label: "math 模組", to: "/python/math-module", kind: "python" },
    { label: "f-string :.2f", to: "/python/fstring", kind: "python" },
  ],
  algorithmSteps: ["讀入六個浮點數。", "計算三個方向的座標差 dx、dy、dz。", "把三個差各自平方後相加。", "開平方根得到距離。", "用 :.2f 印出兩位小數。"],
  pseudocode: "讀入 x1 y1 z1 x2 y2 z2\n定義函數 distance：\n    dx ← x2 − x1，dy ← y2 − y1，dz ← z2 − z1\n    回傳 √(dx² + dy² + dz²)\nd ← distance(…)\n印出 d（小數點後兩位）",
  flow: flow([["s", "start", "開始"], ["in", "io", "輸入六個座標", [9]], ["call", "process", "呼叫 distance(…)", [10]], ["diff", "process", "dx, dy, dz = 座標差", [3, 4, 5, 6]],
    ["sq", "process", "回傳 √(dx²+dy²+dz²)", [7]], ["o", "io", "印出 d:.2f", [11]], ["e", "end", "結束"]],
    [["s", "in"], ["in", "call"], ["call", "diff", "進入函數"], ["diff", "sq"], ["sq", "o", "return"], ["o", "e"]]),
  referenceCodes: [
    { key: "main", label: "函數版（def + return）", description: "把距離公式包成函數，參數是六個座標，回傳距離。", code: solution },
    { key: "basic", label: "基礎版（不使用函數）", description: "直接在一行算出距離，適合先理解公式。", code: basic },
  ],
  lineExplanations: [
    L(1, "匯入 math 模組，才能使用 math.sqrt()。", "import 模組名稱。", "平方根函數放在 math 模組裡。", "math.sqrt 會 NameError: name 'math' is not defined。", "改成 from math import sqrt 後要寫 sqrt(...)。", "忘記 import。"),
    L(3, "定義函數 distance，有六個參數。", "def 函數名稱(參數…): ；參數是呼叫時傳進來的值的「代號」。", "把公式包起來，可以重複使用、讓主程式更清楚。",
      "後面呼叫 distance 會 NameError。", "參數順序改變，呼叫時也要跟著改。", "忘記冒號；函數內容沒有縮排。", "定義時不會執行，呼叫時才執行。"),
    L(4, "x 方向座標差。", "減法。", "距離公式需要座標差。", "dx 未定義。", "寫成 x2 + x1 是錯的（座標差要相減）。", "減成加。", "x2=4, x1=1 → dx=3.0。"),
    L(5, "y 方向座標差。", "減法。", "同上。", "dy 未定義。", "—", "—", "dy = 6−2 = 4.0。"),
    L(6, "z 方向座標差。", "減法。", "三維空間要算 z。", "dz 未定義。", "忽略 z 會變成平面距離。", "忘記 z 軸。", "dz = 8−3 = 5.0。"),
    L(7, "回傳 √(dx²+dy²+dz²)。", "** 是次方；math.sqrt() 是平方根；return 把結果交回呼叫的地方。", "這就是三維距離公式。",
      "函數會回傳 None，印出時 TypeError。", "寫成 dx^2 會 TypeError（^ 是 XOR）；忘記 sqrt 會得到 50.00。", "忘記 return 只寫運算式。", "3²+4²+5² = 50 → √50 ≈ 7.0710678。"),
    L(9, "讀一行、切開、轉成六個浮點數。", "map(float, …) 轉成浮點數；多重指定。", "座標可能有小數。", "變數不存在。", "改成 int 遇到 0.5 會 ValueError。", "用 int() 接收小數。", "x1=1.0, y1=2.0, z1=3.0, x2=4.0, y2=6.0, z2=8.0。"),
    L(10, "呼叫函數，把六個座標傳進去，回傳值存到 d。", "函數呼叫：函數名稱(引數…)。", "取得距離。", "d 不存在。", "引數順序顛倒會影響正負，但平方後距離相同；不過寫錯成 (x1, x2, …) 就錯。", "引數順序與參數不一致。", "d = 7.0710678…"),
    L(11, "以兩位小數印出距離。", "f\"{d:.2f}\"：.2 表示小數點後兩位，f 表示浮點數格式，會四捨五入。", "題目要求兩位小數。", "沒有輸出。", "print(d) 會印出 7.0710678118654755；:.1f 只有一位。", "寫成 :2f（少了點）。", "輸出 7.07。"),
  ],
  advancedExplanation: "**從一維到三維**：數線上的距離是 $|x_2-x_1|$。平面上，水平差 $\\Delta x$ 與垂直差 $\\Delta y$ 形成直角三角形，由畢氏定理 $d=\\sqrt{\\Delta x^2+\\Delta y^2}$。空間中，先在 XY 平面算出投影長 $d_{xy}=\\sqrt{\\Delta x^2+\\Delta y^2}$，它與 $\\Delta z$ 又形成一個直角三角形：\n\n$$d=\\sqrt{d_{xy}^2+\\Delta z^2}=\\sqrt{\\Delta x^2+\\Delta y^2+\\Delta z^2}$$\n\n**範例**：$\\Delta x=3,\\Delta y=4,\\Delta z=5$，$3^2+4^2+5^2=50$，$\\sqrt{50}\\approx 7.0710678$，輸出 `7.07`。\n\n**為什麼平方後不用絕對值？** 負數平方後是正數，$(-3)^2=9$，所以座標差的正負不影響距離。",
  commonErrors: [
    E("用 int() 接收浮點數", "ValueError", 9, wrap("def distance(x1, y1, z1, x2, y2, z2):\n    dx = x2 - x1\n    dy = y2 - y1\n    dz = z2 - z1\n    return math.sqrt(dx**2 + dy**2 + dz**2)\n\nx1, y1, z1, x2, y2, z2 = map(int, input().split())\nd = distance(x1, y1, z1, x2, y2, z2)\nprint(f\"{d:.2f}\")"), FIX,
      "輸入有 0.5 這種小數時，int('0.5') 無法轉換。", "題目說六個「浮點數」。", "看到「浮點數」「小數」就用 float()。", "0.5 1.5 2.5 3.5 5.5 2.5"),
    E("用 ^ 表示次方", "TypeError", 7, wrap("def distance(x1, y1, z1, x2, y2, z2):\n    dx = x2 - x1\n    dy = y2 - y1\n    dz = z2 - z1\n    return math.sqrt(dx^2 + dy^2 + dz^2)\n\nx1, y1, z1, x2, y2, z2 = map(float, input().split())\nd = distance(x1, y1, z1, x2, y2, z2)\nprint(f\"{d:.2f}\")"), FIX,
      "^ 在 Python 是位元 XOR，不能用在浮點數上。", "沿用數學或計算機的習慣。", "Python 次方寫 **。"),
    E("忘記開平方根", "邏輯錯誤", 7, wrap("def distance(x1, y1, z1, x2, y2, z2):\n    dx = x2 - x1\n    dy = y2 - y1\n    dz = z2 - z1\n    return dx**2 + dy**2 + dz**2\n\nx1, y1, z1, x2, y2, z2 = map(float, input().split())\nd = distance(x1, y1, z1, x2, y2, z2)\nprint(f\"{d:.2f}\")"), FIX,
      "算出的是距離的平方 50.00。", "公式只做了一半。", "畢氏定理最後一步：開根號。"),
    E("座標差寫成加法", "邏輯錯誤", 4, wrap("def distance(x1, y1, z1, x2, y2, z2):\n    dx = x2 + x1\n    dy = y2 + y1\n    dz = z2 + z1\n    return math.sqrt(dx**2 + dy**2 + dz**2)\n\nx1, y1, z1, x2, y2, z2 = map(float, input().split())\nd = distance(x1, y1, z1, x2, y2, z2)\nprint(f\"{d:.2f}\")"), FIX,
      "距離看的是「差」，不是「和」。", "公式記錯。", "回到數線：A=1、B=4，距離是 4−1。"),
    E("忽略 Z 軸", "邏輯錯誤", 7, wrap("def distance(x1, y1, z1, x2, y2, z2):\n    dx = x2 - x1\n    dy = y2 - y1\n    return math.sqrt(dx**2 + dy**2)\n\nx1, y1, z1, x2, y2, z2 = map(float, input().split())\nd = distance(x1, y1, z1, x2, y2, z2)\nprint(f\"{d:.2f}\")"), FIX,
      "只算了平面距離 5.00。", "沿用二維公式。", "三維要三個方向。"),
    E("忘記 return", "TypeError", 7, wrap("def distance(x1, y1, z1, x2, y2, z2):\n    dx = x2 - x1\n    dy = y2 - y1\n    dz = z2 - z1\n    math.sqrt(dx**2 + dy**2 + dz**2)\n\nx1, y1, z1, x2, y2, z2 = map(float, input().split())\nd = distance(x1, y1, z1, x2, y2, z2)\nprint(f\"{d:.2f}\")"), FIX,
      "函數沒有 return，呼叫結果是 None，None 不能用 :.2f 格式化。", "以為算完就會自動回傳。", "函數要交回結果一定要寫 return。"),
    E("小數格式錯誤", "輸出格式錯誤", 11, wrap("def distance(x1, y1, z1, x2, y2, z2):\n    dx = x2 - x1\n    dy = y2 - y1\n    dz = z2 - z1\n    return math.sqrt(dx**2 + dy**2 + dz**2)\n\nx1, y1, z1, x2, y2, z2 = map(float, input().split())\nd = distance(x1, y1, z1, x2, y2, z2)\nprint(round(d, 2))"), FIX,
      "round(0.0, 2) 會印出 0.0 而不是 0.00；round(5.0,2) 印出 5.0。", "round 不會補零。", "固定位數輸出用 :.2f。", "1 2 3 1 2 3"),
  ],
  hints: ["要求三維兩點的直線距離，答案印兩位小數。", "需要 float()、座標差、平方 **2、math.sqrt()、:.2f；可以用 def 包成函數。", "讀入六數 → dx,dy,dz → 平方相加 → 開根號 → f\"{d:.2f}\"。", "import math\nx1, y1, z1, x2, y2, z2 = map(float, input().split())\nd = math.sqrt(________________)\nprint(f\"{d:____}\")"],
  quizzes: [
    mathq("q1", "3² + 4² + 5² = ?", ["50"], "9 + 16 + 25 = 50。"),
    predict("q2", "輸出是什麼？", "import math\nprint(math.sqrt(49))", ["7", "7.0", "49", "24.5"], 1, "math.sqrt 回傳浮點數 7.0。"),
    predict("q3", "輸出是什麼？", "print(f\"{7.0710678:.2f}\")", ["7.07", "7.071", "7.1", "7"], 0, ".2f → 兩位小數。"),
    tf("q4", "Python 中 3 ^ 2 等於 9。", false, "^ 是 XOR，3 ^ 2 = 1；次方要寫 3 ** 2。"),
    fill("q5", "完成函數，讓它回傳結果：", "def square(x):\n    ______ x ** 2", ["return"], "return 把值交回呼叫處。"),
    single("q6", "A(0,0,0)、B(1,1,1) 的距離是？", ["1", "√2", "√3", "3"], 2, "1+1+1=3，距離 √3。"),
    bug("q7", "哪一行讓函數回傳 None？", "1  def f(a, b):\n2      c = a + b\n3  print(f(1, 2))", ["第 1 行", "第 2 行缺少 return", "第 3 行"], 1, "函數裡沒有 return。"),
    order("q8", "排列成正確程式：", ["import math", "x1, y1, z1, x2, y2, z2 = map(float, input().split())", "d = math.sqrt((x2-x1)**2 + (y2-y1)**2 + (z2-z1)**2)", "print(f\"{d:.2f}\")"], "先匯入、再讀入、計算、輸出。"),
  ],
  starterCode: "import math\n\ndef distance(x1, y1, z1, x2, y2, z2):\n    dx = x2 - x1\n    dy = ________\n    dz = ________\n    # 回傳三維距離\n    return ________\n\nx1, y1, z1, x2, y2, z2 = map(float, input().split())\nd = distance(x1, y1, z1, x2, y2, z2)\nprint(f\"{d:.2f}\")\n",
  testCases: tests as TestCase[],
  assignmentSettings: { defaultScore: 10 },
};
export default lesson;
