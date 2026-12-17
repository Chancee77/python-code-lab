# PROJECT_STATUS

最後更新：2026-12-11

## 階段進度

| 階段 | 狀態 |
|---|---|
| 1. 讀取教材、整理 16 題規格 | ✅ 完成（`src/lessons/catalog.ts`，逐字依原始教材） |
| 2. 原始教材審查 | ✅ 完成（`docs/SOURCE_REVIEW.md`） |
| 3. 專案骨架（React 18 + TypeScript + Vite + Tailwind v4 + HashRouter） | ✅ 完成 |
| 4. Pyodide Worker、編輯器、判題 | ✅ 完成 |
| 5. 16 題教學內容與互動工具 | ✅ 完成 |
| 6. 作業中心、Notebook 匯出入、教師模式 | ✅ 完成 |
| 7. Python／數學／排序／錯誤診斷教室 | ✅ 完成 |
| 8. 測試、建置、部署設定、文件 | ✅ 完成（已部署到 GitHub Pages） |

## 驗證摘要（實際執行，詳見 docs/TEST_RESULTS.md）

- `npm run typecheck`：通過
- `npm test`：6 個測試檔、99 項測試全部通過
  - 16 題所有參考答案（含其他寫法）在 Node 版 Pyodide 0.26.4 中通過全部測資
  - 每題至少 8 組測資、5 個常見錯誤、5 題測驗（≥3 種題型）、逐行講解涵蓋所有程式行、流程圖行號有效、觀念連結有效
  - 每個常見錯誤的錯誤版與修正版**實際執行**結果不同
  - Q13 無最高次數並列、Q16 無總分與數學皆同、Q15 無大小寫歧義
  - Notebook 匯出入 15 種情境
- `npm run test:python`：CPython 驗證全部通過
- `npm run test:notebooks`：9 個匯出的 Notebook 通過官方 nbformat 5.11.1 驗證
- `npm run build` + `npm run preview`：正式建置版本瀏覽器驗收 18 項全部通過（含自架 Pyodide）

## 尚未完成／需要老師決定

| 項目 | 說明 |
|---|---|
| GitHub Pages 公開部署 | ✅ 2026-12-11 已部署：<https://chancee77.github.io/python-code-lab/>。GitHub Actions 上所有檢查（型態、CPython、Vitest、nbformat）通過；正式網址上第 01 題實際判題 Accepted 8 / 8 |
| 授權條款 | 程式碼與教材的授權（LICENSE）尚未決定 |
| 其他瀏覽器實測 | 只在 Chromium 測試；Safari、Firefox、手機實機未測 |
| Jupyter／Colab 實際開啟 | 只用 nbformat 驗證格式 |

## 本階段修正的問題

- 自動測試發現 8 個「常見錯誤」示範在預設輸入下看不出差異，已補上能顯示差異的輸入或改用可觀察的錯誤（詳見 SOURCE_REVIEW）。
- 第 14、15 題的引導式練習骨架補上 `____` 填空。
- 手機版面：lesson 步驟導覽、測驗排序題、Grid 欄寬造成的水平溢出已修正。
- 執行視覺化與實作區在 1024 px 寬度時的欄寬溢出已修正。

---

## 排序視覺化學習實驗室（feature/sorting-visual-lab）

狀態：本機開發與測試完成，**尚未合併到 main，也尚未部署**，等待教師確認。

- 新路由：`#/sort-lab`（總覽）、`#/sort-lab/0`～`#/sort-lab/11`、`#/sort-lab/mistakes`、`#/sort-lab/problem/13`～`16`
- 舊版 `#/sorting-lab` 保留
- 詳細說明見 `docs/SORTING_TEACHER_GUIDE.md`，測試結果見 `docs/TEST_RESULTS.md`

### 已知限制
- 動畫是 JavaScript 教學模擬（已用 Pyodide 追蹤驗證每一步的行號和結果）。四題的 E 執行追蹤和所有「執行」按鈕才是真正執行 Python。
- 教師的「隱藏答案」只是畫面上的隱藏，不是真正的保密。
- 第一次執行需要下載 Pyodide（約 10 MB）。沒有載入 Python 環境時不能執行程式。
- 拖曳卡片在觸控裝置上沒有實機測試過，可以改用 ←/→ 按鈕。
- Notebook 匯入沿用作業中心的匯入流程，排序實驗室頁面只提供連結。
- 比較實驗室和動畫最多 12 筆資料，這是為了讓畫面清楚，並不是演算法本身的限制。
