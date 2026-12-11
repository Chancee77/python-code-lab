import type { LessonContent, TestCase } from "../../types";
import { L, E, single, tf, predict, fill, bug, order, flow } from "../helpers";
import solution from "./solution.py?raw";
import alt from "./alt_slice.py?raw";
import tests from "./tests.json";

const H = "data = list(map(int, input().split()))\n\nN = data[0]\nnums = data[1:]\n\n";
const lesson: LessonContent = {
  id: "08",
  plain: {
    known: ["N：資料個數", "N 個整數（可能有負數、重複）"],
    input: "同一行：第一個數字是 N，後面 N 個是資料。",
    output: "把 N 個資料倒過來輸出，中間空一格。",
    rules: ["依「輸入的相反順序」輸出。"],
    easyToMiss: ["第一個數字 N 不是資料，不能輸出。", "反轉 ≠ 排序：只是順序倒過來，不比大小。", "數字間空一格，不要印出中括號。"],
  },
  scenario: { title: "倉庫的後進先出", story: "倉庫依序把貨物疊上去：18、-3、9、9、2。出貨時從最上面拿，所以順序是 2、9、9、-3、18——剛好是進貨的相反順序。" },
  inputDemo: { text: "5 18 -3 9 9 2", pipeline: "oneLineInts", note: "data[0] 是 N，data[1:] 才是真正的資料。" },
  concepts: [
    { label: "串列 List", to: "/python/list", kind: "python" },
    { label: "split() 與 map()", to: "/python/split", kind: "python" },
    { label: "切片", to: "/python/slice", kind: "python" },
    { label: "range() 反向", to: "/python/range", kind: "python" },
    { label: "append()", to: "/python/append", kind: "python" },
    { label: "索引與位置", to: "/math-lab/number-line", kind: "math" },
  ],
  algorithmSteps: ["讀入整行轉成整數串列 data。", "N = data[0]，nums = data[1:]。", "索引 i 從 N−1 往回走到 0。", "依序把 nums[i] 加入 result。", "用 print(*result) 以空格分隔印出。"],
  pseudocode: "讀入一行整數存成 data\nN ← data[0]，nums ← data[1:]\nresult ← 空串列\n對 i = N−1, N−2, …, 0：\n    把 nums[i] 加入 result\n印出 result（空格分隔）",
  flow: flow([["s", "start", "開始"], ["in", "io", "讀入 data", [1]], ["sp", "process", "N=data[0], nums=data[1:]", [3, 4]], ["r", "process", "result = []", [6]],
    ["lp", "loop", "i 從 N-1 遞減到 0？", [7]], ["ap", "process", "result.append(nums[i])", [8]], ["o", "io", "print(*result)", [10]], ["e", "end", "結束"]],
    [["s", "in"], ["in", "sp"], ["sp", "r"], ["r", "lp"], ["lp", "ap", "是"], ["ap", "lp", "i 減 1", "left"], ["lp", "o", "否", "right"], ["o", "e"]]),
  referenceCodes: [
    { key: "main", label: "反向索引走訪（教學版）", description: "清楚看到每一次取哪個位置。", code: solution },
    { key: "slice", label: "切片 [::-1]", description: "step = −1 表示從後往前取。", code: alt },
  ],
  lineExplanations: [
    L(1, "讀一行、切開、轉整數、放進串列 data。", "input() → split() → map(int, …) → list()。", "一次拿到所有數字。", "data 不存在。", "少了 list() 時 map 物件不能用索引。", "以為資料分好幾行。", "data = [5, 18, -3, 9, 9, 2]。"),
    L(3, "第一個數字是資料個數 N。", "索引 [0] 是第一個元素。", "決定迴圈次數。", "N 不存在。", "—", "把 N 當成資料。", "N = 5。"),
    L(4, "從索引 1 到最後，才是真正的資料。", "切片 data[1:]。", "把 N 排除在外。", "nums 不存在。", "改成 nums = data 會把 5 一起反轉輸出。", "忘記切掉 N。", "nums = [18, -3, 9, 9, 2]。"),
    L(6, "建立空串列存放結果。", "[]。", "收集反轉後的資料。", "NameError。", "—", "—", "result = []。"),
    L(7, "i 從 N−1 開始，每次減 1，直到 0（不含 −1）。", "range(起點, 終點, 間隔)：range(4, -1, -1) 產生 4,3,2,1,0。", "最後一個元素的索引是 N−1。",
      "沒有迴圈。", "寫成 range(N, 0, -1) 會從 5 開始 → IndexError，而且少了索引 0。", "終點寫 0 會漏掉第一個元素。", "N=5 → i = 4, 3, 2, 1, 0。"),
    L(8, "把 nums[i] 加到 result 最後面。", "append()。", "依反向順序收集。", "result 永遠是空的。", "—", "寫成 result = nums[i] 會覆蓋。", "i=4 → result=[2]；i=3 → [2, 9] …"),
    L(10, "把 result 的元素展開，以空格分隔印出。", "* 是解包：print(*[2,9]) 等於 print(2, 9)；print 預設用空格分隔。", "題目要空格分隔、沒有中括號。", "沒有輸出。", "print(result) 會印出 [2, 9, 9, -3, 18]。", "忘了 *。"),
  ],
  advancedExplanation: "**四種方法比較**\n\n- 反向走訪：`for i in range(N-1, -1, -1)`，最能看清楚索引變化。\n- `reversed(nums)`：回傳反向迭代器，`print(*reversed(nums))`。\n- 切片 `nums[::-1]`：建立反轉後的新串列。\n- **排序不是反轉**：`sorted(nums, reverse=True)` 會依大小排列，`[18,-3,9,9,2]` 會變成 `[18,9,9,2,-3]`，與題目要求的 `[2,9,9,-3,18]` 不同。\n\n**range 的三個參數**：`range(start, stop, step)`，stop 不包含。要包含索引 0，stop 必須是 −1。",
  commonErrors: [
    E("把 N 也一起反轉", "邏輯錯誤", 4, "data = list(map(int, input().split()))\n\nN = data[0]\nnums = data\n\nresult = []\nfor i in range(len(nums) - 1, -1, -1):\n    result.append(nums[i])\n\nprint(*result)", solution, "輸出最後多了一個 N。", "沒有切掉第一個元素。", "第一個是 N 的題目，記得 data[1:]。"),
    E("用排序代替反轉", "邏輯錯誤", 6, H + "nums.sort(reverse=True)\nprint(*nums)", solution, "排序依大小，不是依輸入順序倒過來。", "反轉與排序混淆。", "用 [1,2,3] 以外的資料（亂序）測試。"),
    E("range 起點超出範圍", "IndexError", 7, H + "result = []\nfor i in range(N, -1, -1):\n    result.append(nums[i])\n\nprint(*result)", solution, "nums 最大索引是 N−1，nums[N] 不存在。", "忘了索引從 0 開始。", "最後一個索引 = 長度 − 1。"),
    E("range 終點少一個", "邏輯錯誤", 7, H + "result = []\nfor i in range(N - 1, 0, -1):\n    result.append(nums[i])\n\nprint(*result)", solution, "終點 0 不包含，漏掉 nums[0]。", "stop 不包含。", "要走到 0 → stop 寫 −1。"),
    E("直接印出串列", "輸出格式錯誤", 10, H + "result = []\nfor i in range(N - 1, -1, -1):\n    result.append(nums[i])\n\nprint(result)", solution, "輸出含有中括號與逗號。", "忘記解包。", "print(*串列) 或 ' '.join(map(str, 串列))。"),
    E("只讀了 N", "ValueError", 1, "N = int(input())\nnums = list(map(int, input().split()))\nprint(*nums[::-1])", solution, "整行 '5 18 -3 9 9 2' 不能直接 int()。", "以為 N 自己一行。", "看範例：資料全在同一行。"),
  ],
  hints: ["第一個數字是個數 N，後面 N 個數要倒過來印。", "需要：list(map(int, input().split()))、切片 data[1:]、反向 range 或 [::-1]、print(*…)。", "data → nums = data[1:] → 從最後一個索引往回走 → 收集 → 印出。", "data = list(map(int, input().split()))\nN = data[0]\nnums = data[1:]\nresult = []\nfor i in range(____, ____, ____):\n    result.append(nums[i])\nprint(*result)"],
  quizzes: [
    predict("q1", "輸出是什麼？", "print(list(range(4, -1, -1)))", ["[4, 3, 2, 1, 0]", "[4, 3, 2, 1]", "[0, 1, 2, 3, 4]", "[-1, 0, 1, 2, 3, 4]"], 0, "stop = −1 不包含，所以到 0。"),
    predict("q2", "輸出是什麼？", "a = [3, 1, 2]\nprint(a[::-1])", ["[1, 2, 3]", "[2, 1, 3]", "[3, 2, 1]", "[3, 1, 2]"], 1, "反轉，不是排序。"),
    tf("q3", "反轉串列與由大到小排序的結果一定相同。", false, "只有原本由小到大排好時才相同。"),
    fill("q4", "取得 data 除了第一個以外的所有元素：", "nums = data[____]", ["1:"], "切片從索引 1 到結尾。"),
    predict("q5", "輸出是什麼？", "print(*[2, 9, -3])", ["[2, 9, -3]", "2 9 -3", "2,9,-3", "29-3"], 1, "解包後以空格分隔。"),
    bug("q6", "哪一行會造成 IndexError？", "1  nums = [10, 20, 30]\n2  for i in range(3, -1, -1):\n3      print(nums[i])", ["第 1 行", "第 2 行起點應為 2", "第 3 行"], 1, "最大索引是 2。"),
  ],
  starterCode: "data = list(map(int, input().split()))\n\nN = data[0]\nnums = ________   # 去掉第一個數字 N\n\nresult = []\nfor i in range(________):\n    result.append(nums[i])\n\nprint(*result)\n",
  testCases: tests as TestCase[],
  assignmentSettings: { defaultScore: 10 },
};
export default lesson;
