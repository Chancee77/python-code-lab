import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type { LessonId } from "../../types";
import { lessonById } from "../../lessons/catalog";
import { useLesson } from "../../hooks/useLesson";
import Workspace from "../../components/execution/Workspace";
import TraceViewer from "../../components/execution/TraceViewer";
import Flowchart from "../../components/execution/Flowchart";
import { runner } from "../../services/pythonRunner";
import { LineNotes, Quiz, CheckLine, norm, type LineNote, type QQ } from "../ui";
import { useSortLab } from "../store";
import { InputPipeline } from "./S0to3";
import { Loader2 } from "lucide-react";

export const PROBLEM_IDS: LessonId[] = ["13", "14", "15", "16"];

interface ProblemTeach {
  flow: [string, string][]; // 讀取→整理→處理→輸出
  concepts: { title: string; body: string }[];
  lines: LineNote[];
  level1: QQ[];
  pipeline: boolean;
}

const MAP_NOTE: LineNote = {
  code: "data = list(map(int, input().split()))", syntax: "input()、split()、map()、int()、list()", plain: "讀進一整行，依空白切開，每一段轉成整數，最後變成串列。（下方有逐步拆解動畫）",
  why: "題目把 N 和所有資料放在同一行，要一次讀進來再分開。", before: "鍵盤輸入：6 55 33 44 33 22 33", after: "data = [6, 55, 33, 44, 33, 22, 33]", vars: "data：list of int",
  ifDeleted: "沒有任何資料可以處理。", mistake: "少了 int → 都是字串；少了 list → 不能用 data[0] 取值。",
};

const TEACH: Record<string, ProblemTeach> = {
  "13": {
    pipeline: true,
    flow: [["讀取", "讀一行：N 和 N 個歌曲編號"], ["整理", "去掉 N，取出歌曲串列"], ["處理", "用字典數每首歌被點幾次，找次數最多的"], ["輸出", "印出「歌曲編號 次數」"]],
    concepts: [
      { title: "計數（頻率）", body: "對每個不同的值，記錄它出現了幾次。55 33 44 33 22 33 → 33 出現 3 次。" },
      { title: "最大值 ≠ 最大編號", body: "要找的是「次數」最大，再回報那首歌的編號。編號最大的 55 只被點了 1 次。" },
      { title: "為什麼不用一億格的串列", body: "歌曲編號可到 100000000，但 N ≤ 20：字典只存出現過的歌，最多 20 筆。" },
      { title: "原題保證", body: "原題說最熱門的歌曲只有一首，所以不用處理「次數並列」的情況；本站測資也沒有並列。" },
    ],
    lines: [
      MAP_NOTE,
      { code: "N = data[0]", syntax: "索引", plain: "第一個數字是明信片張數。", after: "N = 6", why: "讓程式知道有幾張（這題其實用 data[1:] 就夠了，但寫出來比較清楚）。", ifDeleted: "本解法沒有用到 N，刪掉仍可執行；但要記得 N 不是歌曲。", mistake: "把 N 也當成歌曲一起數。", vars: "N：int" },
      { code: "songs = data[1:]", syntax: "切片", plain: "從索引 1 到最後，也就是所有歌曲編號。", before: "data = [6, 55, 33, 44, 33, 22, 33]", after: "songs = [55, 33, 44, 33, 22, 33]", ifDeleted: "下一段的 songs 不存在 → NameError。", mistake: "寫成 data[0:] 會把 N 也算進去；若 N 剛好等於某首歌的編號，答案會錯。", why: "把「筆數」和「資料」分開。", vars: "songs：list of int" },
      { code: "counts = {}", syntax: "空字典", plain: "準備一張「歌曲 → 次數」的記錄表。", after: "counts = {}", why: "字典可以用歌曲編號直接找到它的次數。", ifDeleted: "下一行 counts 不存在 → NameError。", mistake: "寫成 counts = [] 是串列，不能用歌曲編號當鍵。", before: "（沒有 counts）", vars: "counts：dict" },
      { code: "for song in songs:", syntax: "for 迴圈", plain: "一張一張看明信片。", vars: "song 依序是 55、33、44、33、22、33", why: "每張都要記錄。", before: "counts = {}", after: "迴圈結束：{55: 1, 33: 3, 44: 1, 22: 1}", ifDeleted: "沒辦法逐張計數。", mistake: "忘記冒號或下一行沒縮排 → SyntaxError / IndentationError。" },
      { code: "    counts[song] = counts.get(song, 0) + 1", syntax: "dict.get(鍵, 預設值)", plain: "取出這首歌目前的次數（沒有就當 0），加 1 再存回去。", before: "第二次讀到 33：{55: 1, 33: 1, 44: 1}", after: "{55: 1, 33: 2, 44: 1}", why: "get 的預設值 0 讓第一次出現的歌不會 KeyError。", ifDeleted: "counts 永遠是空的，max 會出錯 ValueError。", mistake: "寫成 counts[song] += 1 → 第一次遇到時 KeyError。", vars: "counts[song]：這首歌的次數" },
      { code: "best_song = max(counts, key=counts.get)", syntax: "max + key", plain: "在所有歌曲（字典的鍵）裡，找 counts.get(歌曲) 最大的那首。", before: "{55: 1, 33: 3, 44: 1, 22: 1}", after: "best_song = 33", why: "要的是次數最多的歌曲編號。", ifDeleted: "下一行 best_song 不存在 → NameError。", mistake: "寫成 max(counts) 會得到編號最大的 55。", vars: "best_song：int" },
      { code: "print(best_song, counts[best_song])", syntax: "print 多個值", plain: "印出歌曲編號和次數，中間自動空一格。", after: "輸出：33 3", why: "題目要求「編號 次數」。", ifDeleted: "沒有輸出，全部判錯。", mistake: "印成 print(best_song + counts[best_song]) 會變成加法。", before: "best_song = 33", vars: "—" },
    ],
    level1: [
      { id: "p13a", q: "輸入 6 55 33 44 33 22 33，songs 是？", options: ["[6, 55, 33, 44, 33, 22, 33]", "[55, 33, 44, 33, 22, 33]", "[55, 33, 44, 22]", "[33]"], answer: 1, why: "data[1:] 去掉第一個 N。" },
      { id: "p13b", q: "預測輸出", code: "counts = {}\nfor s in [7, 9, 7]:\n    counts[s] = counts.get(s, 0) + 1\nprint(counts)", options: ["{7: 2, 9: 1}", "{7: 1, 9: 1}", "[2, 1]", "KeyError"], answer: 0, why: "7 出現兩次、9 一次。" },
      { id: "p13c", q: "追蹤：讀完 55、33、44、33 後，counts[33] 是？", options: ["1", "2", "3", "33"], answer: 1, why: "到目前為止 33 出現 2 次。" },
      { id: "p13d", q: "max(counts, key=counts.get) 回傳的是？", options: ["最多的次數", "次數最多的歌曲編號", "編號最大的歌", "字典"], answer: 1, why: "比較的是 get 出來的次數，回傳的是鍵。" },
    ],
  },
  "14": {
    pipeline: true,
    flow: [["讀取", "讀一行：N 和 N 筆資產"], ["整理", "去掉 N，取出資產串列"], ["處理", "由大到小排序（氣泡排序或 sort(reverse=True)）"], ["輸出", "用空格分開印出"]],
    concepts: [
      { title: "降冪排序", body: "由大到小。內建：assets.sort(reverse=True)；自己寫氣泡排序時，左邊比右邊「小」就交換。" },
      { title: "N 不是資產", body: "第一個數字是人數，要用 data[1:] 去掉，否則人數會被排進結果裡。" },
      { title: "比較次數", body: "N 筆資料的氣泡排序（基礎版）比較 N(N−1)/2 次：N = 6 時 15 次。" },
      { title: "一定要轉整數", body: "字串排序時 '9' > '10'，要用 int 轉成整數才會照數值大小。" },
    ],
    lines: [
      { ...MAP_NOTE, before: "鍵盤輸入：3 1 3 2", after: "data = [3, 1, 3, 2]" },
      { code: "N = data[0]", syntax: "索引", plain: "第一個數字是富豪人數。", after: "N = 3", why: "迴圈範圍要用到 N。", ifDeleted: "range(N - 1) 中 N 不存在 → NameError。", mistake: "以為 N 也是資產。", before: "data = [3, 1, 3, 2]", vars: "N：int" },
      { code: "assets = data[1:]", syntax: "切片", plain: "所有資產。", before: "data = [3, 1, 3, 2]", after: "assets = [1, 3, 2]", why: "把人數和資料分開。", ifDeleted: "assets 不存在 → NameError。", mistake: "直接排序 data，人數 3 也會被排進去。", vars: "assets：list of int" },
      { code: "for i in range(N - 1):", syntax: "外層迴圈", plain: "第幾輪：每輪把一個最小值推到最右邊。", vars: "i：0 … N−2", why: "N 個數字最多 N − 1 輪。", before: "assets = [1, 3, 2]", after: "全部輪完：[3, 2, 1]", ifDeleted: "只做一輪排不完。", mistake: "range(N) 會多做一輪（結果仍對，但浪費）。" },
      { code: "    for j in range(N - 1 - i):", syntax: "內層迴圈", plain: "這一輪要比較的位置 j。", vars: "i=0 時 j：0、1", why: "右邊 i 個已確定，不用再比。", before: "—", after: "—", ifDeleted: "沒有比較，什麼都不會變。", mistake: "range(N) → j + 1 超出範圍 IndexError。" },
      { code: "        if assets[j] < assets[j + 1]:", syntax: "比較", plain: "左邊比右邊小嗎？（由大到小時，小的要往右）", before: "assets = [1, 3, 2]（j = 0）", after: "1 < 3 → True", why: "決定要不要交換。", ifDeleted: "每次都交換，結果錯誤。", mistake: "用 > 會變成由小到大。", vars: "assets[j]、assets[j+1]" },
      { code: "            assets[j], assets[j + 1] = assets[j + 1], assets[j]", syntax: "交換", plain: "左右交換。", before: "[1, 3, 2]", after: "[3, 1, 2]", why: "把大的往左移。", ifDeleted: "永遠不會改變順序。", mistake: "分兩行寫且沒有 temp → 數字被覆蓋。", vars: "assets" },
      { code: "print(*assets)", syntax: "星號拆開", plain: "把串列拆成多個值傳給 print，中間用空格分開。", before: "assets = [3, 2, 1]", after: "輸出：3 2 1", why: "題目要求用空格分開，不要中括號。", ifDeleted: "沒有輸出。", mistake: "print(assets) 會印出 [3, 2, 1]，格式錯誤。", vars: "—" },
    ],
    level1: [
      { id: "p14a", q: "要由大到小，氣泡排序的 if 應該寫？", options: ["assets[j] > assets[j + 1]", "assets[j] < assets[j + 1]", "assets[j] == assets[j + 1]", "assets[j] != assets[j + 1]"], answer: 1, why: "左邊比較小就交換，大的會往左。" },
      { id: "p14b", q: "預測輸出", code: "a = [3, 2, 1]\nprint(*a)", options: ["[3, 2, 1]", "3 2 1", "321", "*a"], answer: 1, why: "* 把串列拆開，print 用空格分隔。" },
      { id: "p14c", q: "追蹤：[1, 3, 2] 第一輪（i=0）結束後？", options: ["[3, 2, 1]", "[3, 1, 2]", "[1, 3, 2]", "[1, 2, 3]"], answer: 0, why: "j=0：1<3 交換 → [3,1,2]；j=1：1<2 交換 → [3,2,1]。" },
      { id: "p14d", q: "有重複數字（例如 5 5 3）時？", options: ["會出錯", "相同的數字都要保留", "只印一次", "要先刪掉"], answer: 1, why: "排序不會刪除資料。" },
    ],
  },
  "15": {
    pipeline: false,
    flow: [["讀取", "先讀 N，再讀 N 行名字"], ["整理", "每個名字 append 到串列"], ["處理", "依字母順序排序 names.sort()"], ["輸出", "一行印一個名字"]],
    concepts: [
      { title: "字串的字典順序", body: "從第一個字母開始一個一個比，不同時就分出大小；前面都相同時，較短的比較小（Ann < Anna）。" },
      { title: "大小寫", body: "大寫字母的編碼比小寫小；原題的名字使用相同的大小寫規則，直接 sort() 即可。" },
      { title: "多行輸入", body: "名字一行一個，所以要用迴圈呼叫 N 次 input()。" },
      { title: "重複姓名", body: "排序不會刪除資料，相同的名字都要印出。" },
    ],
    lines: [
      { code: "N = int(input())", syntax: "int(input())", plain: "第一行是人數，轉成整數。", before: "第一行輸入：3", after: "N = 3", why: "range 需要整數。", ifDeleted: "不知道要讀幾行。", mistake: "忘記 int → range('3') TypeError。", vars: "N：int" },
      { code: "names = []", syntax: "空串列", plain: "準備裝名字的串列。", before: "—", after: "names = []", why: "append 前要先有串列。", ifDeleted: "names 不存在 → NameError。", mistake: "寫在 for 迴圈裡面 → 每圈都被清空。", vars: "names：list" },
      { code: "for i in range(N):", syntax: "for + range", plain: "重複 N 次，每次讀一個名字。", vars: "i：0 … N−1", why: "名字有 N 行。", before: "names = []", after: "names = ['Tom', 'Amy', 'Bob']", ifDeleted: "只能讀一個名字。", mistake: "range(N - 1) 少讀一個名字。" },
      { code: "    name = input()", syntax: "input()", plain: "讀一整行名字（字串，不用轉型）。", before: "—", after: "name = 'Tom'", why: "每次讀一行。", ifDeleted: "沒有名字可以加入。", mistake: "寫成 int(input()) → ValueError。", vars: "name：str" },
      { code: "    names.append(name)", syntax: "append", plain: "加到串列最後面。", before: "['Tom']", after: "['Tom', 'Amy']", why: "保存所有名字。", ifDeleted: "names 永遠是空的，沒有輸出。", mistake: "沒有縮排 → 只加入最後一個名字。", vars: "names" },
      { code: "names.sort()", syntax: "sort()", plain: "依字母順序（升冪）排序。", before: "['Tom', 'Amy', 'Bob']", after: "['Amy', 'Bob', 'Tom']", why: "題目要求依字母順序。", ifDeleted: "依輸入順序輸出，答案錯。", mistake: "names = names.sort() → None。", vars: "names" },
      { code: "for name in names:", syntax: "for 走訪", plain: "一個一個拿出名字。", vars: "name：'Amy' → 'Bob' → 'Tom'", why: "每行印一個。", before: "—", after: "—", ifDeleted: "沒有輸出。", mistake: "print(names) 一次印出整個串列，格式錯誤。" },
      { code: "    print(name)", syntax: "print", plain: "印出一個名字並換行。", before: "—", after: "Amy\nBob\nTom", why: "題目要求一行一個。", ifDeleted: "沒有輸出。", mistake: "print(name, end=' ') 會印在同一行。", vars: "—" },
    ],
    level1: [
      { id: "p15a", q: "'Anna' 和 'Ann' 排序後誰在前？", options: ["'Anna'", "'Ann'"], answer: 1, why: "前三個字母相同，較短的 Ann 比較小。" },
      { id: "p15b", q: "預測輸出", code: "a = ['Tom', 'Amy', 'Bob']\na.sort()\nprint(a[0])", options: ["Tom", "Amy", "Bob", "None"], answer: 1, why: "A < B < T。" },
      { id: "p15c", q: "N = 3 時，for i in range(N) 會呼叫 input() 幾次？", options: ["2", "3", "4", "1"], answer: 1, why: "i = 0、1、2 共 3 次。" },
      { id: "p15d", q: "名字要不要用 int() 轉型？", options: ["要", "不要，名字是字串"], answer: 1, why: "int('Amy') 會 ValueError。" },
    ],
  },
  "16": {
    pipeline: false,
    flow: [["讀取", "先讀 N，再讀 N 行（編號＋五科成績）"], ["整理", "每位學生存 (編號, 總分, 數學)"], ["處理", "依 (總分, 數學) 由高到低排序"], ["輸出", "一行印一個編號"]],
    concepts: [
      { title: "多條件排序", body: "先比總分；總分相同才比數學；都由高到低。用 tuple (總分, 數學) 當 key。" },
      { title: "tuple 逐項比較", body: "(400, 90) > (400, 85)：第一項相同比第二項。(390, 100) < (400, 85)：第一項就分出大小，不會加總。" },
      { title: "總分不含編號", body: "row = [編號, 國, 英, 數, 物, 化]，總分 = sum(row[1:])；數學是 row[3]。" },
      { title: "完全同分", body: "若總分和數學都相同，原題沒有規定；Python 的穩定排序會保留輸入順序。本站不會自行加上「比編號」的規則當作原題要求。" },
    ],
    lines: [
      { code: "N = int(input())", syntax: "int(input())", plain: "第一行是學生人數。", before: "第一行輸入：3", after: "N = 3", why: "決定要讀幾行。", ifDeleted: "不知道要讀幾行。", mistake: "忘記 int → TypeError。", vars: "N：int" },
      { code: "students = []", syntax: "空串列", plain: "裝每位學生整理好的資料。", before: "—", after: "students = []", why: "之後要排序。", ifDeleted: "NameError。", mistake: "放進迴圈內每圈都被清空。", vars: "students：list" },
      { code: "for i in range(N):", syntax: "for + range", plain: "每位學生讀一行。", vars: "i：0 … N−1", why: "有 N 行成績。", before: "—", after: "—", ifDeleted: "只讀一位。", mistake: "range(N - 1) 少讀一位。" },
      { code: "    row = list(map(int, input().split()))", syntax: "map(int, input().split())", plain: "把一行「編號 國 英 數 物 化」變成整數串列。", before: "輸入：1 91 73 87 71 67", after: "row = [1, 91, 73, 87, 71, 67]", why: "要分別取出編號與成績。", ifDeleted: "沒有成績資料。", mistake: "少了 int → sum 時 TypeError。", vars: "row：list of int" },
      { code: "    student_id = row[0]", syntax: "索引", plain: "第一個是編號。", before: "row = [1, 91, 73, 87, 71, 67]", after: "student_id = 1", why: "最後要輸出編號。", ifDeleted: "輸出時沒有編號。", mistake: "把編號也加進總分。", vars: "student_id：int" },
      { code: "    total = sum(row[1:])", syntax: "sum + 切片", plain: "五科成績加總，不含編號。", before: "row[1:] = [91, 73, 87, 71, 67]", after: "total = 389", why: "第一排序條件。", ifDeleted: "沒有總分可比。", mistake: "sum(row) 會多加編號。", vars: "total：int" },
      { code: "    math_score = row[3]", syntax: "索引", plain: "數學在索引 3（編號 0、國 1、英 2、數 3）。", before: "row = [1, 91, 73, 87, 71, 67]", after: "math_score = 87", why: "第二排序條件。", ifDeleted: "同分時沒辦法比。", mistake: "寫成 row[2]（那是英文）。", vars: "math_score：int" },
      { code: "    students.append((student_id, total, math_score))", syntax: "append 一個 tuple", plain: "把 (編號, 總分, 數學) 存起來。", before: "students = []", after: "[(1, 389, 87)]", why: "排序時需要一起帶著編號。", ifDeleted: "students 是空的，沒有輸出。", mistake: "少了一層括號 → append 收到 3 個參數 TypeError。", vars: "students" },
      { code: "students.sort(\n    key=lambda s: (s[1], s[2]),\n    reverse=True\n)", syntax: "sort + key (tuple) + reverse", plain: "依 (總分, 數學) 由大到小排序。", before: "[(1, 389, 87), (2, 400, 85), (3, 400, 90)]", after: "[(3, 400, 90), (2, 400, 85), (1, 389, 87)]", why: "一次完成「先比總分、同分比數學」。", ifDeleted: "依輸入順序輸出，答案錯。", mistake: "(s[2], s[1]) 優先順序寫反；忘記 reverse=True 變成由低到高。", vars: "students" },
      { code: "for student in students:\n    print(student[0])", syntax: "for 走訪 + 索引", plain: "依名次印出每位學生的編號。", before: "—", after: "3\n2\n1", why: "題目只要編號。", ifDeleted: "沒有輸出。", mistake: "print(student) 會印出整個 tuple。", vars: "—" },
    ],
    level1: [
      { id: "p16a", q: "row = [1, 91, 73, 87, 71, 67]，總分是？", options: ["390", "389", "388", "90"], answer: 1, why: "91+73+87+71+67 = 389，不含編號 1。" },
      { id: "p16b", q: "預測輸出", code: "s = [(1, 400, 85), (2, 400, 90), (3, 390, 100)]\ns.sort(key=lambda x: (x[1], x[2]), reverse=True)\nprint([t[0] for t in s])", options: ["[2, 1, 3]", "[3, 2, 1]", "[1, 2, 3]", "[2, 3, 1]"], answer: 0, why: "總分 400 的兩位比數學：2 號 90 > 1 號 85；3 號總分 390 最後。" },
      { id: "p16c", q: "數學成績在 row 的哪個索引？", options: ["2", "3", "4", "1"], answer: 1, why: "編號 0、國 1、英 2、數 3。" },
      { id: "p16d", q: "兩位學生總分和數學都相同，原題規定？", options: ["比編號", "比國文", "原題沒有規定；Python 穩定排序會保留輸入順序", "要輸出錯誤"], answer: 2, why: "不能自行加入原題沒有的規則。" },
    ],
  },
};

/** 程式排序題：學生把打亂的程式行排回正確順序；檢查方式是「真正用 Python 執行」兩個範例，所以順序不同但結果正確的寫法也算對 */
function Parsons({ id, solution, examples }: { id: LessonId; solution: string; examples: { input: string; output: string }[] }) {
  const { lab, mark } = useSortLab();
  const lines = useMemo(() => solution.split("\n").filter((l) => l.trim() !== ""), [solution]);
  const shuffled = useMemo(() => {
    const a = lines.map((l, i) => ({ l, i }));
    let seed = Number(id) * 7 + 3;
    for (let i = a.length - 1; i > 0; i--) { seed = (seed * 9301 + 49297) % 233280; const j = Math.floor((seed / 233280) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    if (a.every((x, k) => x.i === k)) a.reverse();
    return a;
  }, [lines, id]);
  const [order, setOrder] = useState(shuffled);
  const [res, setRes] = useState<null | { ok: boolean; detail: string }>(null);
  const [busy, setBusy] = useState(false);
  const move = (k: number, d: number) => { const t = k + d; if (t < 0 || t >= order.length) return; const a = [...order]; [a[k], a[t]] = [a[t], a[k]]; setOrder(a); setRes(null); };
  const check = async () => {
    setBusy(true);
    const code = order.map((x) => x.l).join("\n");
    let ok = true; let detail = "";
    for (const ex of examples) {
      const r = await runner.run(code, ex.input, { timeoutMs: 4000 });
      if (r.status !== "ok") { ok = false; detail = `執行錯誤：${r.errorType ?? r.status} ${r.errorMessage ?? ""}`; break; }
      if (norm(r.stdout) !== norm(ex.output)) { ok = false; detail = `範例輸入的輸出是「${r.stdout.trim() || "（沒有輸出）"}」，應該是「${ex.output}」。`; break; }
    }
    setRes({ ok, detail: ok ? "兩個範例都由 Python 真正執行通過！" : detail });
    if (ok) mark({ level1: { ...lab.level1, [`parsons${id}`]: true } });
    setBusy(false);
  };
  return (
    <div className="space-y-2">
      <p className="text-sm">用 ▲▼ 把程式行排回正確順序（縮排已經幫你保留）。按「檢查」時會<b>真正用 Python 執行</b>範例，所以只要結果正確，順序和參考答案不同也算對。</p>
      <ol className="space-y-1">{order.map((x, k) => (
        <li key={x.i} className="flex items-center gap-1"><span className="w-6 text-right text-xs muted">{k + 1}</span>
          <button className="btn btn-sm !px-1" aria-label="上移" onClick={() => move(k, -1)}>▲</button><button className="btn btn-sm !px-1" aria-label="下移" onClick={() => move(k, 1)}>▼</button>
          <pre className="min-w-0 flex-1 overflow-x-auto rounded border bg-slate-50 px-2 py-0.5 font-mono text-sm dark:border-slate-700 dark:bg-slate-900">{x.l}</pre></li>))}</ol>
      <div className="flex gap-2"><button className="btn btn-primary btn-sm" onClick={check} disabled={busy}>{busy && <Loader2 size={12} className="animate-spin" />}檢查（用 Python 執行）</button><button className="btn btn-sm" onClick={() => { setOrder(shuffled); setRes(null); }}>重新打亂</button>{lab.level1[`parsons${id}`] && <span className="chip bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200">✓ 曾經完成</span>}</div>
      {res && <CheckLine ok={res.ok} okText={res.detail} badText={res.detail} />}
    </div>
  );
}

const SECTIONS = ["A 題目閱讀", "B 解題思路", "C 數學與邏輯", "D 程式逐行解說", "E 執行過程視覺化", "Level 1 觀念練習", "Level 2 引導實作", "Level 3 獨立實作"] as const;

export function ProblemPage({ id }: { id: LessonId }) {
  const meta = lessonById(id)!;
  const { content, error } = useLesson(id);
  const [sec, setSec] = useState(0);
  const T = TEACH[id];
  const { lab } = useSortLab();
  if (error) return <div className="note-err">{error}</div>;
  if (!content) return <div className="muted">載入題目中…</div>;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="h2">{meta.sourceId}｜{meta.title}</h2>
        <span className="chip bg-slate-100 dark:bg-slate-800">站內第 {meta.id} 題</span>
        <Link className="btn btn-sm" to={`/lesson/${meta.id}`}>原課程頁（12 步驟）</Link>
      </div>
      <div className="flex flex-wrap gap-1" role="tablist">{SECTIONS.map((s, i) => <button key={s} role="tab" aria-selected={sec === i} className={"tab border border-slate-200 dark:border-slate-700 " + (sec === i ? "tab-active" : "")} onClick={() => setSec(i)}>{s}</button>)}</div>

      {sec === 0 && <section className="card space-y-2">
        <h3 className="font-semibold">原始題目</h3><p className="whitespace-pre-wrap text-lg leading-relaxed">{meta.originalDescription}</p>
        <div className="grid gap-2 md:grid-cols-2"><div className="note-info"><b>輸入說明：</b>{meta.inputSpecification}</div><div className="note-info"><b>輸出說明：</b>{meta.outputSpecification}</div></div>
        {meta.constraints.length > 0 && <ul className="list-disc pl-6 text-sm">{meta.constraints.map((c) => <li key={c}>{c}</li>)}</ul>}
        {meta.examples.map((e, i) => <div key={i} className="grid gap-2 md:grid-cols-2"><div><div className="text-xs font-semibold">範例輸入 {i + 1}</div><pre className="pre">{e.input}</pre></div><div><div className="text-xs font-semibold">範例輸出 {i + 1}</div><pre className="pre">{e.output}</pre></div></div>)}
        <h3 className="font-semibold">白話整理</h3>
        <div className="grid gap-2 md:grid-cols-2 text-sm"><div><b>已知：</b><ul className="list-disc pl-5">{content.plain.known.map((k) => <li key={k}>{k}</li>)}</ul></div><div><b>規則：</b><ul className="list-disc pl-5">{content.plain.rules.map((k) => <li key={k}>{k}</li>)}</ul></div>
          <div><b>輸入：</b>{content.plain.input}</div><div><b>輸出：</b>{content.plain.output}</div></div>
        <div className="note-warn text-sm"><b>容易漏掉：</b>{content.plain.easyToMiss.join("；")}</div>
        <p className="text-xs muted">{meta.source}</p>
      </section>}

      {sec === 1 && <section className="card space-y-3">
        <div className="flex flex-wrap items-stretch gap-2">{T.flow.map(([h, d], i) => <div key={h} className="flex items-center gap-2"><div className="w-44 rounded-xl border-2 border-blue-400 p-2"><div className="font-bold">{i + 1}. {h}</div><div className="text-sm">{d}</div></div>{i < 3 && <span className="text-2xl" aria-hidden>→</span>}</div>)}</div>
        <h3 className="font-semibold">演算法步驟</h3><ol className="list-decimal pl-6">{content.algorithmSteps.map((s) => <li key={s}>{s}</li>)}</ol>
        <h3 className="font-semibold">流程圖</h3><Flowchart flow={content.flow} />
        <h3 className="font-semibold">虛擬碼</h3><pre className="pre text-sm">{content.pseudocode}</pre>
      </section>}

      {sec === 2 && <section className="card grid gap-2 md:grid-cols-2">{T.concepts.map((c) => <div key={c.title} className="rounded-xl border p-3 dark:border-slate-700"><div className="font-semibold">{c.title}</div><p className="text-sm">{c.body}</p></div>)}
        <div className="md:col-span-2 text-sm">相關階段：{id === "13" ? <Link className="link" to="/sort-lab/10">Stage 10 計數與排序</Link> : id === "16" ? <Link className="link" to="/sort-lab/9">Stage 9 多條件排序</Link> : id === "15" ? <Link className="link" to="/sort-lab/3">Stage 3 字串排序</Link> : <Link className="link" to="/sort-lab/4">Stage 4 氣泡排序</Link>}</div></section>}

      {sec === 3 && <section className="card space-y-3">
        {T.pipeline && <div><h3 className="font-semibold">先拆解 <code className="code">list(map(int, input().split()))</code></h3><InputPipeline /></div>}
        <pre className="pre text-sm">{content.referenceCodes[0].code}</pre>
        <LineNotes full notes={T.lines} />
      </section>}

      {sec === 4 && <section className="card space-y-2">
        <div className="note-info text-sm">這裡的每一步都是 <b>Pyodide 真正執行 Python</b> 後逐行記錄下來的狀態（不是預先寫好的動畫）。可以修改輸入資料，或改成你自己的程式再追蹤一次。</div>
        <TraceViewer codes={content.referenceCodes.map((r) => ({ label: r.label, code: r.code }))} defaultInput={meta.examples[meta.examples.length - 1].input} flow={content.flow} explanations={content.lineExplanations} allowEdit title={`${meta.sourceId} 執行追蹤`} />
      </section>}

      {sec === 5 && <section className="card space-y-4">
        <h3 className="font-semibold">① 程式排序（拖曳的鍵盤友善版本）</h3>
        <Parsons id={id} solution={content.referenceCodes[0].code} examples={meta.examples} />
        <h3 className="font-semibold">② 選擇、預測輸出、追蹤變數</h3>
        <Quiz items={T.level1} />
      </section>}

      {sec === 6 && <section className="space-y-2"><div className="note-info text-sm">Level 2：程式骨架已經給你，把 <code className="code">________</code> 填好。這裡的程式和原課程頁的「引導式練習」是同一份（會自動儲存）。</div><Workspace key="g" meta={meta} content={content} mode="guided" /></section>}
      {sec === 7 && <section className="space-y-2">
        <div className="note-info text-sm">Level 3：空白編輯器，從零開始寫。這就是正式作業的程式（和原課程頁、作業中心是同一份），可以按「提交判題」看每一筆測資的結果，提示預設收起來，分四層由淺到深。</div>
        {lab.hideAnswers && <div className="note-warn text-sm">老師目前開啟了「暫時隱藏答案」，請先自己想想。（這只是畫面上的隱藏，不是真正的保密。）</div>}
        <Workspace key="i" meta={meta} content={content} mode="independent" />
      </section>}
    </div>
  );
}

export function Stage11() {
  return (
    <div className="space-y-3">
      <p>四個原始題目都有完整的 A～E 教學與 Level 1～3 分層練習。學生程式一律在瀏覽器中用 Python（Pyodide）真正執行與判題。</p>
      <div className="grid gap-3 md:grid-cols-2">{PROBLEM_IDS.map((id) => { const m = lessonById(id)!; return (
        <Link key={id} to={`/sort-lab/problem/${id}`} className="card block hover:ring-2 hover:ring-blue-400"><div className="text-sm muted">{m.sourceId}</div><div className="text-lg font-bold">{m.title}</div><p className="line-clamp-2 text-sm">{m.originalDescription}</p><div className="mt-1 text-xs">{TEACH[id].flow.map((f) => f[0]).join(" → ")}</div></Link>); })}</div>
    </div>
  );
}
