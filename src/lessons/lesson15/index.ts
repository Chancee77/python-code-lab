import type { LessonContent, TestCase } from "../../types";
import { L, E, single, tf, predict, fill, bug, order, flow } from "../helpers";
import solution from "./solution.py?raw";
import adv from "./alt_advanced.py?raw";
import tests from "./tests.json";

const lesson: LessonContent = {
  id: "15",
  plain: {
    known: ["N 個人名（1～100 個）。"],
    input: "第一行是 N；接下來 N 行，每行一個人名。",
    output: "依字母順序排好，一行一個名字。",
    rules: ["依照字母順序（字典序）排序。", "每個名字獨立一行輸出。"],
    easyToMiss: ["名字分好幾行輸入，要呼叫 N 次 input()。", "名字是文字，不要用 int()。", "是排序整個名字，不是排序名字裡的字母。", "原題沒有說明大小寫混合時怎麼排；本站測資都是「首字大寫、其餘小寫」，避免歧義。"],
  },
  scenario: { title: "整理名單", story: "在第二次世界大戰期間，辛德勒擬定名單保護許多猶太人的生命。這是一段沉重的歷史。本題延續原始題目的情境，任務很單純：把名單依字母順序整理好，方便查找。就像圖書館把作者姓名依字母排列一樣，先比第一個字母，相同再比第二個字母。" },
  inputDemo: { text: "3\nJohn\nMary\nAmy", pipeline: "multiLineNames", note: "第一行用 int(input()) 取得 N；之後每次 input() 讀一個名字。" },
  concepts: [
    { label: "字典序（字母順序）", to: "/math-lab/asc-desc", kind: "math" },
    { label: "input() 多行輸入", to: "/python/input", kind: "python" },
    { label: "append()", to: "/python/append", kind: "python" },
    { label: "字串排序", to: "/python/str-sort", kind: "python" },
    { label: "sort() / sorted()", to: "/python/sort", kind: "python" },
    { label: "for 迴圈", to: "/python/for", kind: "python" },
  ],
  algorithmSteps: ["讀入 N。", "建立空串列 names。", "重複 N 次：讀一行名字，append 到 names。", "names.sort() 依字母順序排序。", "逐一印出每個名字（print 會自動換行）。"],
  pseudocode: "讀入 N\nnames ← 空串列\n重複 N 次：\n    讀入一個名字，加入 names\n將 names 依字母順序排序\n對 names 中的每個名字：印出（每個一行）",
  flow: flow([["s", "start", "開始"], ["in", "io", "N = int(input())", [1]], ["c", "process", "names = []", [3]], ["l1", "loop", "還沒讀滿 N 個？", [5]],
    ["r", "io", "name = input()；append", [6, 7]], ["so", "process", "names.sort()", [9]], ["l2", "loop", "還有下一個名字？", [11]], ["o", "io", "print(name)", [12]], ["e", "end", "結束"]],
    [["s", "in"], ["in", "c"], ["c", "l1"], ["l1", "r", "是"], ["r", "l1", "", "left"], ["l1", "so", "否", "right"], ["so", "l2"], ["l2", "o", "是"], ["o", "l2", "", "left"], ["l2", "e", "否", "right"]]),
  referenceCodes: [
    { key: "main", label: "基礎版（append + sort）", description: "每一步都清楚：讀 N 次、加入串列、排序、逐行輸出。", code: solution },
    { key: "adv", label: "進階版（List Comprehension）", description: "一行讀入所有名字，用 sep=\"\\n\" 讓每個名字一行。", code: adv },
  ],
  lineExplanations: [
    L(1, "讀第一行並轉成整數 N。", "int(input())：第一行只有一個數字。", "知道接下來有幾個名字。", "N 不存在。", "寫成 input() 不轉換，range(N) 會 TypeError。", "忘記 int()。", "N = 3。"),
    L(3, "建立空串列，用來裝名字。", "[]。", "先準備好容器，才能一個個加入。", "names 不存在。", "放進迴圈裡會每次清空，最後只剩一個名字。", "初始化位置錯誤。", "names = []。"),
    L(5, "重複 N 次。", "for i in range(N)：i 沒有用到也沒關係，只是為了重複 N 次。", "有 N 行名字。", "只讀一次。", "range(N+1) 會多讀一次 → EOFError。", "次數錯誤。", "i = 0, 1, 2。"),
    L(6, "讀一行名字。", "input() 每呼叫一次就讀下一行。", "名字分在不同行。", "沒有讀名字。", "int(input()) 會 ValueError（名字不是數字）。", "對名字用 int()。", "第 1 次 'John'、第 2 次 'Mary'、第 3 次 'Amy'。"),
    L(7, "把名字加到串列最後面。", "append()。", "收集所有名字。", "names 一直是空的。", "寫成 names = name 會變成字串。", "忘記 append。", "['John'] → ['John','Mary'] → ['John','Mary','Amy']。"),
    L(9, "依字母順序排序。", "sort() 直接修改原串列；字串依字元的 Unicode 順序逐字比較。", "題目要求排序。", "保持輸入順序。", "加上 reverse=True 會變成反向字母順序。", "寫成 names = names.sort()。", "['Amy','John','Mary']。"),
    L(11, "逐一取出排序後的名字。", "for name in names。", "每個名字都要輸出。", "沒有輸出。", "—", "—"),
    L(12, "印出名字，print 預設結尾換行，所以一行一個。", "print(name)。", "題目要求一行一個名字。", "沒有輸出。", "print(names) 會印出 ['Amy', 'John', 'Mary']。", "直接印串列。"),
  ],
  advancedExplanation: "**字典序（Lexicographic order）**：先比第一個字元；相同就比第二個，依此類推。\n\n- Amy、John、Mary：第一個字母 A < J < M。\n- Alice、Amy、Anna：第一個都是 A；第二個字母 l < m < n。\n- An、Ann、Anna：前面都相同時，較短的（前綴）排前面。\n\n**大小寫**：Python 預設依 Unicode 編碼比較，所有大寫字母都排在小寫字母前面（'Z' < 'a'）。所以 `['bob', 'Zoe']` 排序後是 `['Zoe', 'bob']`。若要忽略大小寫，可用 `names.sort(key=str.lower)`。原題沒有說明混合大小寫的規則，本站判題只使用不會造成歧義的測資。\n\n**進階寫法**：`[input() for _ in range(N)]` 是 List Comprehension；`_` 表示「這個變數不會用到」；`print(*sorted(names), sep=\"\\n\")` 把每個名字用換行分隔。",
  commonErrors: [
    E("對名字使用 int()", "ValueError", 6, "N = int(input())\n\nnames = []\n\nfor i in range(N):\n    name = int(input())\n    names.append(name)\n\nnames.sort()\n\nfor name in names:\n    print(name)", solution, "'John' 不是數字，無法轉成整數。", "習慣性加 int()。", "只有數字資料才需要轉換。"),
    E("以為名字在同一行", "邏輯錯誤", 3, "N = int(input())\nnames = input().split()\nnames.sort()\nfor name in names:\n    print(name)", solution, "只讀了第二行 'John'，結果只輸出 John。", "沒看清楚「接下來的 N 行，每行有一個人名」。", "每行一個 → 迴圈中呼叫 input()。"),
    E("忘記 append()", "邏輯錯誤", 7, "N = int(input())\n\nnames = []\n\nfor i in range(N):\n    name = input()\n\nnames.sort()\n\nfor name in names:\n    print(name)", solution, "名字讀了卻沒有存，names 是空的，沒有任何輸出。", "漏寫一行。", "讀入後立刻加入串列。"),
    E("names 在迴圈內重新初始化", "邏輯錯誤", 6, "N = int(input())\n\nfor i in range(N):\n    names = []\n    name = input()\n    names.append(name)\n\nnames.sort()\n\nfor name in names:\n    print(name)", solution, "每次迴圈都清空，最後只剩最後一個名字 Amy。", "初始化位置錯誤。", "容器在迴圈前建立。"),
    E("使用 reverse=True", "邏輯錯誤", 9, "N = int(input())\n\nnames = []\n\nfor i in range(N):\n    name = input()\n    names.append(name)\n\nnames.sort(reverse=True)\n\nfor name in names:\n    print(name)", solution, "變成 Z→A 的反向順序。", "與第 14 題混淆。", "字母順序是由小到大（A→Z）。"),
    E("直接 print(names)", "輸出格式錯誤", 11, "N = int(input())\n\nnames = []\n\nfor i in range(N):\n    name = input()\n    names.append(name)\n\nnames.sort()\nprint(names)", solution, "輸出 ['Amy', 'John', 'Mary']。", "沒有逐行輸出。", "for 迴圈逐一 print。"),
    E("print(*names) 忘記 sep", "輸出格式錯誤", 10, "N = int(input())\n\nnames = []\n\nfor i in range(N):\n    name = input()\n    names.append(name)\n\nnames.sort()\nprint(*names)", solution, "名字擠在同一行，用空格分隔。", "print 預設 sep 是空格。", "print(*names, sep=\"\\n\")。"),
    E("排序了名字裡的字母", "邏輯錯誤", 7, "N = int(input())\n\nnames = []\n\nfor i in range(N):\n    name = input()\n    names.append(\"\".join(sorted(name)))\n\nnames.sort()\n\nfor name in names:\n    print(name)", solution, "John 變成 Jhno，名字被破壞了。", "排序對象錯誤。", "要排序的是「整個名字」構成的串列。"),
  ],
  hints: ["讀入 N 個名字（每行一個），依字母順序排好後一行一個印出。", "需要：int(input()) 讀 N、for 迴圈中 input()、append()、sort()、逐行 print。", "N = int(input()) → names = [] → 迴圈 N 次 append(input()) → names.sort() → for 逐行印出。", "N = int(input())\nnames = []\nfor i in range(N):\n    name = ________\n    names.________(name)\nnames.________()\nfor name in names:\n    print(name)"],
  quizzes: [
    single("q1", "Amy、Anna、Alice 排序後第一個是？", ["Amy", "Anna", "Alice"], 2, "第二個字母 l < m < n。"),
    predict("q2", "輸出是什麼？", "print(sorted(['Anna', 'Ann', 'An']))", ["['An', 'Ann', 'Anna']", "['Anna', 'Ann', 'An']", "['Ann', 'An', 'Anna']"], 0, "前綴較短者排前面。"),
    predict("q3", "輸出是什麼？", "print(sorted(['bob', 'Zoe']))", ["['bob', 'Zoe']", "['Zoe', 'bob']"], 1, "Unicode 中大寫字母都在小寫字母前面。"),
    tf("q4", "每呼叫一次 input()，就會讀取下一行輸入。", true, "所以要讀 N 行就呼叫 N 次。"),
    fill("q5", "讓每個名字各占一行：", "print(*names, sep=\"____\")", ["\\n"], "\\n 代表換行。"),
    bug("q6", "為什麼最後只輸出一個名字？", "for i in range(N):\n    names = []\n    names.append(input())", ["range 錯", "names = [] 放在迴圈裡，每次都被清空", "append 拼錯"], 1, "容器要在迴圈前建立。"),
    order("q7", "排出基礎版本：", ["N = int(input())", "names = []", "for i in range(N):", "    names.append(input())", "names.sort()", "print(*names, sep=\"\\n\")"], "讀 N、建立串列、讀名字、排序、輸出。"),
  ],
  starterCode: "N = int(input())\n\nnames = []\n\nfor i in range(N):\n    name = input()\n    names.____(name)      # 把名字加入串列\n\nnames.____()             # 依字母順序排序\n\nfor name in names:\n    print(____)          # 一行一個名字\n",
  testCases: tests as TestCase[],
  assignmentSettings: { defaultScore: 25 },
};
export default lesson;
