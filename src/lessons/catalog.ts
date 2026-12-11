// 16 題原始規格（依「第二次段考12題題庫.ipynb」與 b005/b019/b020/b021 截圖逐字整理，不得任意修改）
import type { LessonMeta, LessonId } from "../types";

const NB = "教材一：第二次段考12題題庫.ipynb";

export const LESSONS: LessonMeta[] = [
  {
    id: "01", num: 1, sourceId: "段考題庫 01", title: "斜紋磁磚", unit: 1, unitName: "巢狀迴圈", category: "巢狀迴圈",
    difficulty: "基礎", estimatedTime: 40, programConcepts: ["巢狀迴圈", "if/else", "print(end=\"\")"], mathConcepts: ["餘數（模數）", "座標差"],
    visualizationType: "TilePattern", judgeMode: "strict",
    originalDescription: "輸入正整數 N（1～30），輸出 N×N 圖案。從左上角開始，斜向右下的條紋每四格重複一次，以 # 表示條紋，其餘以 . 表示。",
    inputSpecification: "一個正整數 N（1～30）。", outputSpecification: "N 列，每列 N 個字元（# 或 .）。",
    constraints: ["1 ≤ N ≤ 30"], examples: [{ input: "6", output: "#...#.\n.#...#\n..#...\n...#..\n#...#.\n.#...#" }], source: NB,
  },
  {
    id: "02", num: 2, sourceId: "段考題庫 02", title: "長方形乘法表", unit: 1, unitName: "巢狀迴圈", category: "巢狀迴圈",
    difficulty: "基礎", estimatedTime: 45, programConcepts: ["巢狀迴圈", "f-string 格式化", "join()"], mathConcepts: ["乘法", "欄位寬度"],
    visualizationType: "MultiplicationTable", judgeMode: "strict",
    originalDescription: "輸入 R C（皆為 1～9），輸出 R 列 C 欄乘法表。第 i 列第 j 欄顯示 jxi=乘積，乘積靠右佔三格，欄間空一格，行尾不留空白。",
    inputSpecification: "一行兩個整數 R C（皆為 1～9）。", outputSpecification: "R 列，每列 C 個「jxi=乘積」，乘積靠右佔三格，欄間空一格，行尾不留空白。",
    constraints: ["1 ≤ R ≤ 9", "1 ≤ C ≤ 9", "行尾不可有空白"], examples: [{ input: "3 5", output: "1x1=  1 2x1=  2 3x1=  3 4x1=  4 5x1=  5\n1x2=  2 2x2=  4 3x2=  6 4x2=  8 5x2= 10\n1x3=  3 2x3=  6 3x3=  9 4x3= 12 5x3= 15" }], source: NB,
  },
  {
    id: "03", num: 3, sourceId: "段考題庫 03", title: "雙位數計算器", unit: 2, unitName: "字串處理", category: "字串處理",
    difficulty: "入門", estimatedTime: 35, programConcepts: ["字串切片", "int() 型態轉換", "if/elif/else"], mathConcepts: ["四則運算", "負數"],
    visualizationType: "StringCalculator", judgeMode: "lines",
    originalDescription: "輸入一個形如 AA?BB 的五字元算式，AA、BB 均為 10～99 的整數，? 為 +、- 或 *。輸出整數計算結果。",
    inputSpecification: "一個五字元算式 AA?BB。", outputSpecification: "整數計算結果。",
    constraints: ["AA、BB 為 10～99 的整數", "? 為 +、- 或 *"], examples: [{ input: "24*13", output: "312" }], source: NB,
  },
  {
    id: "04", num: 4, sourceId: "段考題庫 04", title: "電子顯示器", unit: 2, unitName: "字串處理", category: "字串處理",
    difficulty: "基礎", estimatedTime: 35, programConcepts: ["負索引", "字串切片", "rjust()"], mathConcepts: ["位數"],
    visualizationType: "DigitalDisplay", judgeMode: "strict",
    originalDescription: "輸入一個正整數（不含前導零），顯示最後五位數字。以 [ 和 ] 包住，中間固定十格，前五格固定為 *，後五格不足時在左側補 *。",
    inputSpecification: "一個正整數（不含前導零）。", outputSpecification: "[ 與 ] 包住的十格顯示：前五格固定為 *，後五格為最後五位數字，不足時左側補 *。",
    constraints: ["正整數，不含前導零"], examples: [{ input: "987654321", output: "[*****54321]" }], source: NB,
  },
  {
    id: "05", num: 5, sourceId: "段考題庫 05", title: "空間兩點距離", unit: 3, unitName: "函數與數學應用", category: "函數與數學",
    difficulty: "進階", estimatedTime: 60, programConcepts: ["def 函數", "return", "math.sqrt()", ":.2f 格式"], mathConcepts: ["平方與平方根", "畢氏定理", "三維座標距離"],
    visualizationType: "Distance3D", judgeMode: "lines",
    originalDescription: "輸入 x1 y1 z1 x2 y2 z2 六個浮點數，求三維空間兩點的直線距離，輸出小數點後兩位。",
    inputSpecification: "一行六個浮點數 x1 y1 z1 x2 y2 z2。", outputSpecification: "兩點直線距離，小數點後兩位。",
    constraints: ["六個浮點數"], examples: [{ input: "1 2 3 4 6 8", output: "7.07" }], source: NB,
  },
  {
    id: "06", num: 6, sourceId: "段考題庫 06", title: "巨大數字的十進位位數", unit: 3, unitName: "函數與數學應用", category: "函數與數學",
    difficulty: "挑戰", estimatedTime: 70, programConcepts: ["math.log10()", "Decimal 高精度", "int() 取整"], mathConcepts: ["指數", "常用對數 log10", "floor 向下取整"],
    visualizationType: "DecimalDigits", judgeMode: "lines", forbidFullPower: true,
    originalDescription: "輸入正整數 a b（1～10000），求 a 的 b 次方的十進位位數。不可直接計算完整次方。",
    inputSpecification: "一行兩個正整數 a b（1～10000）。", outputSpecification: "a 的 b 次方的十進位位數。",
    constraints: ["1 ≤ a ≤ 10000", "1 ≤ b ≤ 10000", "不可直接計算完整次方"], examples: [{ input: "3 25", output: "12" }], source: NB,
  },
  {
    id: "07", num: 7, sourceId: "段考題庫 07", title: "二進位儲存空間", unit: 3, unitName: "函數與數學應用", category: "函數與數學",
    difficulty: "挑戰", estimatedTime: 70, programConcepts: ["math.log2()", "bit_length()", "位元 AND"], mathConcepts: ["二進位位值", "log2", "換底公式"],
    visualizationType: "BinaryBits", judgeMode: "lines", forbidFullPower: true,
    originalDescription: "輸入正整數 a b（1～10000），求 a 的 b 次方以二進位表示需要幾個位元（不含前導零）。不可直接計算完整次方。",
    inputSpecification: "一行兩個正整數 a b（1～10000）。", outputSpecification: "a 的 b 次方以二進位表示所需的位元數（不含前導零）。",
    constraints: ["1 ≤ a ≤ 10000", "1 ≤ b ≤ 10000", "不可直接計算完整次方"], examples: [{ input: "5 12", output: "28" }], source: NB,
  },
  {
    id: "08", num: 8, sourceId: "段考題庫 08", title: "倒序出貨", unit: 4, unitName: "串列與陣列", category: "串列",
    difficulty: "入門", estimatedTime: 30, programConcepts: ["串列", "切片 data[1:]", "反向 range()"], mathConcepts: ["索引與位置"],
    visualizationType: "ReverseList", judgeMode: "lines",
    originalDescription: "輸入 N（1～15）及 N 個整數，全部在同一行。依輸入的相反順序輸出，每個數字間空一格。",
    inputSpecification: "一行：N 以及 N 個整數。", outputSpecification: "依相反順序輸出 N 個整數，數字間空一格。",
    constraints: ["1 ≤ N ≤ 15"], examples: [{ input: "5 18 -3 9 9 2", output: "2 9 9 -3 18" }], source: NB,
  },
  {
    id: "09", num: 9, sourceId: "段考題庫 09", title: "最低溫紀錄", unit: 4, unitName: "串列與陣列", category: "串列",
    difficulty: "基礎", estimatedTime: 35, programConcepts: ["極值搜尋", "索引", "< 與 <="], mathConcepts: ["最小值", "負數比較"],
    visualizationType: "MinimumFinder", judgeMode: "lines",
    originalDescription: "輸入 N（1～15）及 N 個整數溫度。輸出最低溫第一次出現的位置（從 1 開始）及最低溫，以空格分隔。",
    inputSpecification: "一行：N 以及 N 個整數溫度。", outputSpecification: "最低溫第一次出現的位置（從 1 開始）及最低溫，以空格分隔。",
    constraints: ["1 ≤ N ≤ 15", "位置從 1 開始", "並列時輸出第一次出現的位置"], examples: [{ input: "6 12 -2 8 -2 5 0", output: "2 -2" }], source: NB,
  },
  {
    id: "10", num: 10, sourceId: "段考題庫 10", title: "成績分類", unit: 4, unitName: "串列與陣列", category: "串列",
    difficulty: "入門", estimatedTime: 30, programConcepts: ["切片", "計數器", ">= 比較"], mathConcepts: ["大小比較", "不等式"],
    visualizationType: "GradeClassifier", judgeMode: "lines",
    originalDescription: "輸入 N（1～20）、N 個 0～100 的成績及最後一個及格門檻 M（0～100）。輸出達到或超過門檻的人數及低於門檻的人數。",
    inputSpecification: "一行：N、N 個成績、門檻 M。", outputSpecification: "達到或超過門檻的人數、低於門檻的人數，以空格分隔。",
    constraints: ["1 ≤ N ≤ 20", "成績 0～100", "0 ≤ M ≤ 100"], examples: [{ input: "6 60 85 40 60 92 59 60", output: "4 2" }], source: NB,
  },
  {
    id: "11", num: 11, sourceId: "段考題庫 11", title: "未繳交設備清單", unit: 5, unitName: "集合、字典與統計", category: "集合與字典",
    difficulty: "基礎", estimatedTime: 40, programConcepts: ["set 集合", "in / not in", "range()"], mathConcepts: ["集合差集"],
    visualizationType: "MissingEquipment", judgeMode: "lines",
    originalDescription: "輸入 N M（0≤M<N≤30），接著 M 個不重複的已歸還設備編號。設備編號從 101 到 100+N。依小到大輸出未歸還編號。",
    inputSpecification: "一行：N M，接著 M 個不重複的已歸還設備編號。", outputSpecification: "由小到大輸出未歸還的設備編號，以空格分隔。",
    constraints: ["0 ≤ M < N ≤ 30", "設備編號 101 ～ 100+N", "已歸還編號不重複"], examples: [{ input: "6 3 106 102 104", output: "101 103 105" }], source: NB,
  },
  {
    id: "12", num: 12, sourceId: "段考題庫 12", title: "最熱門商品", unit: 5, unitName: "集合、字典與統計", category: "集合與字典",
    difficulty: "進階", estimatedTime: 45, programConcepts: ["字典", "get()", "雙條件比較"], mathConcepts: ["次數統計", "眾數"],
    visualizationType: "ProductFrequency", judgeMode: "lines",
    originalDescription: "輸入 N（1～30）及 N 個商品編號（1～100000000）。輸出出現次數最多的商品編號及次數；若並列，輸出編號較小者。",
    inputSpecification: "一行：N 以及 N 個商品編號。", outputSpecification: "出現次數最多的商品編號及次數；若並列，輸出編號較小者。",
    constraints: ["1 ≤ N ≤ 30", "商品編號 1～100000000", "並列時輸出編號較小者"], examples: [{ input: "8 90 20 90 20 5 90 20 7", output: "20 3" }], source: NB,
  },
  {
    id: "13", num: 13, sourceId: "b005", title: "熱門點播", unit: 5, unitName: "集合、字典與統計", category: "集合與字典",
    difficulty: "基礎", estimatedTime: 45, programConcepts: ["字典 Key/Value", "get()", "max(key=)", "count()"], mathConcepts: ["次數統計", "眾數", "最大值"],
    visualizationType: "SongFrequency", judgeMode: "lines",
    originalDescription: "綠苑電台為了方便讓聽眾點播歌曲，便將電台內所有取得授權的歌曲編號(1~100000000 的正整數)，聽眾在明信片上註明歌曲編號，即可完成點播。為了知道本年度最熱門的點播是哪一首，小亮亮把所有明信片翻了出來一張一張看，發現看到一半，就忘記每一首歌的點播次數了。現在想請你寫一個程式，幫小亮亮找出最熱門的歌曲是哪一曲。",
    inputSpecification: "一開始有一個正整數 N (1<=N<=20)，代表有幾張明信片的點播，接下來有 N 個 1~100000000 的正整數，代表這 N 張明信片所點播的歌曲編號。",
    outputSpecification: "請輸出點播次數最高的歌曲編號，以及它的點播次數(不用考慮最高點播次數的歌曲有兩首以上的情況)，中間請空一格。",
    constraints: ["1 ≤ N ≤ 20", "歌曲編號 1～100000000", "不用考慮最高點播次數並列"], examples: [{ input: "3 10 20 20", output: "20 2" }, { input: "6 55 33 44 33 22 33", output: "33 3" }],
    source: "教材二：b005 熱門點播（截圖，出處：陣列應用-計數）",
  },
  {
    id: "14", num: 14, sourceId: "b019", title: "富比士富豪榜", unit: 6, unitName: "排序演算法", category: "排序",
    difficulty: "基礎", estimatedTime: 50, programConcepts: ["sort()", "sorted()", "reverse=True", "氣泡排序"], mathConcepts: ["大小比較", "升冪與降冪"],
    visualizationType: "WealthSorting", judgeMode: "lines",
    originalDescription: "富比士是一家世界知名的商業雜誌，每年都會針對全球最有錢的人做一個排行榜。現在想請你幫忙做一個調查，輸入某一國家前幾名的富豪資產，然後將他們的資產從大到小印出來。",
    inputSpecification: "輸入資料一開始有一個正整數 N (1<=N<=100)，代表該國富豪人數，接下來有 N 個正整數，代表這 N 名富豪的資產(單位為億美元)。",
    outputSpecification: "請將該國富豪的資產從大到小輸出，兩個數字之間空一格。",
    constraints: ["1 ≤ N ≤ 100", "資產為正整數（億美元）", "原題時間限制 1000 ms、記憶體限制 32000 KB"], examples: [{ input: "3 12 35 99", output: "99 35 12" }, { input: "5 1 7 4 6 9", output: "9 7 6 4 1" }],
    source: "教材三：b019 富比士富豪榜（截圖，關鍵字：排序-整數）",
  },
  {
    id: "15", num: 15, sourceId: "b020", title: "辛德勒的名單", unit: 6, unitName: "排序演算法", category: "排序",
    difficulty: "基礎", estimatedTime: 45, programConcepts: ["多行輸入", "append()", "字串排序", "逐行輸出"], mathConcepts: ["字典序"],
    visualizationType: "NameSorting", judgeMode: "lines",
    originalDescription: "二戰期間，德國納粹將猶太人送進集中營集體屠殺，辛德勒為了拯救這些猶太人，擬訂了一份名單，藉此保護這些猶太人的生命安全。由於人實在是太多了，所以辛德勒希望先將這些人名依照字母順序先排序，你能幫他完成這項工作嗎？",
    inputSpecification: "第一行有一個正整數 N (1<=N<=100)，代表這筆名單的人數，接下來的 N 行，每行有一個人名。",
    outputSpecification: "請將這些人名依字母順序排序後，依照一行一個名字的格式輸出。",
    constraints: ["1 ≤ N ≤ 100", "每行一個人名"], examples: [{ input: "3\nJohn\nMary\nAmy", output: "Amy\nJohn\nMary" }],
    source: "教材四：b020 辛德勒的名單（截圖，出處：排序-字串）",
  },
  {
    id: "16", num: 16, sourceId: "b021", title: "指考分發", unit: 6, unitName: "排序演算法", category: "排序",
    difficulty: "挑戰", estimatedTime: 70, programConcepts: ["二維串列", "sum() 與切片", "lambda 排序鍵", "元組比較"], mathConcepts: ["總分計算", "多條件排序"],
    visualizationType: "StudentRanking", judgeMode: "lines",
    originalDescription: "T 大資工系一直是國內各高中對資訊領域有興趣的學生心目中的第一志願，它的錄取標準是這樣的，首先比各科的總分，同分的情況下再比數學的分數。現在給你一群學生的指考成績，請你排出他們錄取的優先順序。",
    inputSpecification: "第一行有一個正整數 N (1<=N<=100)，代表有 N 位學生的成績，接下來有 N 行的資料，每行一開始有一個正整數，代表他的編號，接下來有 5 個整數，代表國文、英文、數學、物理、化學這五科的成績，每科成績最低 0 分，最高 100 分。",
    outputSpecification: "請依照總分、數學的順序，排出這些學生的優先順序，並依序輸出他們的編號。",
    constraints: ["1 ≤ N ≤ 100", "每科 0～100 分", "先比總分（高到低），同分再比數學（高到低）"], examples: [{ input: "5\n1 91 73 87 71 67\n2 50 57 65 92 90\n3 92 87 76 49 48\n4 61 46 51 92 55\n5 99 59 52 63 95", output: "1\n5\n2\n3\n4" }],
    source: "教材五：b021 指考分發（截圖，出處：排序-複合欄位）",
  },
];

export const LESSON_IDS = LESSONS.map((l) => l.id);
export const lessonById = (id: string) => LESSONS.find((l) => l.id === id);
export const UNITS = Array.from(new Set(LESSONS.map((l) => `${l.unit}|${l.unitName}`))).map((s) => {
  const [u, n] = s.split("|");
  return { unit: Number(u), name: n };
});

export const isLessonId = (s: string): s is LessonId => LESSON_IDS.includes(s as LessonId);
