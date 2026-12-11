# 如何新增或修改題目

題庫（教師資料）與學生資料完全分開：題目在 `src/lessons/`，學生作答只存在瀏覽器的 IndexedDB／localStorage。

## 檔案結構（以第 17 題為例）

```
src/lessons/
├── catalog.ts            ← 題目基本資料（標題、原始題目文字、範例、判題模式）
├── index.ts              ← loadLesson()：依題號延遲載入
└── lesson17/
    ├── index.ts          ← 完整教學內容（LessonContent）
    ├── solution.py       ← 主要參考答案（逐行講解的對象）
    ├── alt_xxx.py        ← 其他寫法（選填，也會被驗證）
    └── tests.json        ← 測資（至少 8 組）
src/visualizations/       ← 每題專屬的互動工具（Manual 手動解題 + Tool）
```

## 步驟

1. **型別**：在 `src/types/index.ts` 的 `LessonId` 加入 `"17"`。
2. **基本資料**：在 `catalog.ts` 的 `LESSONS` 加一筆。`originalDescription`、`inputSpecification`、`outputSpecification`、`examples` 請**逐字**照原始教材；原題沒說清楚的地方記錄在 `docs/SOURCE_REVIEW.md`，不要自行改題。
   - `judgeMode`：輸出格式（空格寬度、行尾）是考點時用 `"strict"`，否則用 `"lines"`。
   - `forbidFullPower: true`：需要 AST 檢查禁止完整次方時才加。
3. **參考答案**：寫 `lesson17/solution.py`。
4. **測資**：在 `scripts/generate_testcases.py` 加一個**獨立的 oracle 函數**（不要直接呼叫參考答案）與測資清單，執行 `npm run gen:tests`。測資要涵蓋：範例、最小值、最大值、邊界、原題提到的特殊情況；並避開原題未定義的情況（例如並列）。`hidden: true` 的測資在挑戰模式中先不顯示內容。
5. **教學內容**：複製一個現有的 `lessonXX/index.ts` 修改。需要：
   - `plain`、`scenario`、`inputDemo`、`concepts`（連到 `/math-lab/<key>` 或 `/python/<key>`，key 必須存在於 `src/data/`）
   - `algorithmSteps`、`pseudocode`、`flow`（節點的 `lines` 對應 solution.py 的行號，執行視覺化會同步亮起）
   - `lineExplanations`：solution.py 每一行非空白程式都要有講解（`L(...)` 輔助函數）
   - `commonErrors`：至少 5 個（`E(...)`）。**錯誤版在 `sampleInput`（或第一個範例）下必須真的出錯或輸出不同**
   - `quizzes`：至少 5 題、至少 3 種題型
   - `hints`：4 層文字提示（第 5 層自動顯示參考答案）
   - `starterCode`：引導式練習骨架，用 `____` 標示要填的地方
6. **互動工具**：在 `src/visualizations/` 新增元件，匯出 `Manual` 與 `Tool`，並在 `src/visualizations/index.ts` 的 `VIS` 註冊。
7. **驗證**：
   ```bash
   npm run test:python   # CPython：所有 .py 通過全部測資
   npm test              # 結構檢查、Pyodide 執行、常見錯誤差異、Notebook
   npm run build
   ```
   `tests/lessons.test.ts` 會自動檢查上面列的所有條件，缺任何一項都會失敗，GitHub Actions 也不會部署。

## 只修改現有題目的文字

直接改對應的 `lessonXX/index.ts` 或 `catalog.ts`，執行 `npm test` 確認後 Push 即可。如果修改的是題目規格本身，請同時更新 `docs/SOURCE_REVIEW.md` 說明原因。
