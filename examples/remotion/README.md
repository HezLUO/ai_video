# S1 等差數列求和 · Remotion 樣片

學生看完應能解釋「原式和倒排副本逐項相加，一邊加 2、另一邊減 2，所以每對都是 20，十對的和計了原式兩次，要除以 2。」

按教師確認的方向，用深藍底、黃色原式、綠色副本及短音提示，無旁白。首幕問怎樣快點加，再複製倒排、逐對亮起、合計兩份、取回一份。每幕 4、5、7、5、5 秒。

## 重開與交付

在本目錄使用 Node 22、npm 10、Google Chrome。以 macOS 為例，先安裝鎖定版本，再開預覽。Studio 左側選 Sum 看全片或 Step1 至 Step5 看單幕，按空白鍵播放。

```sh
npm ci --ignore-scripts
npm run typecheck
npm run studio
```

關閉 Studio 後或在同一目錄另一個終端機執行以下指令。其他系統請改用當地 Chrome 執行檔路徑。最後一步需要 FFmpeg 的 ffprobe。

```sh
chrome="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
npm run render -- Step3 out/Step3.mp4 --browser-executable="$chrome"
npm run render -- Sum out/Sum.mp4 --browser-executable="$chrome"
(cd ../.. && npm run video -- examples/remotion/out/Sum.mp4)
```

老師可直接說「改成由 2 開始，每次加 3，合共 8 項，第三幕多留兩秒」。助手先複製本目錄的原始檔和兩個套件清單到新目錄，保留原版。改 `lesson.mjs` 的 first、step、count 和 seconds（例如 [4,5,9,5,5]），再按上面步驟重開。每幕動畫按幕內影格觸發，延長只增加幕末停留，下一幕連同音效一起順延。輸出單幕供試看，最後重算並重出 Sum。

限正整數首項和公差，5 至 10 項，首尾和最多 99，各幕至少 4、5、6、4、5 整秒。換題沿用色卡、順序、運算和音效。更長的數、不同解法或要改動作快慢，須改 `index.jsx` 對應場景並重看版面及音效。新版另存檔名，未發佈影片留在忽略的 out 目錄。

## 來源和用途

- 配對例題及參數約束沿用同庫 [HTML 版](../pairs/)，本版以 React 和 Remotion 繪製。兩種短音由 `sounds.mjs` 本機合成，每次預覽和輸出自動產生。沒有外來影片、錄音或音樂。專案原創部分未另授第三方使用權。
- Noto Sans HK 700 由 @fontsource/noto-sans-hk 6.0.0 提供，SIL OFL 1.1，授權全文見安裝後的 node_modules/@fontsource/noto-sans-hk/LICENSE。React 及 React DOM 19.3.1 採 MIT。完整版本見 package-lock.json。
- Remotion 和 CLI 4.0.551 僅作非商業技術評估。正式商用前須按使用主體核對 [Remotion 授權](https://www.remotion.dev/docs/license/faq)，付費另議。
