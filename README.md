# 1142942-HW06｜霓虹井字棋

張昱德 · 大學程式設計作業 HW06

## 開始遊戲

在 Windows 將 ZIP「全部解壓縮」，進入 HW06 資料夾，雙擊 index.html 即可離線遊玩。要編輯程式，在 Visual Studio 2022 選擇「檔案 → 開啟 → 資料夾」，選取含 index.html 的資料夾，修改並儲存後重新整理瀏覽器。

點選空格放下青色 X。粉色 O 由電腦控制，思考時棋盤會鎖定。橫、直或斜線先連成三子即獲勝，滿盤無連線則平手。「重新開始」可隨時中止當局，未完成的對局不列入戰績。「清除戰績」將三項累計歸零。

音效預設開啟，背景音樂可由右上角開啟。兩者獨立控制，音訊由 Web Audio 即時合成。戰績使用 localStorage 保存於目前瀏覽器。直接開啟檔案時的儲存行為依瀏覽器而異，搬動專案、使用無痕模式或改用線上網址可能會看到不同紀錄。

## 檔案

| 檔案 | 用途 |
| --- | --- |
| index.html | 遊戲畫面與操作按鈕 |
| style.css | 響應式排版、棋盤光影、落子和結算動畫 |
| script.js | 回合管理、Minimax、粒子、音訊與戰績 |
| assets/horizon.svg | 原創霓虹落日、城市剪影及透視網格 |
| tests/verify.js | 獨立勝負判定與不敗窮舉測試 |

## 電腦策略與驗證

Minimax 逐步模擬雙方所有合法回應。O 取最高分，X 取最低分，平手為零。終局分數納入剩餘空格數，以優先選擇能更早取勝的路線。正式落子前收集所有同分最佳格，再從中均勻隨機抽取。

測試以獨立位元遮罩檢查全部 255,168 條合法終局路徑及其中間局面。接著保留玩家所有合法選擇及電腦所有同等最佳選擇，逐條走到終局。結果為玩家勝 0、電腦勝 2,528、平手 3,584，共 6,112 條。這些數字計算落子順序，不代表隨機遊玩的勝率。

若已有 Node.js，可在專案根目錄執行 `node tests/verify.js` 重跑驗證。遊戲本身僅需要瀏覽器。

## GitHub Pages 部署

1. 在 GitHub 建立名為 1142942-HW06 的公開儲存庫。
2. 選擇 Add file → Upload files，把解壓縮後 **HW06 資料夾內的檔案與子資料夾** 上傳至 main 分支。確認首頁 index.html 位於儲存庫根目錄，並保留 assets 資料夾。
3. 開啟 Settings → Pages，在 Build and deployment 選擇 Deploy from a branch。
4. 選擇 main 與 / (root)，按 Save。
5. 等待 Pages 部署成功，再從 Settings → Pages 的 Visit site 開啟遊戲。之後更新 main 分支即可重新發布。

[GitHub Pages 發布來源設定說明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
