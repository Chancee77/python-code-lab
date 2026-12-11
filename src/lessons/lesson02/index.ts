import type { LessonContent, TestCase } from "../../types";
import { L, E, single, tf, predict, fill, bug, order, flow } from "../helpers";
import solution from "./solution.py?raw";
import alt from "./alt_comprehension.py?raw";
import tests from "./tests.json";

const W = (body: string) => "R, C = map(int, input().split())\n\n" + body;

const lesson: LessonContent = {
  id: "02",
  plain: {
    known: ["R：列數（有幾橫列）。", "C：欄數（每列有幾個算式）。"],
    input: "一行兩個整數 R C，中間用空白分開。",
    output: "R 列；第 i 列有 C 個「jxi=乘積」。",
    rules: ["第 i 列第 j 欄顯示 jxi=乘積（j 在前、i 在後）。", "乘積靠右佔三格（:3d）。", "欄與欄之間空一格。", "每一行最後不能有空白。"],
    easyToMiss: ["R 和 C 不一定相同，是長方形。", "列數由 R 決定，算式中的第二個數字是列號 i。", "乘積只有一位數時前面要補兩個空格。", "行尾空白肉眼看不到，但判題會檢查。"],
  },
  scenario: { title: "教室座位表／商品數量表", story: "教室有 R 排、每排 C 個座位。每個座位貼一張卡片「座號x排號=數量」，卡片寬度固定，數字靠右對齊，看起來才整齊。這就是用巢狀迴圈產生表格，並用格式化讓欄位對齊。" },
  inputDemo: { text: "3 5", pipeline: "twoInts", note: "一行有兩個數字，要先 split() 切開，再用 map(int, …) 轉成整數。" },
  concepts: [
    { label: "乘法", to: "/math-lab/multiply", kind: "math" },
    { label: "split() 與 map()", to: "/python/split", kind: "python" },
    { label: "巢狀迴圈", to: "/python/nested-loop", kind: "python" },
    { label: "range(1, R+1)", to: "/python/range", kind: "python" },
    { label: "f-string 格式化", to: "/python/fstring", kind: "python" },
    { label: "append()", to: "/python/append", kind: "python" },
    { label: "join()", to: "/python/join", kind: "python" },
  ],
  algorithmSteps: ["讀入 R、C。", "列號 i 從 1 到 R。", "建立空串列 row 存放這一列的算式。", "欄號 j 從 1 到 C，把 f\"{j}x{i}={j*i:3d}\" 加入 row。", "用 \" \".join(row) 把這一列接起來印出（只在中間放空格）。"],
  pseudocode: "讀入 R, C\n對每一列 i = 1 … R：\n    row ← 空串列\n    對每一欄 j = 1 … C：\n        把「j x i = 乘積(靠右三格)」加入 row\n    印出 row 中的項目，以一個空格連接",
  flow: flow([
    ["s", "start", "開始"], ["in", "io", "輸入 R, C", [1]], ["li", "loop", "i 在 1～R？", [3]], ["row", "process", "row = []", [4]],
    ["lj", "loop", "j 在 1～C？", [5]], ["ap", "process", "row.append(格式化算式)", [6]], ["pr", "io", "印出 ' '.join(row)", [7]], ["e", "end", "結束"],
  ], [["s", "in"], ["in", "li"], ["li", "row", "是"], ["li", "e", "否", "right"], ["row", "lj"], ["lj", "ap", "是"], ["lj", "pr", "否", "right"], ["ap", "lj", "下一個 j", "left"], ["pr", "li", "下一個 i", "left"]]),
  referenceCodes: [
    { key: "main", label: "巢狀迴圈 + append（教學版）", description: "最容易理解：每一列先收集到 row，再用 join 印出。", code: solution },
    { key: "comp", label: "List Comprehension 版", description: "把內層迴圈寫成一行串列生成式，結果相同。", code: alt },
  ],
  lineExplanations: [
    L(1, "讀一行、用空白切開、轉成兩個整數，分別存進 R 與 C。", "input().split() 得到 ['3','5']；map(int, …) 把每個字串轉成整數；R, C = … 是「多重指定」。",
      "R、C 決定表格大小。", "R、C 不存在。", "寫成 R = int(input()) 會因為整行是 '3 5' 而 ValueError。", "以為要輸入兩行。", "執行後 R = 3、C = 5。"),
    L(3, "外層迴圈：列號 i 從 1 到 R。", "range(1, R+1)：從 1 開始、到 R+1 之前停止，所以包含 R。", "乘法表從 1 開始，不從 0 開始。",
      "沒有列。", "寫成 range(R) 會從 0 開始，出現 0x0= 0；寫成 range(1, R) 會少一列。", "range 的結束值不包含在內，所以要 R+1。", "R=3 時 i 依序為 1、2、3。"),
    L(4, "每一列開始前，建立一個新的空串列 row。", "[] 是空串列。", "每一列要重新收集，不能沿用上一列的資料。",
      "row 不存在（NameError）。", "把這行移到外層迴圈之前，row 會越來越長，第二列會包含第一列的內容。", "放錯位置。", "i=2 開始時 row 又變回 []。"),
    L(5, "內層迴圈：欄號 j 從 1 到 C。", "巢狀 for。", "每列有 C 個算式。", "每列只有一個算式。", "寫成 range(1, R+1) 會變成正方形。", "R 與 C 用反。", "C=5 時 j 依序 1～5。"),
    L(6, "把格式化後的算式字串加到 row 的最後面。", "f-string：{j}、{i} 會換成數值；{j*i:3d} 表示整數靠右、佔 3 格；append() 在串列尾端加入一個元素。",
      "題目規定乘積靠右佔三格。", "row 永遠是空的，印出空行。", "改成 {j*i} 沒有寬度，數字不會對齊；寫成 {i}x{j} 順序顛倒。", "寬度寫成 :2d 或忘了 d。",
      "例：j=4, i=3 → '4x3= 12'；j=1,i=1 → '1x1=  1'（前面兩個空格）。"),
    L(7, "內層結束後，用一個空格把 row 的所有字串接起來並印出。", "\" \".join(串列)：只在相鄰元素「之間」插入空格。", "保證欄間一個空格而且行尾沒有空白。",
      "什麼都不印。", "改成 print(row) 會印出中括號與引號；在內層用 print(x, end=' ') 會在行尾多一個空格。", "縮排錯誤（放到內層會每格印一次）。"),
  ],
  advancedExplanation: "**格式規格 `:3d`**：`d` 表示整數，`3` 表示最少佔 3 個字元寬，數字預設靠右，不足的左邊補空格。`:<3d` 靠左、`:^3d` 置中、`:03d` 補 0。\n\n**join 的好處**：`' '.join(['a','b','c'])` 得到 `'a b c'`，n 個元素只會插入 n−1 個空格，因此行尾沒有多餘空白。\n\n**List Comprehension**：`[f\"{j}x{i}={j*i:3d}\" for j in range(1, C+1)]` 等於「建立空串列 → for 迴圈 → append」三行的縮寫。初學者應該先熟悉 append 版本。",
  commonErrors: [
    E("只輸入一個整數", "ValueError", 1, "R = int(input())\nC = int(input())\n\nfor i in range(1, R + 1):\n    row = []\n    for j in range(1, C + 1):\n        row.append(f\"{j}x{i}={j*i:3d}\")\n    print(\" \".join(row))", solution,
      "輸入是同一行的 '3 5'，int('3 5') 無法轉換。", "沒有注意到 R 與 C 在同一行。", "一行有多個數字 → input().split()。"),
    E("長方形寫成正方形", "邏輯錯誤", 5, W("for i in range(1, R + 1):\n    row = []\n    for j in range(1, R + 1):\n        row.append(f\"{j}x{i}={j*i:3d}\")\n    print(\" \".join(row))"), solution,
      "內層也用 R，欄數錯誤。", "沒分清楚列數與欄數。", "用 R≠C 的測資（如 2 4）測試。", "2 4"),
    E("i 與 j 順序顛倒", "邏輯錯誤", 6, W("for i in range(1, R + 1):\n    row = []\n    for j in range(1, C + 1):\n        row.append(f\"{i}x{j}={j*i:3d}\")\n    print(\" \".join(row))"), solution,
      "題目要求 jxi（欄在前），寫成 ixj 輸出就不同。", "沒有照題目格式。", "對照範例第二列：1x2= 2x2= …，第二個數字固定。"),
    E("range 少執行一次", "邏輯錯誤", 3, W("for i in range(1, R):\n    row = []\n    for j in range(1, C):\n        row.append(f\"{j}x{i}={j*i:3d}\")\n    print(\" \".join(row))"), solution,
      "range(1, R) 只到 R-1。", "忘記 range 不包含結束值。", "要包含 R 就寫 range(1, R+1)。"),
    E("欄位寬度錯誤", "輸出格式錯誤", 6, W("for i in range(1, R + 1):\n    row = []\n    for j in range(1, C + 1):\n        row.append(f\"{j}x{i}={j*i}\")\n    print(\" \".join(row))"), solution,
      "沒有指定寬度，個位數乘積前面沒有空格。", "漏掉 :3d。", "開啟「顯示不可見空格」比對。"),
    E("行尾多餘空格", "輸出格式錯誤", 7, W("for i in range(1, R + 1):\n    for j in range(1, C + 1):\n        print(f\"{j}x{i}={j*i:3d}\", end=\" \")\n    print()"), solution,
      "每個算式後面都印一個空格，最後一個後面也有，造成行尾空白。", "用 end=\" \" 代替 join。", "改用 join，或判斷最後一個不印空格。"),
  ],
  hints: [
    "表格有 R 列 C 欄，每格是「欄號x列號=乘積」，乘積靠右三格，行尾不可有空白。",
    "需要：split()/map() 讀兩個數、兩層 for、range(1, n+1)、f-string 的 :3d、串列 append 與 join。",
    "for i 從 1 到 R → row=[] → for j 從 1 到 C → row.append(f\"{j}x{i}={j*i:3d}\") → print(' '.join(row))。",
    "R, C = map(int, input().split())\nfor i in range(1, R + 1):\n    row = []\n    for j in range(1, C + 1):\n        row.append(f\"____\")\n    print(______)",
  ],
  quizzes: [
    predict("q1", "下列程式輸出什麼？（□ 代表空格）", "print(f\"{7:3d}\")", ["7", "□7", "□□7", "7□□"], 2, ":3d 佔 3 格靠右，7 只有 1 位，左邊補 2 個空格。"),
    predict("q2", "下列程式輸出什麼？", "print('-'.join(['a', 'b', 'c']))", ["a-b-c", "a-b-c-", "-a-b-c", "abc"], 0, "join 只在元素之間插入分隔字串。"),
    tf("q3", "range(1, 4) 會產生 1, 2, 3, 4。", false, "不包含結束值 4，只有 1, 2, 3。"),
    fill("q4", "讓 R=3 時 i 依序為 1、2、3：", "for i in range(1, ______):", ["R+1", "R + 1"], "結束值要比 R 大 1。"),
    bug("q5", "下列程式為什麼會出現行尾空白？", "for j in range(1, 4):\n    print(j, end=' ')", ["range 寫錯", "最後一個數字後也印了空格", "print 拼錯", "沒有縮排"], 1, "end=' ' 讓每個數字後面都接空格，包括最後一個。"),
    single("q6", "第 i 列第 j 欄應該顯示什麼？", ["ixj=乘積", "jxi=乘積", "i+j", "j*i 不用格式化"], 1, "題目明確寫「第 i 列第 j 欄顯示 jxi=乘積」。"),
    order("q7", "排出產生一列的正確順序：", ["row = []", "for j in range(1, C + 1):", "    row.append(f\"{j}x{i}={j*i:3d}\")", "print(\" \".join(row))"], "先準備空串列，收集完再一次印出。"),
  ],
  starterCode: "R, C = map(int, input().split())\n\nfor i in range(1, R + 1):\n    row = []\n    for j in range(1, C + 1):\n        # 請把「jxi=乘積」加入 row，乘積要靠右佔三格\n        row.append(f\"__________\")\n    # 請用一個空格把 row 接起來印出\n",
  testCases: tests as TestCase[],
  assignmentSettings: { defaultScore: 10 },
};
export default lesson;
