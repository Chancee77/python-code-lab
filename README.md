# Python Code Lab 2.0

正式網站：<https://chancee77.github.io/python-code-lab/>

給高中程式初學者的 Python 互動教學網站（繁體中文）。16 道題目從巢狀迴圈、字串、函數與數學、串列、集合字典，一路到多條件排序；每一題都有白話拆解、手動解題活動、流程圖、逐行講解、**真正的 Python 逐行執行視覺化**、常見錯誤實際比較、觀念測驗、自動判題，以及可繳交到 Google Classroom 的 Jupyter Notebook（.ipynb）匯出。

- 純靜態網站，可部署在 GitHub Pages 或任何網頁空間，不需要後端或資料庫。
- Python 在學生瀏覽器的 Web Worker 中以 Pyodide（CPython 3.12 / WebAssembly）執行。
- 學生資料只存在學生自己的瀏覽器，不會上傳，也不會傳給任何 AI 服務。

## 快速開始

```bash
npm ci
npm run dev        # 開發模式 http://localhost:5173
npm test           # 單元測試
npm run build      # 建置到 dist/
npm run preview    # 測試正式版本 http://localhost:4173
```

需要 Node.js 22 以上。

## 功能

| 區域 | 內容 |
|---|---|
| 16 題課程 | 每題 12 個步驟；16 個專屬互動工具（磁磚產生器、乘法表與 f-string 實驗室、3D 距離、log10／log2 位數、集合文氏圖、次數統計、泡沫排序動畫、多條件排名…） |
| 實作區 | 跟著老師學／引導式練習／獨立實作（正式作業區）三個獨立程式區；執行、停止、判題、草稿、5 層提示 |
| 判題 | 每題 8～10 組測資；AC／WA／RE／SE／TLE／OLE；第 06、07 題 AST 檢查；教學模式與挑戰模式 |
| 教室 | Python 基礎 36 個觀念、數學 28 個單元、排序實驗室、錯誤診斷 15 種 |
| 作業中心 | 選題與配分（預設第 13～16 題各 25 分）、完成狀態、下載前檢查、單題／所選／全部／空白 Notebook、匯入 Notebook |
| 教師模式 | 投影放大、快速切換、顯示答案、教師詳解版與空白作業下載（介面模式，無權限保護） |

## 文件

| 文件 | 內容 |
|---|---|
| [PROJECT_STATUS.md](PROJECT_STATUS.md) | 開發進度與驗收狀態 |
| [docs/TEACHER_GUIDE.md](docs/TEACHER_GUIDE.md) | 教師使用指南 |
| [docs/STUDENT_GUIDE.md](docs/STUDENT_GUIDE.md) | 學生使用說明 |
| [docs/GITHUB_PAGES_DEPLOYMENT.md](docs/GITHUB_PAGES_DEPLOYMENT.md) | GitHub Pages 部署教學（GitHub Desktop） |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Windows／macOS 安裝、靜態空間、學校內網、自架 Pyodide |
| [docs/SOURCE_REVIEW.md](docs/SOURCE_REVIEW.md) | 原始教材審查紀錄（原題未定義事項與網站處理方式） |
| [docs/ADDING_A_QUESTION.md](docs/ADDING_A_QUESTION.md) | 如何新增或修改題目 |
| [docs/TEST_RESULTS.md](docs/TEST_RESULTS.md) | 實際測試結果 |
| [docs/samples/](docs/samples/) | 匯出的作業 Notebook 範例（虛構學生資料） |

## 專案結構

```
src/
├── lessons/          題庫（教師資料）：catalog.ts、lesson01～16（內容、參考答案、測資）
├── data/             Python／數學／錯誤診斷教室內容
├── visualizations/   16 題互動工具
├── sorting/          排序演算法步驟產生器
├── workers/          Pyodide Web Worker 與 Python 核心（執行、追蹤、AST 檢查）
├── services/         執行器、判題、儲存、Notebook 匯出入
├── components/       編輯器、執行視覺化、流程圖、測驗、共用元件
├── pages/            各頁面
└── hooks/ utils/ types/ styles/
scripts/              測資產生、CPython 驗證、nbformat 驗證、自架 Pyodide
tests/                Vitest 單元測試
```

## 安全與限制

- Worker 停用網路 API 並封鎖 `import js` / `import pyodide`，每次執行使用新命名空間並有時間與輸出上限；**但這不是完整的安全沙盒**。
- 教師模式沒有身分驗證；挑戰模式的隱藏測資並非真正保密。
- AST 次方檢查無法辨識所有規避方式。
- 規則式錯誤診斷只能提供「可能原因」。

## 授權

老師已於 2026-12-11 確認教材可以公開，網站可部署為公開網站。程式碼的授權條款（LICENSE）尚未選定。
