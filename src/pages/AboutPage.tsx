export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <section className="card space-y-2 rich">
        <h1 className="h2">關於 Python Code Lab 2.0 與安全限制</h1>
        <h3 className="h3">資料存在哪裡？</h3>
        <ul><li>所有作答、草稿、基本資料都只存在你自己的瀏覽器（IndexedDB 與 localStorage），網站沒有伺服器資料庫，也不會上傳。</li>
          <li>清除瀏覽器資料、使用無痕模式、換電腦或換瀏覽器都可能讓資料消失，請定期到作業中心下載 Notebook 備份。</li>
          <li>學生程式碼不會傳送給任何第三方 AI 服務。錯誤提示是網站內建的規則式診斷。</li></ul>
        <h3 className="h3">Python 怎麼執行？</h3>
        <ul><li>使用 Pyodide（編譯成 WebAssembly 的 CPython）在瀏覽器的 Web Worker 中執行，第一次執行時從 CDN（cdn.jsdelivr.net）下載約 10 MB，之後使用瀏覽器快取。學校網路若封鎖 CDN，可依部署文件改用自架 Pyodide。</li>
          <li>每次執行都使用新的命名空間；設有執行時間上限（一般執行 5 秒、每組測資 4 秒）與輸出量上限；按「停止」會直接終止 Worker 並重新建立。</li>
          <li>Worker 中封鎖了 js、pyodide 等模組的 import，並停用 fetch 等網路 API，降低程式碼存取網頁的能力。<strong>這不是完整的安全沙盒</strong>，請勿執行來路不明的程式碼。</li></ul>
        <h3 className="h3">判題與教師模式的限制</h3>
        <ul><li>測資存在網頁程式中，「挑戰模式」只是先不顯示隱藏測資內容，懂得使用開發者工具的人仍然看得到，<strong>並非真正保密</strong>。</li>
          <li>第 06、07 題「不可直接計算完整次方」以 AST 靜態分析檢查常見寫法，無法辨識所有規避方式。</li>
          <li>教師模式只是介面模式（投影放大、顯示答案），<strong>沒有任何身分驗證或權限保護</strong>。</li>
          <li>測資通過率是練習回饋，不等於教師正式評定的成績。</li></ul>
        <h3 className="h3">繳交作業</h3>
        <p>網站只會下載 .ipynb 檔到你的電腦，不會自動上傳到 Google Classroom。請依作業中心的說明自行上傳。</p>
      </section>
    </div>
  );
}
