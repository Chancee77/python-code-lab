# GitHub Pages 部署教學（給第一次使用的老師）

> ⚠️ **公開部署前請先確認兩件事：**
> 1. 教材（段考題庫、b005／b019／b020／b021 題目文字）是否可以公開放在網路上。
> 2. Repository 要設為 Public 還是 Private。免費帳號的 GitHub Pages 需要 **Public** Repository；Private Repository 需要付費方案（GitHub Pro／Team／Enterprise）才能使用 Pages。
>
> 網站本身不含任何學生資料（學生作答只存在各自的瀏覽器），但題目內容會公開。

本專案已經包含所有需要的設定檔，你**不需要修改任何程式**：

| 檔案 | 作用 |
|---|---|
| `.github/workflows/deploy.yml` | Push 到 `main` 分支後自動檢查、測試、建置並部署 |
| `vite.config.ts` | 預設使用相對路徑 `./`，Repository 叫什麼名字都能正常運作 |
| `src/App.tsx` | 使用 HashRouter（網址像 `…/#/lesson/01`），重新整理任何頁面都不會 404 |
| `public/.nojekyll` | 告訴 GitHub Pages 不要用 Jekyll 處理檔案 |

---

## 1. 如何建立 GitHub Repository

1. 到 <https://github.com> 登入（沒有帳號就先註冊）。
2. 右上角「＋」→「New repository」。
3. Repository name 輸入英文名稱，例如 `python-code-lab`。
4. 選擇 **Public** 或 **Private**（見上方提醒）。
5. **不要**勾選「Add a README file」（專案裡已經有了）。
6. 按「Create repository」。

## 2. 如何使用 GitHub Desktop 上傳專案

1. 安裝並開啟 GitHub Desktop，登入同一個 GitHub 帳號。
2. 選單「File」→「Add local repository…」→ 選擇 `python-code-lab` 資料夾。
   - 如果出現「This directory does not appear to be a Git repository」，按「create a repository」，Name 保持資料夾名稱，按「Create repository」。
3. 左下角 Summary 輸入「第一次上傳」，按「Commit to main」。
4. 上方按「Publish repository」（如果已經在網站建立了同名 Repository，選擇該 Repository）。
   - 注意 GitHub Desktop 的「Keep this code private」勾選框要與你的決定一致。
5. 完成後按「View on GitHub」確認檔案已經上傳。

> `node_modules`、`dist` 等資料夾已經列在 `.gitignore`，不會被上傳，這是正常的。

## 3. 如何設定 GitHub Pages

1. 在 GitHub 網站打開你的 Repository。
2. 上方「Settings」→ 左側「Pages」。
3. 「Build and deployment」→「Source」選擇 **GitHub Actions**（不是 Deploy from a branch）。
4. 不需要按儲存，選完就生效。

## 4. 如何啟用 GitHub Actions

1. Repository 上方「Actions」分頁。
2. 如果看到「Workflows aren't being run on this repository」或「I understand my workflows, go ahead and enable them」，按下啟用。
3. 左側應該看到「Build and deploy to GitHub Pages」。
4. 第一次設定好 Pages 後，可以點這個 workflow →「Run workflow」→「Run workflow」手動執行一次；之後每次 Push 到 `main` 都會自動執行。

## 5. 如何取得正式網站網址

部署成功後，網址會出現在：

- 「Settings」→「Pages」最上方的「Your site is live at …」，或
- 「Actions」→ 點開最新一次成功的執行 →「deploy」方塊下方的網址。

網址格式通常是：`https://你的帳號.github.io/python-code-lab/`

學生直接打開這個網址即可，第一次執行程式時會下載 Python（約 10 MB）。

## 6. 如何更新網站內容

1. 在電腦上修改檔案（例如題目內容在 `src/lessons/lessonXX/index.ts`）。
2. （建議）先在電腦上確認：`npm test` 和 `npm run build` 都成功。
3. 打開 GitHub Desktop，左側會列出修改的檔案。
4. 輸入 Summary（例如「修正第 03 題說明」），按「Commit to main」。
5. 按上方「Push origin」。
6. 約 2～4 分鐘後網站自動更新（瀏覽器可能需要按 Ctrl+F5 / ⌘+Shift+R 重新整理）。

## 7. 如何確認自動部署成功

1. Repository 的「Actions」分頁。
2. 最新一筆執行前面是 **綠色勾勾 ✓** 代表成功；黃色圓點代表執行中；**紅色叉叉 ✗** 代表失敗。
3. 成功後打開網站，確認首頁、任一題的「執行程式」、「提交判題」都正常。

## 8. 如何查看部署錯誤

1. 「Actions」→ 點開紅色 ✗ 的那一筆。
2. 點左側失敗的工作（通常是「build」）。
3. 展開紅色 ✗ 的步驟，看最後幾行錯誤訊息：

| 失敗的步驟 | 常見原因 |
|---|---|
| Install dependencies | `package-lock.json` 沒有一起上傳，或與 `package.json` 不一致 |
| Type check | TypeScript 型態錯誤，訊息會指出檔案與行號 |
| Verify reference solutions | 修改了參考答案或測資，兩者不一致 |
| Unit tests | 教材結構不完整（例如常見錯誤少於 5 個、測資少於 8 組）或測試失敗 |
| Deploy | Pages 的 Source 沒有設為「GitHub Actions」 |

**任何一個檢查失敗都不會部署**，網站會維持上一個成功的版本，所以學生不會看到壞掉的網站。

## 9. 如何處理白畫面及 404 問題

| 狀況 | 處理方式 |
|---|---|
| 打開網址出現 GitHub 的 404 頁面 | 部署尚未完成或失敗：檢查 Actions；確認 Pages Source 是「GitHub Actions」；剛部署完可能要等 1～2 分鐘。 |
| 網頁一片空白 | 按 F12 開啟開發者工具看 Console。若是 `Failed to load module script` 或 404 找不到 `assets/…js`，代表路徑設定被改過：確認 `vite.config.ts` 的 `base` 是 `"./"`，且 workflow 沒有設定錯誤的 `BASE_PATH`。 |
| 子頁面重新整理出現 404 | 網址應該長得像 `…/#/lesson/01`（有 `#`）。若網址沒有 `#`，代表有人把 HashRouter 改成 BrowserRouter，請改回來。 |
| 舊版本畫面一直出現 | 瀏覽器快取：按 Ctrl+F5（Mac：⌘+Shift+R）強制重新整理。 |

## 10. 如何處理 Pyodide 載入失敗

網站右上角顯示「Python 載入失敗・重試」時：

1. 先按「重試」。
2. 檢查網路：Pyodide 預設從 `cdn.jsdelivr.net` 下載。學校網路若封鎖此網域，請網管開放，或改用自架方式：
   ```bash
   npm run pyodide:local
   VITE_PYODIDE_BASE=./pyodide/ npm run build
   ```
   這會把 Pyodide 一起放進網站（約 15 MB），不再需要 CDN。若要讓 GitHub Actions 也這樣建置，把 workflow 的 Build 步驟改成：
   ```yaml
   - name: Build
     run: |
       npm run pyodide:local
       npm run build
     env:
       VITE_PYODIDE_BASE: ./pyodide/
   ```
3. 太舊的瀏覽器不支援 WebAssembly：請使用新版 Chrome、Edge、Firefox 或 Safari。
4. 部分瀏覽器擴充功能（廣告阻擋、資安軟體）可能攔截 Web Worker 或 WebAssembly，可以先用無痕視窗測試。

## 11. 如何復原至上一個正常版本

**方法 A：用 GitHub Desktop 還原某次修改（建議）**

1. GitHub Desktop 左側「History」分頁。
2. 在造成問題的那一筆 commit 上按右鍵 →「Revert changes in commit」。
3. 按「Push origin」，網站會自動重新部署成還原後的內容。

**方法 B：重新部署以前成功的版本**

1. 「Actions」→ 找到以前成功（綠色 ✓）的那一筆執行。
2. 右上角「Re-run all jobs」。
   注意：這只是暫時恢復網站；下一次 Push 時仍會部署最新的程式碼，所以之後還是要用方法 A 把錯誤修正掉。

---

### 本機驗證正式建置版本

部署前可以在自己的電腦上測試「正式建置」的結果（不是開發模式）：

```bash
npm ci
npm run build
npm run preview
```

打開終端機顯示的網址（通常是 <http://localhost:4173>），檢查首頁、16 題、執行程式、判題、下載 Notebook。
