import type { LessonContent, TestCase } from "../../types";
import { L, E, single, tf, predict, fill, bug, order, flow } from "../helpers";
import solution from "./solution.py?raw";
import builtin from "./alt_sort.py?raw";
import tests from "./tests.json";

const H = "data = list(map(int, input().split()))\n\nN = data[0]\nassets = data[1:]\n\n";
const lesson: LessonContent = {
  id: "14",
  plain: {
    known: ["N 位富豪（1～100）。", "每位富豪的資產（正整數，單位億美元）。"],
    input: "第一個數字 N，接著 N 個資產（範例在同一行）。",
    output: "資產由大到小，兩個數字之間空一格。",
    rules: ["降冪排序（由大到小）。", "資產可能重複，重複的也要全部輸出。"],
    easyToMiss: ["N 不能一起排序。", "要由大到小（reverse=True）。", "reverse() 只是倒過來，不是排序。", "要轉成 int，字串排序 '100' 會排在 '2' 前面。", "不要印出中括號。"],
  },
  scenario: { title: "資產排行榜", story: "雜誌社拿到 5 位富豪的資產：1、7、4、6、9（億美元）。編輯要把它們從最有錢排到最少：9、7、6、4、1。電腦怎麼做到？最簡單的方法之一是「氣泡排序」：一次比較相鄰兩位，順序不對就交換，像氣泡一樣把小的慢慢移到後面。" },
  inputDemo: { text: "5 1 7 4 6 9", pipeline: "oneLineInts", note: "第一個 5 是 N，後面 1、7、4、6、9 才要排序。" },
  concepts: [
    { label: "大小比較", to: "/math-lab/compare", kind: "math" },
    { label: "升冪與降冪", to: "/math-lab/asc-desc", kind: "math" },
    { label: "sort()", to: "/python/sort", kind: "python" },
    { label: "sorted()", to: "/python/sorted", kind: "python" },
    { label: "reverse=True", to: "/python/reverse", kind: "python" },
    { label: "整數排序 vs 字串排序", to: "/python/int-sort", kind: "python" },
    { label: "排序演算法實驗室", to: "/sorting-lab", kind: "python" },
  ],
  algorithmSteps: ["讀入 data，assets = data[1:]。", "外層迴圈 i 執行 N−1 輪。", "內層迴圈 j 比較相鄰的 assets[j] 與 assets[j+1]。", "若左邊比右邊小（降冪時順序錯），就交換。", "每一輪結束，最小的會被推到尾端；全部完成後印出。"],
  pseudocode: "讀入 data，assets ← data[1:]\n重複 N−1 輪（i = 0 … N−2）：\n    對 j = 0 … N−2−i：\n        如果 assets[j] < assets[j+1]：\n            交換 assets[j] 與 assets[j+1]\n印出 assets（空格分隔）",
  flow: flow([["s", "start", "開始"], ["in", "io", "讀入 data、assets", [1, 3, 4]], ["li", "loop", "i 在 0～N-2？（第幾輪）", [6]], ["lj", "loop", "j 在 0～N-2-i？", [7]],
    ["d", "decision", "assets[j] < assets[j+1] ？", [8]], ["sw", "process", "交換兩個相鄰元素", [9], { col: 1, sameRow: true }], ["o", "io", "print(*assets)", [11]], ["e", "end", "結束"]],
    [["s", "in"], ["in", "li"], ["li", "lj", "是"], ["lj", "d", "是"], ["d", "sw", "是"], ["d", "lj", "否：下一個 j", "left"], ["sw", "lj", "", "left"], ["lj", "li", "否：下一輪", "left"], ["li", "o", "否", "right"], ["o", "e"]]),
  referenceCodes: [
    { key: "bubble", label: "氣泡排序（演算法教學版）", description: "自己實作比較與交換，理解排序的原理。注意：這不是 Python sort() 的內部做法。", code: solution },
    { key: "builtin", label: "內建 sort(reverse=True)（實務寫法）", description: "Python 內建排序，簡潔、快速。", code: builtin },
  ],
  lineExplanations: [
    L(1, "讀入整行並轉成整數串列。", "map(int, …)：轉成整數才能用數值大小比較。", "取得 N 與資產。", "—", "少了 int 會變成字串排序。", "忘記轉 int。", "data = [5, 1, 7, 4, 6, 9]。"),
    L(3, "富豪人數 N。", "data[0]。", "決定迴圈次數。", "N 不存在。", "—", "—", "N = 5。"),
    L(4, "真正要排序的資產。", "data[1:]。", "N 不能一起排序。", "assets 不存在。", "改成 assets = data 會把 5 也排進去。", "—", "assets = [1, 7, 4, 6, 9]。"),
    L(6, "外層迴圈：總共做 N−1 輪。", "range(N - 1) → 0 … N−2。", "每一輪會把目前最小的值推到尾端，N−1 輪後剩下的第一個自然在正確位置。",
      "只做一輪，排序不完整。", "多做幾輪（range(N)）結果仍正確，只是浪費。", "—", "N=5 → i = 0,1,2,3。"),
    L(7, "內層迴圈：比較位置 j 與 j+1。", "range(N - 1 - i)：每一輪尾端已排好 i 個，不必再比；最後一個 j 是 N−2−i，j+1 才不會超出範圍。", "只需比較還沒排好的部分。",
      "沒有比較。", "寫成 range(N) 時 j+1 = N 會 IndexError。", "範圍多 1 造成 IndexError。", "i=0 時 j=0..3；i=1 時 j=0..2 …"),
    L(8, "降冪排序：左邊比右邊小就是「順序錯了」。", "比較相鄰元素。", "大的要在前面。", "永遠不會交換。", "改成 > 會變成由小到大（升冪）。", "比較方向寫反。", "第一次比較 1 < 7 → True → 交換。"),
    L(9, "交換相鄰的兩個元素。", "Python 同時指定：a, b = b, a，右邊先算好再一起存入，不需要暫存變數。", "把大的往前移。",
      "比較了卻不交換。", "寫成 assets[j] = assets[j+1]; assets[j+1] = assets[j] 兩個會變成一樣的值。", "分兩行交換卻沒有暫存變數。", "[1,7,4,6,9] → [7,1,4,6,9]。"),
    L(11, "以空格分隔印出排序結果。", "print(*assets) 把串列展開成多個參數。", "題目格式。", "沒有輸出。", "print(assets) 會印出 [9, 7, 6, 4, 1]。", "印出中括號與逗號。", "9 7 6 4 1"),
  ],
  advancedExplanation: "**升冪與降冪**：$1<4<6<7<9$。升冪（由小到大）：1 4 6 7 9；降冪（由大到小）：9 7 6 4 1。\n\n**氣泡排序為什麼要 N−1 輪？** 每一輪把「目前最小」的元素移到尾端。5 個數做完 4 輪，最後剩下的那一個一定是最大的，已經在第一位。\n\n**為什麼內層是 N−1−i？** 第 i 輪開始時，尾端已經有 i 個元素排好；而且比較的是 j 與 j+1，所以 j 最大只能到 N−2−i。\n\n**sort() 與 sorted()**\n\n- `assets.sort(reverse=True)`：直接修改原串列，回傳 `None`。\n- `sorted(assets, reverse=True)`：回傳新的排序串列，原串列不變。\n- `assets.reverse()`：只是把目前順序倒過來，不是排序。\n\n**重要**：氣泡排序是用來學習排序原理的演算法；Python 內建的 `sort()` 使用的是另一種更有效率的演算法（Timsort），不要把兩者混為一談。\n\n**整數排序 vs 字串排序**：數值 2 < 10 < 100；字串比較是逐字元比較，所以 \"10\" < \"100\" < \"2\"。",
  commonErrors: [
    E("把 N 一起排序", "邏輯錯誤", 4, "data = list(map(int, input().split()))\n\ndata.sort(reverse=True)\nprint(*data)", solution, "N 被當成資產輸出。", "沒有切掉第一個數。", "assets = data[1:]。"),
    E("忘記 reverse=True", "邏輯錯誤", 6, H + "assets.sort()\nprint(*assets)", solution, "sort() 預設由小到大。", "沒有指定降冪。", "由大到小 → reverse=True。"),
    E("用 reverse() 代替排序", "邏輯錯誤", 6, H + "assets.reverse()\nprint(*assets)", solution, "reverse() 只把順序倒過來：[1,7,4,6,9] → [9,6,4,7,1]。（範例 1 的 12 35 99 剛好倒過來就是答案，所以一定要多測幾組！）", "名稱相似造成誤解。", "reverse() 不比較大小。", "5 1 7 4 6 9"),
    E("整數當成字串排序", "邏輯錯誤", 1, "data = input().split()\n\nN = data[0]\nassets = data[1:]\n\nassets.sort(reverse=True)\nprint(*assets)", solution, "字串逐字元比較，'9' > '100' > '10' > '2'。", "少了 map(int, …)。", "比數值大小一定要轉 int。", "4 2 100 10 9"),
    E("assets = assets.sort()", "TypeError", 6, H + "assets = assets.sort(reverse=True)\nprint(*assets)", solution, "sort() 回傳 None，assets 變成 None，print(*None) 會 TypeError。", "誤以為 sort() 會回傳結果。", "sort() 直接用；要新串列就用 sorted()。"),
    E("直接 print 串列", "輸出格式錯誤", 11, H + "assets.sort(reverse=True)\nprint(assets)", solution, "輸出含中括號與逗號。", "忘記解包。", "print(*assets)。"),
    E("內層範圍超出索引", "IndexError", 7, H + "for i in range(N - 1):\n    for j in range(N - i):\n        if assets[j] < assets[j + 1]:\n            assets[j], assets[j + 1] = assets[j + 1], assets[j]\n\nprint(*assets)", solution, "j 最大會到 N−1−i，j+1 超出範圍。", "沒考慮 j+1。", "比較 j 與 j+1 時，j 只能到 長度−2。"),
    E("交換時資料被覆蓋", "邏輯錯誤", 9, H + "for i in range(N - 1):\n    for j in range(N - 1 - i):\n        if assets[j] < assets[j + 1]:\n            assets[j] = assets[j + 1]\n            assets[j + 1] = assets[j]\n\nprint(*assets)", solution, "第一行已經把 assets[j] 改掉，第二行拿到的是新值，資料重複、消失。", "分兩步交換沒有暫存。", "使用 a, b = b, a。"),
  ],
  hints: ["把 N 個資產由大到小輸出，N 不參與排序。", "需要：data[1:]、sort(reverse=True) 或 sorted()，或氣泡排序的兩層迴圈與交換、print(*…)。", "assets = data[1:] → 排序（由大到小）→ print(*assets)。", "data = list(map(int, input().split()))\nN = data[0]\nassets = data[1:]\n\n# 請完成排序（由大到小）\n\nprint(*assets)"],
  quizzes: [
    predict("q1", "輸出是什麼？", "a = [1, 7, 4]\na.reverse()\nprint(a)", ["[7, 4, 1]", "[4, 7, 1]", "[1, 4, 7]", "None"], 1, "reverse() 只是倒過來。"),
    predict("q2", "輸出是什麼？", "a = [3, 1, 2]\nb = a.sort()\nprint(b)", ["[1, 2, 3]", "None", "[3, 1, 2]", "錯誤"], 1, "sort() 回傳 None。"),
    predict("q3", "輸出是什麼？", "print(sorted(['2', '10', '100']))", ["['2', '10', '100']", "['10', '100', '2']", "['100', '10', '2']", "[2, 10, 100]"], 1, "字串逐字元比較，'1' < '2'。"),
    tf("q4", "Python 的 sort() 內部就是使用氣泡排序。", false, "內建 sort 使用 Timsort；氣泡排序只是教學用演算法。"),
    fill("q5", "由大到小排序：", "assets.sort(________=True)", ["reverse"], "reverse=True 表示降冪。"),
    single("q6", "5 個數用氣泡排序，外層最多需要幾輪？", ["3", "4", "5", "25"], 1, "N−1 = 4 輪。"),
    bug("q7", "為什麼會 IndexError？", "for j in range(len(a)):\n    if a[j] < a[j + 1]:\n        a[j], a[j+1] = a[j+1], a[j]", ["交換寫錯", "j 到最後一個時 a[j+1] 不存在", "比較方向錯"], 1, "j 只能到 len(a)−2。"),
    order("q8", "排出內建排序版本：", ["data = list(map(int, input().split()))", "assets = data[1:]", "assets.sort(reverse=True)", "print(*assets)"], "讀入、切片、排序、輸出。"),
  ],
  starterCode: "data = list(map(int, input().split()))\n\nN = data[0]\nassets = data[1:]\n\n# 泡沫排序（由大到小）：小的往後換\nfor i in range(N - 1):\n    for j in range(N - 1 - i):\n        if assets[j] ____ assets[j + 1]:\n            assets[j], assets[j + 1] = ____, ____\n\n# 數字之間空一格輸出\nprint(____)\n",
  testCases: tests as TestCase[],
  assignmentSettings: { defaultScore: 25 },
};
export default lesson;
