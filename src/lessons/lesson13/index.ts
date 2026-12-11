import type { LessonContent, TestCase } from "../../types";
import { L, E, single, tf, predict, fill, bug, order, flow } from "../helpers";
import solution from "./solution.py?raw";
import vCount from "./alt_count.py?raw";
import vCounter from "./alt_counter.py?raw";
import tests from "./tests.json";

const H = "data = list(map(int, input().split()))\n\nN = data[0]\nsongs = data[1:]\n\n";
const lesson: LessonContent = {
  id: "13",
  plain: {
    known: ["N 張明信片（1～20 張）。", "每張明信片寫一個歌曲編號（1～一億）。"],
    input: "第一個數字 N，接著 N 個歌曲編號（範例都在同一行）。",
    output: "點播次數最高的歌曲編號與點播次數，中間空一格。",
    rules: ["找出被點播最多次的歌曲。", "原題說明：不用考慮最高點播次數有兩首以上的情況。"],
    easyToMiss: ["N 不是歌曲編號。", "要找「次數最多」，不是「編號最大」。", "要同時輸出編號與次數。", "第 12 題的「並列取較小編號」規則不是本題的要求。"],
  },
  scenario: { title: "綠苑電台的點播排行榜", story: "電台收到一疊明信片，每張寫著一首歌的編號。主持人一張一張翻，在白板上替每首歌畫正字記號。翻完之後，正字最多的那首就是年度最熱門點播。程式中的「白板」就是字典：Key 是歌曲編號，Value 是點播次數。" },
  inputDemo: { text: "6 55 33 44 33 22 33", pipeline: "oneLineInts", note: "第一個 6 是明信片張數 N，不是歌曲。" },
  concepts: [
    { label: "次數統計", to: "/math-lab/frequency", kind: "math" },
    { label: "眾數", to: "/math-lab/mode", kind: "math" },
    { label: "最大值", to: "/math-lab/max-min", kind: "math" },
    { label: "字典 Key 與 Value", to: "/python/dict", kind: "python" },
    { label: "get()", to: "/python/get", kind: "python" },
    { label: "max() 的 key 參數", to: "/python/key", kind: "python" },
    { label: "串列 count()", to: "/python/list", kind: "python" },
  ],
  algorithmSteps: ["讀入 data，songs = data[1:]。", "建立空字典 counts。", "每讀一張明信片 song：counts[song] = counts.get(song, 0) + 1。", "用 max(counts, key=counts.get) 找出次數最多的歌曲。", "輸出歌曲編號與 counts[歌曲]。"],
  pseudocode: "讀入 data，songs ← data[1:]\ncounts ← 空字典\n對每張明信片 song：\n    counts[song] ← counts[song]（沒有就當 0）+ 1\nbest ← counts 中「次數」最大的歌曲\n印出 best 與 counts[best]",
  flow: flow([["s", "start", "開始"], ["in", "io", "讀入 data、songs", [1, 3, 4]], ["c", "process", "counts = {}", [6]], ["lp", "loop", "還有下一張明信片？", [8]],
    ["u", "process", "counts[song] = get(song,0)+1", [9]], ["mx", "process", "best_song = max(counts, key=counts.get)", [11]], ["o", "io", "印出 best_song 與次數", [13]], ["e", "end", "結束"]],
    [["s", "in"], ["in", "c"], ["c", "lp"], ["lp", "u", "是"], ["u", "lp", "", "left"], ["lp", "mx", "否", "right"], ["mx", "o"], ["o", "e"]]),
  referenceCodes: [
    { key: "dict", label: "版本二：字典統計（主要講解）", description: "每張明信片只看一次，用字典累計次數，再用 max 的 key 參數找出次數最大的 Key。", code: solution },
    { key: "count", label: "版本一：串列與 count()", description: "最直覺：對每首歌都用 count() 重新數一次。資料多時較慢（最壞約 N² 次走訪）。", code: vCount },
    { key: "counter", label: "版本三：Counter（進階）", description: "collections.Counter 自動完成統計，most_common(1) 取出最多的一首。請先學會手動統計再使用。", code: vCounter },
  ],
  lineExplanations: [
    L(1, "讀入整行並轉成整數串列。", "input() → split() → map(int, …) → list()。", "一次取得 N 與所有歌曲編號。", "data 不存在。", "—", "以為每個數字一行。", "data = [6, 55, 33, 44, 33, 22, 33]。"),
    L(3, "第一個數字是明信片張數。", "data[0]。", "了解資料量（本解法不需要用到 N，但寫出來能提醒自己它不是歌曲）。", "不影響結果。", "—", "把 N 當成歌曲編號。", "N = 6。"),
    L(4, "其餘才是歌曲編號。", "切片 data[1:]。", "排除 N。", "songs 不存在。", "改成 songs = data，N=6 會被當成一首歌。", "—", "songs = [55, 33, 44, 33, 22, 33]。"),
    L(6, "建立空字典，作為「點播白板」。", "{} 空字典。Key（鍵）＝歌曲編號，Value（值）＝點播次數。", "用編號直接查到次數。", "counts 不存在。", "—", "寫成 []。", "counts = {}。"),
    L(8, "一張一張讀明信片。", "for song in songs。", "每張都要計算。", "—", "—", "—", "song 依序 55,33,44,33,22,33。"),
    L(9, "這首歌的次數加 1；第一次出現時從 0 開始算。", "counts.get(song, 0)：字典有 song 就取出次數，沒有就給 0。", "同時處理「新歌建立 Key」和「舊歌 Value + 1」。",
      "字典一直是空的。", "寫成 counts[song] = 1 每次都重設；寫成 counts[song] += 1 第一次會 KeyError。", "Key 與 Value 顛倒：counts[1] = song。",
      "第1步 {55:1} → 第2步 {55:1,33:1} → 第3步 {55:1,33:1,44:1} → 第4步 {55:1,33:2,44:1} → 第5步 {…,22:1} → 第6步 {55:1,33:3,44:1,22:1}。"),
    L(11, "找出次數最大的歌曲編號。", "max(字典, key=counts.get)：走訪所有 Key，但「比較依據」是 counts.get(Key)，也就是次數。", "我們要比次數，回傳的卻是歌曲編號。",
      "best_song 不存在。", "寫成 max(counts) 會回傳「編號最大」的歌 55；寫成 max(counts.values()) 只得到次數 3，不知道是哪首歌。", "忘記 key=。", "比較 1,3,1,1 → 最大是 3 → 回傳 Key 33。"),
    L(13, "輸出歌曲編號與它的次數。", "counts[best_song] 用 Key 取 Value。", "題目要求兩個值。", "沒有輸出。", "只印 best_song 少了次數。", "只輸出其中一個值。", "33 3"),
  ],
  advancedExplanation: "**max() 的 key 參數**：`max(資料, key=函數)` 會對每個元素呼叫函數，用「函數結果」比較大小，但回傳的是原本的元素。`counts.get` 本身就是函數：`counts.get(33)` 回傳 3。\n\n**count() 版本**：`songs.count(song)` 每次都會從頭到尾數一遍。N 張明信片就要做 N 次，每次走訪 N 個元素，最多約 $N\\times N$ 次。字典版本每張只看一次，大約 N 次（平均情況）。N ≤ 20 時兩者都很快，但資料變多時差距很大。\n\n**Counter**：`Counter(songs)` 直接得到 `{33: 3, 55: 1, …}`，`most_common(1)` 回傳 `[(33, 3)]`，`[0]` 取出第一組，再拆成 song、times。\n\n**關於並列**：原題說明「不用考慮最高點播次數的歌曲有兩首以上的情況」，因此本站判題不使用並列測資；若真的並列，三種寫法的答案可能不同，這不算錯。",
  commonErrors: [
    E("把 N 當成歌曲編號", "邏輯錯誤", 4, "data = list(map(int, input().split()))\n\nsongs = data\n\ncounts = {}\nfor song in songs:\n    counts[song] = counts.get(song, 0) + 1\n\nbest_song = max(counts, key=counts.get)\nprint(best_song, counts[best_song])", solution, "N 也被統計，例如 3 10 20 20 中的 3。資料剛好讓 N 出現最多次時就會錯。", "沒有切掉第一個數。", "data[1:]。", "1 7"),
    E("找最大歌曲編號", "邏輯錯誤", 11, H + "counts = {}\nfor song in songs:\n    counts[song] = counts.get(song, 0) + 1\n\nbest_song = max(counts)\nprint(best_song, counts[best_song])", solution, "max(counts) 比較的是 Key（編號），範例 2 會得到 55 1 而不是 33 3。", "忘記 key=counts.get。", "想清楚「比什麼」與「回傳什麼」。", "6 55 33 44 33 22 33"),
    E("Key 與 Value 顛倒", "邏輯錯誤", 9, H + "counts = {}\nfor song in songs:\n    counts[counts.get(song, 0) + 1] = song\n\nbest = max(counts)\nprint(counts[best], best)", solution, "字典變成「次數 → 歌曲」，同次數的歌會互相覆蓋，結果不可靠。", "Key 與 Value 角色搞混。", "Key 是要查詢的東西（歌曲），Value 是記錄的資訊（次數）。", "5 9 9 1 1 1"),
    E("每次都設為 1", "邏輯錯誤", 9, H + "counts = {}\nfor song in songs:\n    counts[song] = 1\n\nbest_song = max(counts, key=counts.get)\nprint(best_song, counts[best_song])", solution, "沒有累加，每首歌都是 1 次。", "忘記加上舊的次數。", "新次數 = 舊次數 + 1。"),
    E("忘記累加（KeyError）", "KeyError", 9, H + "counts = {}\nfor song in songs:\n    counts[song] += 1\n\nbest_song = max(counts, key=counts.get)\nprint(best_song, counts[best_song])", solution, "第一次遇到某首歌時字典裡還沒有它。", "沒有預設值。", "用 get(song, 0)。"),
    E("只輸出歌曲編號", "邏輯錯誤", 13, H + "counts = {}\nfor song in songs:\n    counts[song] = counts.get(song, 0) + 1\n\nbest_song = max(counts, key=counts.get)\nprint(best_song)", solution, "題目要求編號與次數。", "沒讀完輸出說明。", "對照範例輸出的格式。"),
    E("只輸出點播次數", "邏輯錯誤", 11, H + "counts = {}\nfor song in songs:\n    counts[song] = counts.get(song, 0) + 1\n\nprint(max(counts.values()))", solution, "只知道最多 3 次，不知道是哪首歌。", "用 values() 失去了 Key。", "需要 Key 時用 max(counts, key=…)。"),
    E("把 N 也當成點播", "邏輯錯誤", 5, "data = list(map(int, input().split()))\n\ncounts = {}\n\nfor song in data:\n    counts[song] = counts.get(song, 0) + 1\n\nbest_song = max(counts, key=counts.get)\n\nprint(best_song, counts[best_song])", solution, "第一個數字 N 是明信片張數，不是歌曲編號。輸入 1 1（1 張明信片、點播 1 號）時，這個版本把 N 也算進去，輸出 1 2，正確答案是 1 1。", "沒有用 data[1:] 去掉 N。", "先分清楚「資料數量」與「資料本身」。", "1 1"),
  ],
  hints: ["找出被點播最多次的歌，輸出編號和次數。原題不需考慮並列。", "需要：data[1:]、字典、get(song, 0)+1、max(…, key=counts.get)。", "建立 counts → 每張明信片累加 → max 找出次數最多的 Key → 印出 Key 與次數。", "data = list(map(int, input().split()))\nsongs = data[1:]\ncounts = {}\nfor song in songs:\n    counts[song] = ________\nbest_song = max(counts, key=________)\nprint(best_song, ________)"],
  quizzes: [
    predict("q1", "讀完 6 55 33 44 33 22 33 後，counts 是？", "songs = [55, 33, 44, 33, 22, 33]\ncounts = {}\nfor s in songs:\n    counts[s] = counts.get(s, 0) + 1\nprint(counts)", ["{55: 1, 33: 3, 44: 1, 22: 1}", "{33: 3}", "{55: 1, 33: 1, 44: 1, 22: 1}", "[1, 3, 1, 1]"], 0, "每首歌都是一個 Key，Value 是次數。"),
    predict("q2", "輸出是什麼？", "d = {55: 1, 33: 3, 44: 1}\nprint(max(d), max(d, key=d.get))", ["55 33", "33 55", "3 33", "55 3"], 0, "max(d) 比 Key；key=d.get 比 Value。"),
    single("q3", "在 counts[song] = counts.get(song, 0) + 1 中，Key 是？", ["0", "1", "song（歌曲編號）", "counts"], 2, "歌曲編號是 Key，次數是 Value。"),
    tf("q4", "原題要求：若兩首歌點播次數相同，輸出編號較小者。", false, "那是第 12 題的規則；b005 說明不用考慮並列。"),
    fill("q5", "找出次數最多的歌曲：", "best_song = max(counts, key=counts.____)", ["get"], "counts.get 回傳次數。"),
    single("q6", "count() 版本為什麼在資料很多時比較慢？", ["count() 會出錯", "每首歌都要從頭到尾重新數一次", "字典比較慢", "Python 不支援"], 1, "N 次 count，每次走訪 N 個元素。"),
    bug("q7", "為什麼輸出是 55？", "counts = {55: 1, 33: 3}\nprint(max(counts))", ["max 比較的是 Key", "字典順序錯", "應該用 min"], 0, "要加 key=counts.get。"),
    order("q8", "排出字典統計的正確順序：", ["songs = data[1:]", "counts = {}", "for song in songs:", "    counts[song] = counts.get(song, 0) + 1", "best_song = max(counts, key=counts.get)"], "先準備資料與字典，再統計，最後找最大。"),
  ],
  starterCode: "data = list(map(int, input().split()))\n\nN = data[0]\nsongs = data[1:]\n\ncounts = {}\n\nfor song in songs:\n    # 這首歌的點播次數加 1（第一次出現時從 0 開始）\n    counts[song] = ________\n\n# 找出點播次數最多的歌曲編號\nbest_song = ________\n\nprint(best_song, counts[best_song])\n",
  testCases: tests as TestCase[],
  assignmentSettings: { defaultScore: 25 },
};
export default lesson;
