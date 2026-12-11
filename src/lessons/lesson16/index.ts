import type { LessonContent, TestCase } from "../../types";
import { L, E, single, tf, predict, fill, bug, order, mathq, flow } from "../helpers";
import solution from "./solution.py?raw";
import bubble from "./alt_bubble.py?raw";
import fnKey from "./alt_function_key.py?raw";
import tests from "./tests.json";

const READ = "N = int(input())\n\nstudents = []\n\nfor i in range(N):\n    row = list(map(int, input().split()))\n\n";
const TAIL = "\nfor student in students:\n    print(student[0])";
const lesson: LessonContent = {
  id: "16",
  plain: {
    known: ["N 位學生（1～100）。", "每位學生：編號、國文、英文、數學、物理、化學（各 0～100）。"],
    input: "第一行 N；接下來 N 行，每行 6 個整數：編號 國 英 數 物 化。",
    output: "依錄取優先順序，每行輸出一位學生的編號。",
    rules: ["第一優先：五科總分高的排前面。", "第二優先：總分相同時，數學高的排前面。"],
    easyToMiss: ["學生編號不是成績，不能加進總分。", "數學是 row[3]（編號 0、國文 1、英文 2、數學 3）。", "兩個條件都是由高到低。", "次要條件（數學）只在總分相同時才使用，不能凌駕總分。", "只輸出編號，不是整筆資料。", "原題沒有規定總分和數學都相同時的順序；本站判題不使用這種有歧義的測資。"],
  },
  scenario: { title: "班級成績排名", story: "T 大資工系依指考成績決定錄取順序：先看五科總分，總分一樣再看數學。這就像排名次時，總分不同的人直接分高下；只有總分打平的人，才需要用數學成績「加賽」。" },
  inputDemo: { text: "5\n1 91 73 87 71 67\n2 50 57 65 92 90\n3 92 87 76 49 48\n4 61 46 51 92 55\n5 99 59 52 63 95", pipeline: "multiLineRows", note: "第一行 N，之後每一行都要 split() 成 6 個整數。" },
  concepts: [
    { label: "總分計算", to: "/math-lab/total", kind: "math" },
    { label: "多條件排序", to: "/math-lab/multi-sort", kind: "math" },
    { label: "二維串列", to: "/python/2d-list", kind: "python" },
    { label: "索引與切片", to: "/python/slice", kind: "python" },
    { label: "元組 Tuple", to: "/python/tuple", kind: "python" },
    { label: "lambda", to: "/python/lambda", kind: "python" },
    { label: "排序鍵 key", to: "/python/key", kind: "python" },
    { label: "元組比較", to: "/python/tuple-compare", kind: "python" },
    { label: "穩定排序", to: "/python/stable", kind: "python" },
  ],
  algorithmSteps: ["讀入 N。", "重複 N 次：讀一行成績 row，計算 student_id = row[0]、total = sum(row[1:])、math_score = row[3]，存成 (編號, 總分, 數學)。", "以 (總分, 數學) 作為排序鍵，reverse=True 由高到低排序。", "依序輸出每位學生的編號。"],
  pseudocode: "讀入 N\nstudents ← 空串列\n重複 N 次：\n    讀入一行 row\n    total ← row[1] + … + row[5]\n    把 (row[0], total, row[3]) 加入 students\n依 (總分, 數學) 由大到小排序 students\n依序印出每位學生的編號",
  flow: flow([["s", "start", "開始"], ["in", "io", "N = int(input())", [1]], ["c", "process", "students = []", [3]], ["lp", "loop", "還沒讀滿 N 位？", [5]],
    ["r", "io", "row = 讀一行 6 個整數", [6]], ["calc", "process", "id=row[0], total=sum(row[1:]), math=row[3]", [8, 9, 10]], ["ap", "process", "students.append((id,total,math))", [12]],
    ["so", "process", "依 (總分, 數學) 由大到小排序", [14, 15, 16, 17]], ["l2", "loop", "還有下一位？", [19]], ["o", "io", "print(student[0])", [20]], ["e", "end", "結束"]],
    [["s", "in"], ["in", "c"], ["c", "lp"], ["lp", "r", "是"], ["r", "calc"], ["calc", "ap"], ["ap", "lp", "", "left"], ["lp", "so", "否", "right"], ["so", "l2"], ["l2", "o", "是"], ["o", "l2", "", "left"], ["l2", "e", "否", "right"]]),
  referenceCodes: [
    { key: "lambda", label: "內建排序 + lambda（主要講解）", description: "用 (總分, 數學) 元組作為排序鍵，reverse=True 讓兩個欄位都由高到低。", code: solution },
    { key: "bubble", label: "基礎演算法版（不使用 lambda）", description: "自己寫比較邏輯：總分小，或總分相同且數學小，就交換。", code: bubble },
    { key: "fn", label: "一般函數當排序鍵", description: "lambda 只是較精簡的函數寫法，用 def 定義也完全一樣。", code: fnKey },
  ],
  lineExplanations: [
    L(1, "讀第一行，取得學生人數。", "int(input())。", "第一行只有 N。", "N 不存在。", "list(map(int, input().split())) 會得到 [5]。", "以為所有資料在同一行。", "N = 5。"),
    L(3, "建立空串列，將存放每位學生的資料。", "[]。之後每個元素是一個元組，形成「二維」的資料表。", "需要一起排序。", "students 不存在。", "放進迴圈會每次清空。", "—", "students = []。"),
    L(5, "重複 N 次，每次處理一位學生。", "for i in range(N)。", "有 N 行資料。", "只處理一位。", "range(N+1) 會多讀一行 → EOFError。", "—", "i = 0..4。"),
    L(6, "讀一行並轉成 6 個整數的串列。", "list(map(int, input().split()))。", "每行有 6 個數字。", "row 不存在。", "—", "忘記 split()。", "第一位：row = [1, 91, 73, 87, 71, 67]。"),
    L(8, "索引 0 是學生編號。", "row[0]。", "輸出時需要編號。", "編號遺失。", "—", "—", "student_id = 1。"),
    L(9, "索引 1 到最後的五科成績加總。", "row[1:] 切片得到 [91,73,87,71,67]；sum() 加總。", "第一優先排序依據。", "沒有總分。", "寫成 sum(row) 會把編號也加進去（389+1=390）。", "編號被算進總分。", "91+73+87+71+67 = 389。"),
    L(10, "索引 3 是數學。", "row[3]：編號 0、國文 1、英文 2、數學 3。", "第二優先排序依據。", "沒有數學成績。", "寫成 row[2] 拿到的是英文。", "索引數錯。", "math_score = 87。"),
    L(12, "把 (編號, 總分, 數學) 存成一個元組加入串列。", "(a, b, c) 是元組 Tuple：用小括號把多個值包成一組，建立後不可修改。", "排序時整組資料一起移動，編號才不會和成績分開。", "students 一直是空的。", "改成串列 [a, b, c] 也可以。", "append 只能接一個參數，忘了外層括號會 TypeError。", "students = [(1, 389, 87)]。"),
    L(14, "開始對 students 排序。", "串列.sort(…)：直接修改原串列。", "依錄取規則排列。", "保持輸入順序。", "—", "寫成 students = students.sort(…)。"),
    L(15, "排序依據：每位學生 s 的 (總分, 數學)。", "lambda s: (s[1], s[2]) 是一個「小函數」：輸入一位學生 s，回傳 (總分, 數學)。key= 告訴 sort 用這個值來比較。", "元組比較會先比第一個元素（總分），相同才比第二個（數學）。",
      "會用整個元組 (編號, 總分, 數學) 比較，編號變成第一優先，完全錯誤。", "寫成 (s[2], s[1]) 會變成數學優先。", "欄位順序寫反；s[0] 是編號不是總分。", "學生 1 的排序鍵是 (389, 87)。"),
    L(16, "由大到小。", "reverse=True 作用在整個排序鍵上，所以總分與數學「都」由高到低。", "題目兩個條件都要高分優先。", "變成由低到高。", "—", "忘記 reverse。"),
    L(17, "結束 sort( 的括號。", "多行括號：括號內的內容可以換行。", "讓程式較易閱讀。", "SyntaxError（括號沒關）。", "—", "括號不成對。"),
    L(19, "依排序後的順序取出每位學生。", "for student in students。", "依序輸出。", "沒有輸出。", "—", "—"),
    L(20, "只印出學生編號。", "student[0]。", "題目只要編號。", "沒有輸出。", "print(student) 會印出 (1, 389, 87)。", "輸出整筆資料。", "1、5、2、3、4（各一行）。"),
  ],
  advancedExplanation: "**原始範例總分**\n\n| 學生 | 國 | 英 | 數 | 物 | 化 | 總分 |\n|---|---|---|---|---|---|---|\n| 1 | 91 | 73 | 87 | 71 | 67 | 389 |\n| 2 | 50 | 57 | 65 | 92 | 90 | 354 |\n| 3 | 92 | 87 | 76 | 49 | 48 | 352 |\n| 4 | 61 | 46 | 51 | 92 | 55 | 305 |\n| 5 | 99 | 59 | 52 | 63 | 95 | 368 |\n\n依總分：389(1) > 368(5) > 354(2) > 352(3) > 305(4)。原始範例沒有同分，所以看不出第二條件的作用。\n\n**展示第二條件的教學資料**：學生 101 (80,80,90,75,75) 總分 400；102 (90,90,70,75,75) 總分 400；103 (80,80,100,65,65) 總分 390。101、102 同分 → 比數學 90 > 70 → 101 在前；103 數學最高但總分較低，仍排最後。**次要條件不能凌駕主要條件。**\n\n**元組比較**：`(400, 90) > (400, 70)`：第一個元素相同 → 比第二個 → 90 > 70。`(410, 60) > (400, 100)`：第一個元素已經不同，直接決定，不看第二個。\n\n**lambda**：`lambda s: (s[1], s[2])` 等於\n\n```python\ndef ranking_key(s):\n    return (s[1], s[2])\n```\n\n**兩個條件都相同時**：原題沒有規定。Python 的 `sort()` 是「穩定排序」，鍵值相同的資料會保留原本的輸入順序（即使加上 reverse=True 也一樣）——這是程式實作的結果，不是原題新增的規則。本站判題不使用這種有歧義的測資。",
  commonErrors: [
    E("把學生編號加進總分", "邏輯錯誤", 9, READ + "    student_id = row[0]\n    total = sum(row)\n    math_score = row[3]\n\n    students.append((student_id, total, math_score))\n\nstudents.sort(\n    key=lambda s: (s[1], s[2]),\n    reverse=True\n)\n" + TAIL, solution, "sum(row) 包含編號，編號大的學生總分被灌水。", "沒有切片 row[1:]。", "編號不是成績。", "2\n1 50 50 50 50 50\n9 50 50 50 50 49"),
    E("數學成績索引錯誤", "邏輯錯誤", 10, READ + "    student_id = row[0]\n    total = sum(row[1:])\n    math_score = row[2]\n\n    students.append((student_id, total, math_score))\n\nstudents.sort(\n    key=lambda s: (s[1], s[2]),\n    reverse=True\n)\n" + TAIL, solution, "row[2] 是英文。", "數索引時忘了編號佔了 0。", "畫出索引表：0 編號、1 國、2 英、3 數。", "3\n101 80 80 90 75 75\n102 90 90 70 75 75\n103 80 80 100 65 65"),
    E("只依總分排序", "邏輯錯誤", 15, READ + "    students.append((row[0], sum(row[1:]), row[3]))\n\nstudents.sort(key=lambda s: s[1], reverse=True)\n" + TAIL, solution, "總分相同時沒有比數學，維持輸入順序。", "漏了第二條件。", "用總分相同、數學不同的測資檢查。", "3\n102 90 90 70 75 75\n101 80 80 90 75 75\n103 80 80 100 65 65"),
    E("數學放在主要條件", "邏輯錯誤", 15, READ + "    students.append((row[0], sum(row[1:]), row[3]))\n\nstudents.sort(key=lambda s: (s[2], s[1]), reverse=True)\n" + TAIL, solution, "數學最高的 103 排到第一，但他總分較低。", "元組順序代表優先順序。", "第一優先放第一個位置。", "3\n101 80 80 90 75 75\n102 90 90 70 75 75\n103 80 80 100 65 65"),
    E("使用升冪排序", "邏輯錯誤", 16, READ + "    students.append((row[0], sum(row[1:]), row[3]))\n\nstudents.sort(key=lambda s: (s[1], s[2]))\n" + TAIL, solution, "總分低的排在前面。", "忘記 reverse=True。", "高分優先 → 降冪。"),
    E("lambda 欄位用錯（用到編號）", "邏輯錯誤", 15, READ + "    students.append((row[0], sum(row[1:]), row[3]))\n\nstudents.sort(key=lambda s: (s[0], s[1]), reverse=True)\n" + TAIL, solution, "s[0] 是編號，變成依編號排序。", "元組欄位位置記錯。", "寫註解：s = (編號, 總分, 數學)。"),
    E("輸出完整學生資料", "輸出格式錯誤", 20, READ + "    students.append((row[0], sum(row[1:]), row[3]))\n\nstudents.sort(key=lambda s: (s[1], s[2]), reverse=True)\n\nfor student in students:\n    print(student)", solution, "印出 (1, 389, 87)。", "沒有取 [0]。", "題目只要編號。"),
    E("以為資料都在同一行", "邏輯錯誤", 1, "data = list(map(int, input().split()))\nN = data[0]\nprint(N)", solution, "第一行只有 N，這樣只讀到 [5]，後面四行成績完全沒有被讀取。", "沒看清楚多行輸入格式。", "第一行 int(input())，之後迴圈每次讀一行。"),
    E("sum 的切片寫成 row[1:5]", "邏輯錯誤", 9, READ + "    student_id = row[0]\n    total = sum(row[1:5])\n    math_score = row[3]\n\n    students.append((student_id, total, math_score))\n\nstudents.sort(\n    key=lambda s: (s[1], s[2]),\n    reverse=True\n)\n" + TAIL, solution, "row[1:5] 只有索引 1～4，少了化學。", "切片右邊不含。", "到結尾直接寫 row[1:]。"),
    E("未處理總分相同（比較條件不完整）", "邏輯錯誤", 19, "N = int(input())\n\nstudents = []\n\nfor i in range(N):\n    row = list(map(int, input().split()))\n\n    student_id = row[0]\n    total = sum(row[1:])\n    math_score = row[3]\n\n    students.append([student_id, total, math_score])\n\nfor i in range(N-1):\n    for j in range(N-1-i):\n        a = students[j]\n        b = students[j+1]\n\n        if a[1] < b[1]:\n            students[j], students[j+1] = students[j+1], students[j]\n\nfor student in students:\n    print(student[0])", bubble,
      "氣泡排序只比總分，同分時不會依數學交換。", "條件只寫了一半。", "同分時要加上 a[1] == b[1] and a[2] < b[2]。", "3\n102 90 90 70 75 75\n101 80 80 90 75 75\n103 80 80 100 65 65"),
  ],
  hints: ["先比總分（高到低），總分相同再比數學（高到低），輸出編號。", "需要：多行 input()、row[0]、sum(row[1:])、row[3]、元組、sort(key=lambda …, reverse=True)。", "每位學生存 (編號, 總分, 數學) → students.sort(key=lambda s: (s[1], s[2]), reverse=True) → 印出 s[0]。", "N = int(input())\nstudents = []\nfor i in range(N):\n    row = list(map(int, input().split()))\n    students.append((row[0], ________, ________))\nstudents.sort(key=lambda s: (____, ____), reverse=____)\nfor student in students:\n    print(________)"],
  quizzes: [
    mathq("q1", "學生 1 的成績 91 73 87 71 67，總分是？", ["389"], "91+73+87+71+67 = 389。"),
    single("q2", "row = [1, 91, 73, 87, 71, 67]，數學成績是？", ["row[2]", "row[3]", "row[4]", "row[0]"], 1, "編號 0、國 1、英 2、數 3。"),
    predict("q3", "輸出是什麼？", "print((400, 90) > (400, 70), (410, 60) > (400, 100))", ["True True", "True False", "False True", "False False"], 0, "先比第一個；相同才比第二個。"),
    single("q4", "101 (總分400, 數學90)、102 (400, 70)、103 (390, 100) 的正確排名？", ["103, 101, 102", "101, 102, 103", "102, 101, 103", "101, 103, 102"], 1, "總分優先；同分才比數學。"),
    tf("q5", "lambda s: (s[1], s[2]) 和 def f(s): return (s[1], s[2]) 作用相同。", true, "lambda 是較精簡的函數寫法。"),
    fill("q6", "完成排序鍵（總分優先、數學次之）：", "students.sort(key=lambda s: (s[__], s[__]), reverse=True)", ["1, 2", "1,2"], "s = (編號, 總分, 數學)。"),
    bug("q7", "哪一行把編號算進總分？", "1  row = list(map(int, input().split()))\n2  total = sum(row)\n3  math_score = row[3]", ["第 1 行", "第 2 行", "第 3 行"], 1, "應為 sum(row[1:])。"),
    tf("q8", "原題規定：總分與數學都相同時，編號小的排前面。", false, "原題沒有規定第三條件。"),
    order("q9", "排出主要程式：", ["N = int(input())", "students = []", "for i in range(N):", "    row = list(map(int, input().split()))", "    students.append((row[0], sum(row[1:]), row[3]))", "students.sort(key=lambda s: (s[1], s[2]), reverse=True)"], "讀入、收集、排序。"),
  ],
  starterCode: "N = int(input())\n\nstudents = []\n\nfor i in range(N):\n    row = list(map(int, input().split()))\n\n    student_id = row[0]\n    total = ________      # 五科總分（不含編號）\n    math_score = ________ # 數學成績\n\n    students.append((student_id, total, math_score))\n\n# 先比總分，再比數學，都由高到低\nstudents.sort(key=________, reverse=True)\n\nfor student in students:\n    print(________)\n",
  testCases: tests as TestCase[],
  assignmentSettings: { defaultScore: 25 },
};
export default lesson;
