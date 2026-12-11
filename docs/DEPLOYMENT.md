# 安裝與部署

本網站是**純靜態網站**：建置後只有 HTML、JavaScript、CSS 檔案，不需要資料庫或後端伺服器。Python 在學生的瀏覽器中執行（Pyodide / WebAssembly）。

需求：Node.js 22 以上（建置時需要；學生端只需要瀏覽器）。Python 3 只用於教材驗證腳本，不是必要條件。

## Windows

1. 到 <https://nodejs.org> 下載 LTS 版安裝（一路「下一步」）。
2. 在專案資料夾按右鍵 →「在終端機中開啟」（或開啟 PowerShell 後 `cd` 到資料夾）。
3. 執行：
   ```powershell
   npm ci
   npm run dev
   ```
4. 瀏覽器打開終端機顯示的網址（通常是 http://localhost:5173）。

## macOS

```bash
brew install node    # 或到 nodejs.org 下載安裝程式
cd python-code-lab
npm ci
npm run dev
```

## 建置正式版本

```bash
npm run build      # 產生 dist/ 資料夾
npm run preview    # 在 http://localhost:4173 測試正式版本
```

`dist/` 資料夾裡的所有檔案就是完整網站。

## 靜態網站空間（GitHub Pages、Netlify、Cloudflare Pages、學校網站空間）

- 把 `dist/` 的**內容**上傳到網站根目錄或任何子資料夾即可。預設使用相對路徑（`base: "./"`）與 HashRouter，不需要設定伺服器的網址改寫規則。
- 若平台要求絕對路徑，可在建置時設定：`BASE_PATH=/子路徑/ npm run build`。
- GitHub Pages 請直接使用已準備好的 workflow，詳見 [GITHUB_PAGES_DEPLOYMENT.md](GITHUB_PAGES_DEPLOYMENT.md)。

## 學校內網（無法連線到 CDN）

1. 在可以上網的電腦執行：
   ```bash
   npm ci
   npm run pyodide:local                       # 複製 Pyodide 到 public/pyodide/
   VITE_PYODIDE_BASE=./pyodide/ npm run build  # Windows PowerShell：$env:VITE_PYODIDE_BASE="./pyodide/"; npm run build
   ```
2. 把 `dist/` 整個資料夾複製到內網的網頁伺服器（IIS、Apache、Nginx、NAS 的 Web Station 都可以）。
3. 網頁伺服器需要把 `.wasm` 檔以 `application/wasm` 類型提供（新版 IIS／Apache／Nginx 預設即是；舊版 IIS 需要在「MIME 類型」新增 `.wasm` → `application/wasm`）。
4. 網站唯一需要的外部資源是 Pyodide；自架後所有檔案都來自你的伺服器（開發時已實際測試自架建置可以正常執行 Python）。數學公式字型（KaTeX）已打包在網站內。

> 直接用檔案總管雙擊 `dist/index.html`（`file://`）**無法**執行 Python，因為瀏覽器禁止從 file:// 載入 Web Worker 與 WebAssembly 模組。請一定要透過網頁伺服器開啟；臨時可以在 `dist` 資料夾執行 `npx serve .` 或 `python -m http.server`。

## 安全性設定說明

- `index.html` 設有 Content-Security-Policy：只允許本站與 `cdn.jsdelivr.net` 的程式、禁止 `<object>`、限制連線對象。自架 Pyodide 時可以把 CSP 中的 `cdn.jsdelivr.net` 移除。
- 學生程式在獨立的 Web Worker 中執行；Worker 內停用了 fetch、XMLHttpRequest、WebSocket、IndexedDB，並封鎖 `import js`、`import pyodide`。**這不是完整的安全沙盒**，主要是降低學生程式意外影響網頁的機會。
- 每次執行使用全新的命名空間，一般執行限時 5 秒、判題每組 4 秒、輸出上限 100,000 字元；超時或按「停止」會直接終止並重建 Worker。

## 可用指令

| 指令 | 作用 |
|---|---|
| `npm run dev` | 開發模式 |
| `npm run build` | 型態檢查並建置正式版本到 `dist/` |
| `npm run preview` | 測試正式版本 |
| `npm run typecheck` | 只做 TypeScript 型態檢查 |
| `npm test` | 單元測試（含 Node 版 Pyodide 執行所有參考答案、Notebook 匯出入 15 種情境） |
| `npm run test:python` | 用 CPython 驗證所有參考答案與測資 |
| `npm run test:notebooks` | 用官方 nbformat 驗證 `npm test` 產生的 Notebook（需 `pip install nbformat`） |
| `npm run gen:tests` | 重新產生測資（會覆寫 tests.json） |
| `npm run pyodide:local` | 複製 Pyodide 到 `public/pyodide/` 供自架使用 |
