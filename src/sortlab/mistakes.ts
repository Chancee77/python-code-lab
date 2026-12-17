// 常見錯誤診療室：22 個錯誤。每一個的「錯誤程式」與「正確程式」都會在頁面上用真正的 Python 執行；
// expected 是正確程式在 stdin 下的輸出，由 tests/sortlab-mistakes.test.ts 用 Pyodide 驗證（錯誤程式的結果必須不同）。
export interface Mistake {
  id: number;
  title: string;
  kind: "邏輯錯誤" | "格式錯誤" | "TypeError" | "ValueError" | "IndexError" | "SyntaxError" | "IndentationError";
  wrong: string;
  right: string;
  stdin: string;
  expected: string;
  cause: string;
  picture: string; // 文字圖解
  fix: string;
}

const BUB = (inner: string, cmp = ">") => `numbers = [5, 3, 8, 1, 4]\nn = len(numbers)\nfor i in range(n - 1):\n    for j in range(${inner}):\n        if numbers[j] ${cmp} numbers[j + 1]:\n            numbers[j], numbers[j + 1] = numbers[j + 1], numbers[j]\nprint(numbers)`;
const SEL = (upd: string) => `numbers = [5, 3, 8, 1, 4]\nn = len(numbers)\nfor i in range(n - 1):\n    min_index = i\n    for j in range(i + 1, n):\n        if numbers[j] < numbers[min_index]:\n            ${upd}\n    numbers[i], numbers[min_index] = numbers[min_index], numbers[i]\nprint(numbers)`;
const INS = (shift: boolean) => `numbers = [5, 3, 8, 1, 4]\nn = len(numbers)\nfor i in range(1, n):\n    key_value = numbers[i]\n    j = i - 1\n    while j >= 0 and numbers[j] > key_value:\n${shift ? "        numbers[j + 1] = numbers[j]\n" : ""}        j -= 1\n    numbers[j + 1] = key_value\nprint(numbers)`;
const B021 = (key: string, mathIdx = 3) => `N = int(input())\nstudents = []\nfor i in range(N):\n    row = list(map(int, input().split()))\n    students.append((row[0], sum(row[1:]), row[${mathIdx}]))\nstudents.sort(key=lambda s: ${key}, reverse=True)\nfor s in students:\n    print(s[0])`;

export const MISTAKES: Mistake[] = [
  { id: 1, title: "忘記把輸入轉成整數", kind: "邏輯錯誤", stdin: "3 12 9 100",
    wrong: "data = input().split()\narr = data[1:]\narr.sort()\nprint(*arr)", right: "data = list(map(int, input().split()))\narr = data[1:]\narr.sort()\nprint(*arr)", expected: "9 12 100",
    cause: "input().split() 得到的是字串串列。字串逐字比較：'1' < '9'，所以 '100'、'12' 排在 '9' 前面。", picture: "'100' vs '9'：先比 '1' 和 '9' → '1' 比較小 → '100' 排前面（錯）\n100 vs 9：數值 100 > 9 → 9 排前面（對）", fix: "用 list(map(int, input().split())) 轉成整數。" },
  { id: 2, title: "把資料筆數 N 也一起排序", kind: "邏輯錯誤", stdin: "3 12 9 100",
    wrong: "data = list(map(int, input().split()))\ndata.sort()\nprint(*data)", right: "data = list(map(int, input().split()))\narr = data[1:]\narr.sort()\nprint(*arr)", expected: "9 12 100",
    cause: "第一個數字 3 是「有幾筆」，不是資料。直接排序 data 會把 3 也排進去。", picture: "data = [3 | 12, 9, 100]\n        ↑N   ↑ 真正的資料 data[1:]", fix: "先用 data[1:] 取出資料再排序。" },
  { id: 3, title: "由大到小卻忘記 reverse=True", kind: "邏輯錯誤", stdin: "3 1 3 2",
    wrong: "data = list(map(int, input().split()))\nassets = data[1:]\nassets.sort()\nprint(*assets)", right: "data = list(map(int, input().split()))\nassets = data[1:]\nassets.sort(reverse=True)\nprint(*assets)", expected: "3 2 1",
    cause: "sort() 預設是由小到大（reverse=False）。", picture: "sort()             → 1 2 3（升冪）\nsort(reverse=True) → 3 2 1（降冪）", fix: "加上 reverse=True（T 要大寫）。" },
  { id: 4, title: "以為 sort() 會回傳排序後的串列", kind: "TypeError", stdin: "",
    wrong: "nums = [3, 1, 2]\nresult = nums.sort()\nprint(result[0])", right: "nums = [3, 1, 2]\nnums.sort()\nprint(nums[0])", expected: "1",
    cause: "sort() 直接修改原串列，回傳值是 None。對 None 取索引 → TypeError。", picture: "nums.sort()  →  nums 被改成 [1, 2, 3]\n     ↓ 回傳\n   None  → result", fix: "排序後使用 nums 本身；或改用 result = sorted(nums)。" },
  { id: 5, title: "print(numbers.sort())", kind: "邏輯錯誤", stdin: "",
    wrong: "numbers = [3, 1, 2]\nprint(numbers.sort())", right: "numbers = [3, 1, 2]\nnumbers.sort()\nprint(numbers)", expected: "[1, 2, 3]",
    cause: "print 印的是 sort() 的回傳值 None，不是串列。", picture: "print( numbers.sort() )\n        └── 回傳 None ──→ 印出 None", fix: "分成兩行：先 sort()，再 print(numbers)。" },
  { id: 6, title: "多行輸入忘記使用迴圈", kind: "邏輯錯誤", stdin: "3\nTom\nAmy\nBob",
    wrong: "N = int(input())\nname = input()\nnames = [name]\nnames.sort()\nfor n in names:\n    print(n)", right: "N = int(input())\nnames = []\nfor i in range(N):\n    names.append(input())\nnames.sort()\nfor n in names:\n    print(n)", expected: "Amy\nBob\nTom",
    cause: "每呼叫一次 input() 只讀一行。名字有 N 行，就要讀 N 次。", picture: "第 1 行 3    ← int(input())\n第 2 行 Tom  ← input()\n第 3 行 Amy  ← 沒有被讀！\n第 4 行 Bob  ← 沒有被讀！", fix: "用 for i in range(N): 重複讀取。" },
  { id: 7, title: "讀取資料後忘記 append", kind: "邏輯錯誤", stdin: "3\nTom\nAmy\nBob",
    wrong: "N = int(input())\nnames = []\nfor i in range(N):\n    name = input()\nnames.sort()\nfor n in names:\n    print(n)", right: "N = int(input())\nnames = []\nfor i in range(N):\n    name = input()\n    names.append(name)\nnames.sort()\nfor n in names:\n    print(n)", expected: "Amy\nBob\nTom",
    cause: "name 每一圈都被新的名字覆蓋，從來沒有放進 names，所以 names 一直是空串列、沒有輸出。", picture: "name: 'Tom' → 'Amy' → 'Bob'（被覆蓋）\nnames: [] → [] → []", fix: "在迴圈內（縮排）加上 names.append(name)。" },
  { id: 8, title: "第一個元素用了錯誤的索引", kind: "邏輯錯誤", stdin: "",
    wrong: "scores = [90, 85, 77]\nprint('第一名', scores[1])", right: "scores = [90, 85, 77]\nprint('第一名', scores[0])", expected: "第一名 90",
    cause: "索引從 0 開始，scores[1] 是第二個元素。", picture: "索引:  0   1   2\n值:   90  85  77", fix: "第一個元素用 [0]，最後一個用 [len − 1] 或 [-1]。" },
  { id: 9, title: "IndexError：比較相鄰元素超出範圍", kind: "IndexError", stdin: "",
    wrong: "numbers = [8, 3, 6]\nfor i in range(len(numbers)):\n    print(numbers[i] > numbers[i + 1])", right: "numbers = [8, 3, 6]\nfor i in range(len(numbers) - 1):\n    print(numbers[i] > numbers[i + 1])", expected: "True\nFalse",
    cause: "i 走到最後一個索引 2 時，i + 1 = 3 不存在。", picture: "[8, 3, 6] □\n       i ↑ ↑ i+1 = 3（不存在）", fix: "需要 i + 1 時，迴圈只跑到 len − 2：range(len(numbers) - 1)。" },
  { id: 10, title: "TypeError：字串和整數相加", kind: "TypeError", stdin: "",
    wrong: "total = 389\nprint('總分：' + total)", right: "total = 389\nprint('總分：' + str(total))", expected: "總分：389",
    cause: "+ 不能把 str 和 int 直接接在一起。", picture: "'總分：' + 389\n  str      int   → TypeError", fix: "用 str(total) 轉成字串，或寫成 print('總分：', total)。" },
  { id: 11, title: "ValueError：整行直接用 int()", kind: "ValueError", stdin: "3 12 9",
    wrong: "N = int(input())\nprint(N)", right: "data = list(map(int, input().split()))\nprint(data[0])", expected: "3",
    cause: "int('3 12 9') 字串裡有空格，不是單一整數。", picture: "int('3 12 9')  ✗\nint('3'), int('12'), int('9')  ✓  ← 先 split()", fix: "同一行有多個數字時，先 split() 再逐一轉整數。" },
  { id: 12, title: "SyntaxError：for 後面忘記冒號", kind: "SyntaxError", stdin: "",
    wrong: "for x in [3, 1]\n    print(x)", right: "for x in [3, 1]:\n    print(x)", expected: "3\n1",
    cause: "for、if、while、def 這一行的最後都要有冒號 :。", picture: "for x in [3, 1] :  ← 這個冒號表示「下面縮排的是我的內容」", fix: "補上冒號。" },
  { id: 13, title: "IndentationError：迴圈內容沒有縮排", kind: "IndentationError", stdin: "",
    wrong: "for x in [3, 1]:\nprint(x)", right: "for x in [3, 1]:\n    print(x)", expected: "3\n1",
    cause: "Python 用縮排判斷哪些程式屬於迴圈。冒號後面一定要有縮排的程式。", picture: "for x in [3, 1]:\n····print(x)   ← 4 個空格", fix: "迴圈內容縮排 4 個空格。" },
  { id: 14, title: "巢狀迴圈縮排錯誤：print 放進迴圈裡", kind: "邏輯錯誤", stdin: "",
    wrong: "numbers = [5, 3, 8, 1, 4]\nn = len(numbers)\nfor i in range(n - 1):\n    for j in range(n - i - 1):\n        if numbers[j] > numbers[j + 1]:\n            numbers[j], numbers[j + 1] = numbers[j + 1], numbers[j]\n    print(numbers)", right: BUB("n - i - 1"), expected: "[1, 3, 4, 5, 8]",
    cause: "print 縮排了 4 格，屬於外層迴圈，每一輪都印一次。", picture: "for i ...:          ← 外層\n    for j ...:      ← 內層\n        ...\n    print()  ← 屬於外層，每輪都執行\nprint()      ← 不縮排，全部做完才執行一次", fix: "print 不縮排，放在所有迴圈之後。" },
  { id: 15, title: "氣泡排序的比較範圍錯誤", kind: "邏輯錯誤", stdin: "",
    wrong: BUB("n - i - 2"), right: BUB("n - i - 1"), expected: "[1, 3, 4, 5, 8]",
    cause: "每一輪少比較最後一對，最右邊的數字永遠沒有被比到。", picture: "第 1 輪應比較：(0,1)(1,2)(2,3)(3,4)\nn-i-2 只比到：(0,1)(1,2)(2,3)  ← 漏了 (3,4)", fix: "內層範圍是 range(n - i - 1)。" },
  { id: 16, title: "選擇排序沒有更新 min_index", kind: "邏輯錯誤", stdin: "",
    wrong: SEL("pass"), right: SEL("min_index = j"), expected: "[1, 3, 4, 5, 8]",
    cause: "找到更小的值卻沒有記下它的位置，最後只是自己和自己交換。", picture: "min_index = i → 找到更小的 j → ✗ 沒有改成 j\n交換 numbers[i] 和 numbers[i]（沒變）", fix: "在 if 裡加上 min_index = j。" },
  { id: 17, title: "插入排序忘記把大的元素往右移", kind: "邏輯錯誤", stdin: "",
    wrong: INS(false), right: INS(true), expected: "[1, 3, 4, 5, 8]",
    cause: "j 往左走了，但比較大的元素沒有往右讓位，key_value 放下時蓋掉了別的數字。", picture: "應該：[3, 5, 8, _] ← 8 右移、5 右移…\n實際：沒有移動，key_value 直接覆蓋", fix: "while 迴圈內加上 numbers[j + 1] = numbers[j]。" },
  { id: 18, title: "把學生編號加進總分", kind: "邏輯錯誤", stdin: "",
    wrong: "row = [1, 91, 73, 87, 71, 67]\ntotal = sum(row)\nprint(total)", right: "row = [1, 91, 73, 87, 71, 67]\ntotal = sum(row[1:])\nprint(total)", expected: "389",
    cause: "row[0] 是編號 1，不是成績。", picture: "row = [ 1 | 91, 73, 87, 71, 67 ]\n       編號  └── 五科成績 row[1:] ──┘", fix: "用 sum(row[1:])。" },
  { id: 19, title: "數學成績的索引錯誤", kind: "邏輯錯誤", stdin: "2\n1 80 90 70 80 80\n2 80 70 90 80 80",
    wrong: B021("(s[1], s[2])", 2), right: B021("(s[1], s[2])", 3), expected: "2\n1",
    cause: "row[2] 是英文，不是數學。兩人總分都是 400，比錯科目就排錯。", picture: "索引: 0    1    2    3    4    5\n     編號 國文 英文 數學 物理 化學", fix: "數學是 row[3]。" },
  { id: 20, title: "多條件排序的優先順序寫反", kind: "邏輯錯誤", stdin: "2\n1 90 90 90 90 90\n2 60 60 100 60 60",
    wrong: B021("(s[2], s[1])"), right: B021("(s[1], s[2])"), expected: "1\n2",
    cause: "tuple 先比第一項。(數學, 總分) 會變成「數學優先」。", picture: "(總分, 數學)：(450, 90) > (340, 100) → 1 號在前 ✓\n(數學, 總分)：(90, 450) < (100, 340) → 2 號在前 ✗", fix: "第一項放總分，第二項放數學。" },
  { id: 21, title: "把編號最大的歌當成最熱門", kind: "邏輯錯誤", stdin: "6 55 33 44 33 22 33",
    wrong: "data = list(map(int, input().split()))\nsongs = data[1:]\nbest = max(songs)\nprint(best, songs.count(best))", right: "data = list(map(int, input().split()))\nsongs = data[1:]\nbest = max(songs, key=songs.count)\nprint(best, songs.count(best))", expected: "33 3",
    cause: "max(songs) 比的是「編號大小」，熱門要比的是「次數」。", picture: "編號最大：55（1 次）\n次數最多：33（3 次） ← 答案", fix: "max(songs, key=songs.count) 或用字典 max(counts, key=counts.get)。" },
  { id: 22, title: "輸出格式錯誤：印出了中括號", kind: "格式錯誤", stdin: "3 1 3 2",
    wrong: "data = list(map(int, input().split()))\nassets = sorted(data[1:], reverse=True)\nprint(assets)", right: "data = list(map(int, input().split()))\nassets = sorted(data[1:], reverse=True)\nprint(*assets)", expected: "3 2 1",
    cause: "print(串列) 會印出 Python 的串列寫法 [3, 2, 1]，題目要的是用空格分開。", picture: "print(assets)  → [3, 2, 1]  ✗\nprint(*assets) → 3 2 1      ✓", fix: "用 print(*assets) 或 print(' '.join(map(str, assets)))。" },
];
