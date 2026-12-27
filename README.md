# 醫藥生物統計互動教室

線上版：<https://dayruuuu.github.io/biostat/>

離線使用：下載整個資料夾，用瀏覽器開啟 `index.html`。不需安裝、不需網路、不需建置步驟。

若瀏覽器限制本機檔案，可在此資料夾執行 `python3 -m http.server 8766`，再開啟 <http://localhost:8766>。

## 檔案

| 路徑 | 內容 |
|---|---|
| `js/stats.js` | 統計計算（純函式） |
| `js/ui.js` | 圖表、公式、互動元件 |
| `js/app.js` | 章節排版、導覽、搜尋、深淺色 |
| `js/chapters/` | 22 章內容與參考資料 `refs.js` |
| `vendor/katex/` | KaTeX 0.15.3（MIT 授權），唯一的外部套件 |
| `test/` | 與 R 的比對 |

新增章節：在 `js/chapters/` 任一檔加入 `CHAPTERS.push({...})`，欄位比照現有章節；側邊欄與搜尋會自動更新。

## 測試

用瀏覽器開啟 `test/index.html`，會將 126 項結果與 R 的參考值比較。

修改 `test/reference.R` 後，重新產生參考值（需 survival、pwr、car、DescTools、mvtnorm、pROC、rstatix、boot、jsonlite）：

```bash
Rscript test/reference.R
```
