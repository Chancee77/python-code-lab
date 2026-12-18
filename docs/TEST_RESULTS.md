# 測試結果（實際執行紀錄）

執行日期：2026-12-11。環境：macOS、Node.js v22.16.0、Python 3.13.2、Vitest 5.1.2、Pyodide 0.26.4（Node 版，與瀏覽器相同版本）、nbformat 5.11.1。

以下內容是指令的實際輸出（只去掉 ANSI 色碼），沒有手動修改。

## 1. TypeScript 型態檢查：`npm run typecheck`

結果：通過（沒有任何錯誤輸出）。

## 2. 單元測試：`npm test`

```text
 RUN  v5.1.2 <專案資料夾>
 ✓ tests/judgeCompare.test.ts > judge compare（與 scripts/judge_compare.py 相同規則） > strict：只忽略最後的換行 1ms
 ✓ tests/judgeCompare.test.ts > judge compare（與 scripts/judge_compare.py 相同規則） > lines：忽略行尾空白與最後空行，但行內空白要相同 0ms
 ✓ tests/judgeCompare.test.ts > judge compare（與 scripts/judge_compare.py 相同規則） > firstDiff 指出第一個不同的行與欄 1ms
 ✓ tests/judgeCompare.test.ts > judge compare（與 scripts/judge_compare.py 相同規則） > visibleWhitespace 0ms
 ✓ tests/judgeCompare.test.ts > judge compare（與 scripts/judge_compare.py 相同規則） > verdictOf 對應六種結果 0ms
 ✓ tests/diagnose.test.ts > 規則式錯誤診斷 > SyntaxError 缺冒號 1ms
 ✓ tests/diagnose.test.ts > 規則式錯誤診斷 > NameError 指出名稱 0ms
 ✓ tests/diagnose.test.ts > 規則式錯誤診斷 > EOFError 提示同一行輸入 0ms
 ✓ tests/diagnose.test.ts > 規則式錯誤診斷 > TypeError 字串加整數 1ms
 ✓ tests/diagnose.test.ts > 規則式錯誤診斷 > 每一種常見錯誤至少有一句說明 0ms
 ✓ tests/notebook.test.ts > Notebook 匯出（15 個情境） > 1. 單題、已作答：只含學生程式 5ms
 ✓ tests/notebook.test.ts > Notebook 匯出（15 個情境） > 2. 未作答 → 空白程式儲存格（不插入教師答案） 31ms
 ✓ tests/notebook.test.ts > Notebook 匯出（15 個情境） > 3. 預設作業 Q13～16，每題 25 分，總分 100 1ms
 ✓ tests/notebook.test.ts > Notebook 匯出（15 個情境） > 4. cell id 全部唯一，且符合 nbformat 規則 1ms
 ✓ tests/notebook.test.ts > Notebook 匯出（15 個情境） > 5. 空白作業不含任何作答與個資 1ms
 ✓ tests/notebook.test.ts > Notebook 匯出（15 個情境） > 6. 輸出：程式修改後的過期輸出不匯出 1ms
 ✓ tests/notebook.test.ts > Notebook 匯出（15 個情境） > 7. 執行錯誤輸出為 error 型別 0ms
 ✓ tests/notebook.test.ts > Notebook 匯出（15 個情境） > 8. 不勾選學習紀錄就沒有 record 儲存格 0ms
 ✓ tests/notebook.test.ts > Notebook 匯出（15 個情境） > 9. 學習紀錄包含判題、提示與反思 1ms
 ✓ tests/notebook.test.ts > Notebook 匯出（15 個情境） > 10. 多行程式與特殊字元保持原樣 0ms
 ✓ tests/notebook.test.ts > Notebook 匯出（15 個情境） > 11. 檔名：班級_座號_姓名_作業名稱，保留座號前導零並移除非法字元 0ms
 ✓ tests/notebook.test.ts > Notebook 匯出（15 個情境） > 12. 教師詳解版與學生作業明確區分 2ms
 ✓ tests/notebook.test.ts > Notebook 匯出（15 個情境） > 13. 匯入：本站 Notebook 依 metadata 自動對應題號 0ms
 ✓ tests/notebook.test.ts > Notebook 匯出（15 個情境） > 14. 匯入：一般 Notebook 只給「建議」，不自動對應，也不讀取輸出 0ms
 ✓ tests/notebook.test.ts > Notebook 匯出（15 個情境） > 15. 匯入：拒絕損壞、非 nbformat 4 與過大的檔案 0ms
 ✓ tests/lessons.test.ts > 16 題教材結構 > 共 16 題，題號 01～16 1ms
 ✓ tests/lessons.test.ts > 16 題教材結構 > 第 01 題 斜紋磁磚 31ms
 ✓ tests/lessons.test.ts > 16 題教材結構 > 第 02 題 長方形乘法表 6ms
 ✓ tests/lessons.test.ts > 16 題教材結構 > 第 03 題 雙位數計算器 4ms
 ✓ tests/lessons.test.ts > 16 題教材結構 > 第 04 題 電子顯示器 3ms
 ✓ tests/lessons.test.ts > 16 題教材結構 > 第 05 題 空間兩點距離 4ms
 ✓ tests/lessons.test.ts > 16 題教材結構 > 第 06 題 巨大數字的十進位位數 5ms
 ✓ tests/lessons.test.ts > 16 題教材結構 > 第 07 題 二進位儲存空間 3ms
 ✓ tests/lessons.test.ts > 16 題教材結構 > 第 08 題 倒序出貨 3ms
 ✓ tests/lessons.test.ts > 16 題教材結構 > 第 09 題 最低溫紀錄 3ms
 ✓ tests/lessons.test.ts > 16 題教材結構 > 第 10 題 成績分類 2ms
 ✓ tests/lessons.test.ts > 16 題教材結構 > 第 11 題 未繳交設備清單 2ms
 ✓ tests/lessons.test.ts > 16 題教材結構 > 第 12 題 最熱門商品 1ms
 ✓ tests/lessons.test.ts > 16 題教材結構 > 第 13 題 熱門點播 2ms
 ✓ tests/lessons.test.ts > 16 題教材結構 > 第 14 題 富比士富豪榜 2ms
 ✓ tests/lessons.test.ts > 16 題教材結構 > 第 15 題 辛德勒的名單 3ms
 ✓ tests/lessons.test.ts > 16 題教材結構 > 第 16 題 指考分發 5ms
 ✓ tests/lessons.test.ts > 16 題教材結構 > Q13 測資沒有最高次數並列；Q16 沒有總分與數學皆相同；Q15 沒有混合大小寫歧義 1ms
 ✓ tests/visualizations.test.ts > 排序演算法步驟產生器 > bubble 最後一步為正確排序（遞增、遞減） 1ms
 ✓ tests/visualizations.test.ts > 排序演算法步驟產生器 > selection 最後一步為正確排序（遞增、遞減） 0ms
 ✓ tests/visualizations.test.ts > 排序演算法步驟產生器 > insertion 最後一步為正確排序（遞增、遞減） 0ms
 ✓ tests/visualizations.test.ts > 排序演算法步驟產生器 > 泡沫排序在已排序資料提早結束；選擇排序比較次數固定 0ms
 ✓ tests/visualizations.test.ts > 排序演算法步驟產生器 > 插入排序是穩定的 0ms
 ✓ tests/visualizations.test.ts > 各題視覺化的計算與官方測資一致 > 01 斜紋磁磚 0ms
 ✓ tests/visualizations.test.ts > 各題視覺化的計算與官方測資一致 > 02 乘法表 0ms
 ✓ tests/visualizations.test.ts > 各題視覺化的計算與官方測資一致 > 03 計算器 0ms
 ✓ tests/visualizations.test.ts > 各題視覺化的計算與官方測資一致 > 04 顯示器 0ms
 ✓ tests/visualizations.test.ts > 各題視覺化的計算與官方測資一致 > 05 距離 0ms
 ✓ tests/visualizations.test.ts > 各題視覺化的計算與官方測資一致 > 06 位數：BigInt 與官方測資一致 0ms
 ✓ tests/visualizations.test.ts > 各題視覺化的計算與官方測資一致 > 07 位元：BigInt 與官方測資一致 0ms
 ✓ tests/visualizations.test.ts > 各題視覺化的計算與官方測資一致 > 16 排名 0ms
 ✓ tests/visualizations.test.ts > 教室資料 > 數學教室有 28 個單元，key 不重複，計算器不會丟出例外 2ms
 ✓ tests/visualizations.test.ts > 教室資料 > Python 教室與錯誤中心資料完整 0ms
 ✓ tests/pycore.test.ts > pyCore.run（與瀏覽器相同的 Pyodide 0.26.4 核心） > 一般輸出、stdin、乾淨命名空間 2ms
 ✓ tests/pycore.test.ts > pyCore.run（與瀏覽器相同的 Pyodide 0.26.4 核心） > 語法錯誤、執行錯誤帶行號 1ms
 ✓ tests/pycore.test.ts > pyCore.run（與瀏覽器相同的 Pyodide 0.26.4 核心） > 輸入不足 → EOFError；輸出過多 → output_limit 3ms
 ✓ tests/pycore.test.ts > pyCore.run（與瀏覽器相同的 Pyodide 0.26.4 核心） > 封鎖 js / pyodide 模組 1ms
 ✓ tests/pycore.test.ts > pyCore.check_power（第 06、07 題 AST 限制） > 偵測常見的完整次方寫法 1ms
 ✓ tests/pycore.test.ts > pyCore.check_power（第 06、07 題 AST 限制） > 不誤判小常數次方與參考答案 2ms
 ✓ tests/pycore.test.ts > pyCore.trace 真正逐行追蹤 > 記錄行號、變數變化、if 條件與輸出 1ms
 ✓ tests/pycore.test.ts > pyCore.trace 真正逐行追蹤 > 函數呼叫與回傳（第 05 題） 4ms
 ✓ tests/pycore.test.ts > pyCore.trace 真正逐行追蹤 > 超過步數上限會截斷 6ms
 ✓ tests/pycore.test.ts > 所有參考程式在 Pyodide 中通過全部測資 > 第 01 題 4ms
 ✓ tests/pycore.test.ts > 所有參考程式在 Pyodide 中通過全部測資 > 第 02 題 2ms
 ✓ tests/pycore.test.ts > 所有參考程式在 Pyodide 中通過全部測資 > 第 03 題 1ms
 ✓ tests/pycore.test.ts > 所有參考程式在 Pyodide 中通過全部測資 > 第 04 題 1ms
 ✓ tests/pycore.test.ts > 所有參考程式在 Pyodide 中通過全部測資 > 第 05 題 2ms
 ✓ tests/pycore.test.ts > 所有參考程式在 Pyodide 中通過全部測資 > 第 06 題 7ms
 ✓ tests/pycore.test.ts > 所有參考程式在 Pyodide 中通過全部測資 > 第 07 題 2ms
 ✓ tests/pycore.test.ts > 所有參考程式在 Pyodide 中通過全部測資 > 第 08 題 2ms
 ✓ tests/pycore.test.ts > 所有參考程式在 Pyodide 中通過全部測資 > 第 09 題 1ms
 ✓ tests/pycore.test.ts > 所有參考程式在 Pyodide 中通過全部測資 > 第 10 題 1ms
 ✓ tests/pycore.test.ts > 所有參考程式在 Pyodide 中通過全部測資 > 第 11 題 1ms
 ✓ tests/pycore.test.ts > 所有參考程式在 Pyodide 中通過全部測資 > 第 12 題 1ms
 ✓ tests/pycore.test.ts > 所有參考程式在 Pyodide 中通過全部測資 > 第 13 題 3ms
 ✓ tests/pycore.test.ts > 所有參考程式在 Pyodide 中通過全部測資 > 第 14 題 3ms
 ✓ tests/pycore.test.ts > 所有參考程式在 Pyodide 中通過全部測資 > 第 15 題 2ms
 ✓ tests/pycore.test.ts > 所有參考程式在 Pyodide 中通過全部測資 > 第 16 題 7ms
 ✓ tests/pycore.test.ts > 常見錯誤：錯誤版本與修正版本真的有差異 > 第 01 題 6ms
 ✓ tests/pycore.test.ts > 常見錯誤：錯誤版本與修正版本真的有差異 > 第 02 題 3ms
 ✓ tests/pycore.test.ts > 常見錯誤：錯誤版本與修正版本真的有差異 > 第 03 題 2ms
 ✓ tests/pycore.test.ts > 常見錯誤：錯誤版本與修正版本真的有差異 > 第 04 題 2ms
 ✓ tests/pycore.test.ts > 常見錯誤：錯誤版本與修正版本真的有差異 > 第 05 題 2ms
 ✓ tests/pycore.test.ts > 常見錯誤：錯誤版本與修正版本真的有差異 > 第 06 題 3ms
 ✓ tests/pycore.test.ts > 常見錯誤：錯誤版本與修正版本真的有差異 > 第 07 題 3ms
 ✓ tests/pycore.test.ts > 常見錯誤：錯誤版本與修正版本真的有差異 > 第 08 題 2ms
 ✓ tests/pycore.test.ts > 常見錯誤：錯誤版本與修正版本真的有差異 > 第 09 題 2ms
 ✓ tests/pycore.test.ts > 常見錯誤：錯誤版本與修正版本真的有差異 > 第 10 題 3ms
 ✓ tests/pycore.test.ts > 常見錯誤：錯誤版本與修正版本真的有差異 > 第 11 題 2ms
 ✓ tests/pycore.test.ts > 常見錯誤：錯誤版本與修正版本真的有差異 > 第 12 題 2ms
 ✓ tests/pycore.test.ts > 常見錯誤：錯誤版本與修正版本真的有差異 > 第 13 題 3ms
 ✓ tests/pycore.test.ts > 常見錯誤：錯誤版本與修正版本真的有差異 > 第 14 題 22ms
 ✓ tests/pycore.test.ts > 常見錯誤：錯誤版本與修正版本真的有差異 > 第 15 題 5ms
 ✓ tests/pycore.test.ts > 常見錯誤：錯誤版本與修正版本真的有差異 > 第 16 題 7ms
 Test Files  6 passed (6)
      Tests  99 passed (99)
   Start at  09:40:09
   Duration  1.16s (tests 81%, import 12%, transform 6%, worker 1%)
```

## 3. CPython 參考答案驗證：`npm run test:python`

```text
lesson01/alt_notebook.py          8/8 OK 
lesson01/solution.py              8/8 OK 
lesson02/alt_comprehension.py     8/8 OK 
lesson02/solution.py              8/8 OK 
lesson03/solution.py              9/9 OK 
lesson04/alt_fstring.py           9/9 OK 
lesson04/solution.py              9/9 OK 
lesson05/alt_basic.py             9/9 OK 
lesson05/solution.py              9/9 OK 
lesson06/alt_math_log10.py        10/10 OK 
lesson06/solution.py              10/10 OK 
lesson07/alt_math_log2.py         10/10 OK 
lesson07/solution.py              10/10 OK 
lesson08/alt_slice.py             8/8 OK 
lesson08/solution.py              8/8 OK 
lesson09/solution.py              8/8 OK 
lesson10/solution.py              8/8 OK 
lesson11/solution.py              8/8 OK 
lesson12/solution.py              8/8 OK 
lesson13/alt_count.py             8/8 OK 
lesson13/alt_counter.py           8/8 OK 
lesson13/solution.py              8/8 OK 
lesson14/alt_sort.py              8/8 OK 
lesson14/solution.py              8/8 OK 
lesson15/alt_advanced.py          8/8 OK 
lesson15/solution.py              8/8 OK 
lesson16/alt_bubble.py            8/8 OK 
lesson16/alt_function_key.py      8/8 OK 
lesson16/solution.py              8/8 OK 
全部通過
```

## 4. Notebook 格式驗證：`npm run test:notebooks`（官方 nbformat 套件）

```text
✓ 01_single.ipynb：nbformat 4.5，4 個儲存格
✓ 02_all_empty.ipynb：nbformat 4.5，49 個儲存格
✓ 03_selected_13_16.ipynb：nbformat 4.5，13 個儲存格
✓ 05_blank.ipynb：nbformat 4.5，5 個儲存格
✓ 06_outputs.ipynb：nbformat 4.5，7 個儲存格
✓ 07_error_output.ipynb：nbformat 4.5，4 個儲存格
✓ 09_record.ipynb：nbformat 4.5，4 個儲存格
✓ 10_unicode.ipynb：nbformat 4.5，4 個儲存格
✓ 12_teacher.ipynb：nbformat 4.5，139 個儲存格

共 9 個檔案，9 個通過驗證
```

## 5. 正式建置版本的瀏覽器驗收（`npm run build` + `npm run preview`）

在 Claude 桌面版內建瀏覽器（Chromium）開啟 `http://localhost:4173`，對**正式建置版本**逐項操作。

| 驗收項目 | 結果 | 實際操作方式 |
|---|---|---|
| 首頁正常顯示 | ✅ 通過 | 開啟首頁，進度卡片、16 題列表正常 |
| 全部 16 題正常開啟 | ✅ 通過 | 以程式依序切換 16 題 × 10 個步驟與 16 個實作頁、加上 10 個主要頁面（共 186 個畫面），沒有任何 console 錯誤、沒有空白頁 |
| 子頁面重新整理不會 404 | ✅ 通過 | 在 `#/practice/16`、`#/math-lab/pythagoras` 等頁面重新整理（HashRouter） |
| 數學公式正常顯示 | ✅ 通過 | 數學教室與第 05 題頁面確認 KaTeX 元素已渲染 |
| 排序動畫正常運作 | ✅ 通過 | 排序實驗室按「播放」，3 秒內由第 1 步前進到第 5 步 |
| 3D 座標教學正常運作 | ✅ 通過 | 第 05 題載入 three.js，WebGL 畫布成功繪出兩點、三軸差與距離線（截圖確認） |
| Python 可以真正執行 | ✅ 通過 | 第 01 題輸入程式並執行，得到正確圖案；NameError 顯示真正的 Traceback 與行號 |
| 多行 input() 正常 | ✅ 通過 | 第 15、16 題（每行一筆資料）判題 8 / 8 通過 |
| 自動判題正常 | ✅ 通過 | 第 01、15、16 題 Accepted 8 / 8；修改程式後顯示「判題結果已過期」 |
| 無窮迴圈可以停止 | ✅ 通過 | `while True: pass` 於 5002 ms 顯示「執行超時（已強制停止）」，之後再執行其他程式正常（Worker 已重建） |
| 學生作答可以儲存 | ✅ 通過 | 右上角顯示「已儲存」 |
| 重新整理後仍保留作答 | ✅ 通過 | 重新整理後第 16 題程式與判題結果仍在 |
| 可以下載有效的 .ipynb | ✅ 通過 | 攔截下載的 Blob 解析：nbformat 4.5、49 個儲存格、cell id 全部唯一；同樣產生方式的檔案已通過官方 nbformat 驗證（第 4 節） |
| 可以匯入 Notebook 繼續作答 | ✅ 通過 | 匯入沒有本站 metadata 的 Notebook：只顯示「建議題號」需手動確認、不渲染其中的 HTML 輸出、不自動執行；匯入後判題通過 |
| 中文檔名正常 | ✅ 通過 | 下載檔名為 `101_05_測試學生_期末練習_第16題.ipynb`（測試用假資料） |
| 不會將教師答案混入學生作業 | ✅ 通過 | 下載內容的作答儲存格是學生程式，不含教師參考答案；單元測試另外逐題檢查 16 題參考答案都沒有出現在匯出檔中 |
| 手機版面（375 px） | ✅ 通過 | 16 題互動工具與主要頁面沒有水平溢出 |
| 自架 Pyodide（學校內網） | ✅ 通過 | 以 `VITE_PYODIDE_BASE=./pyodide/` 建置，確認程式指向本站 `./pyodide/`，並成功執行 Python |

## 6. GitHub Pages 正式網站

2026-12-11 部署到 <https://chancee77.github.io/python-code-lab/>。第一次執行因 Pages 尚未啟用而在「Configure Pages」失敗（之前的檢查全部通過），啟用後重新執行成功。正式網址上開啟第 01 題並提交判題：Accepted 8 / 8。

## 7. 尚未實際測試的項目（不列為已通過）

| 項目 | 原因 |
|---|---|
| Safari、Firefox、手機實機瀏覽器 | 只在 Chromium 測試 |
| 在 Jupyter／Google Colab 實際開啟匯出的 .ipynb | 只用官方 nbformat 套件驗證格式 |
| Google Classroom 上傳 | 網站不提供上傳功能，由學生自行操作 |
| 舊版 IIS、NAS 等內網伺服器 | 只用 `vite preview` 測試自架建置 |
| 無障礙（螢幕報讀器）完整檢測 | 已加上 aria 標籤與文字標示（不只靠顏色），但未用螢幕報讀器實測 |

---

## 排序視覺化學習實驗室（分支 feature/sorting-visual-lab，2026-12-18 本機測試）

### 自動測試
| 指令 | 結果 |
|---|---|
| `npx vitest run` | 8 個檔案、**240 / 240 通過** |
| `npm run typecheck` | 通過，0 錯誤 |
| `npm run build` | 成功 |
| `npm run test:python`（參考答案與替代解法跑全部測資） | 全部通過 |
| `scripts/validate_notebooks.py`（官方 nbformat 驗證） | 11 / 11 通過（含新增的 sort_four、sort_blank） |

新增的測試：
- `tests/sortlab.test.ts`（83 項）：4 種演算法 × 升冪、降冪 × 9 組資料（含重複、只有 1 筆、已排序、反序）。每一步的行號序列都和 Pyodide 實際逐行追蹤一致，最後結果和 stdout 也正確。另外驗證比較、交換、寫入的計數定義，字串和 tuple 的比較，以及 reverse=True 時的穩定性。
- `tests/sortlab-content.test.ts`（54 項）：
  - 17 個實作練習：參考解答真正執行後的輸出等於頁面上的「應該輸出」，而且起始程式不會直接通過。
  - 22 個常見錯誤：修正程式的輸出正確；錯誤程式會產生標示的錯誤類型，或產生不同的輸出。
  - 12 個「預測輸出」題：正確選項等於 Python 真正的輸出。
- `tests/notebook.test.ts` 新增 4 項：
  - 預設檔名 `班級_座號_姓名_Python計數與排序實作.ipynb`。
  - 四題匯出不含參考答案。
  - 空白版本的程式儲存格是空的。
  - 匯出後可以再匯入。

### 瀏覽器實測（npm run preview，內建瀏覽器）
- 總覽、Stage 0～11、診療室、四題頁面、舊版 /sorting-lab 都能開啟，沒有出現 JavaScript 錯誤。
- 逐一點過 Stage 0～6、8～10 每一張概念卡的九個步驟（共 238 次點擊），console 沒有錯誤。
- 氣泡排序動畫按到第 8 步時，變數表（i=0、j=1、比較結果 False、比較 2 次、交換 1 次）和程式第 5 行的高亮正確。
- b019 Level 3 輸入一行解法並提交判題：Pyodide 真正判題，**Accepted 8/8**。
- b019 Level 1 程式排序題排好後按檢查：「兩個範例都由 Python 真正執行通過」。
- b021 E 執行追蹤：產生 65 步，變數、舊值、流程圖同步都正確。
- 診療室第 4 題：錯誤程式真正出現 TypeError，修正程式輸出 1。
- 無窮迴圈 `while True: pass`：4.0 秒後被強制停止，並顯示說明。
- 練習區的程式重新整理頁面後仍然保留（`pcl2:sortlab` 版本 1）。
- 教師工具列：隱藏提示（Workspace 的提示按鈕變成 display:none）、隱藏導覽列、放大字體都正常。
- Notebook 匯出（在頁面中攔截下載內容檢查）：
  - 四題：nbformat 4.5，只有學生寫過的 b019 有程式。
  - 空白版本：4 個程式儲存格都是空的。
  - 單題 b021：檔名正確。
- 手機寬度 375 px 加深色模式：沒有水平捲軸。第 9 階段排名表的「第 N 名」原本會換行，已修正。
- 既有頁面（首頁、課程、第 16 題、實作、作業中心、Python 教室、數學教室、錯誤診斷、教師、關於）都能正常開啟。

### 尚未測試
- 尚未部署到 GitHub Pages。正式網址目前仍是舊版本，要等老師確認後才會部署。
- 拖曳卡片在觸控裝置上：已提供 ←/→ 按鈕作為替代，但沒有在真正的手機或平板上測試過觸控拖曳。

---

## 教師模式密碼（2026-12-18）
- `npx vitest run`：242 通過、2 略過。略過的 2 項需要設定環境變數 TEACHER_PASSWORD 才會執行；本機設定後 4/4 通過，包含確認 src、tests、docs 裡都沒有密碼原文。
- `npm run build` 成功，dist 裡也沒有密碼原文。
- 瀏覽器實測（本機 preview）：
  - 輸入錯誤密碼會顯示「密碼錯誤」。
  - 輸入正確密碼後，可以看到 16 題參考答案、排序實驗室 17 題練習答案、實作區第五層答案、練習下方的教師答案。
  - 登出後：學生端提示只到第四層，並顯示「完整參考答案只在教師模式中顯示」；練習下方沒有教師答案。
  - 原本儲存在瀏覽器裡的「教師模式開啟」設定，在沒有輸入密碼的分頁中會自動視為關閉。
