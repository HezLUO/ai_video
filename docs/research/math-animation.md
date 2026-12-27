# 如何讓首尾兩個數字移動配對，修改後仍可重播？

本次只查閱官方文件，未實際渲染。建議以同一個 6 秒片段評估候選工具。先選一個試作，達標即可停下。

## 製作分工

[Codex](https://openai.com/index/introducing-codex/) 可修改程式及執行命令。以下兩條程式製作路線都要備妥執行環境、繁中字型和音效檔。保存原始碼、素材、版本及輸出命令，才方便下一次換題。

| 方案 | 官方文件能確認的能力 | 要額外準備或測試的部分 |
| --- | --- | --- |
| ChatGPT 對話 | [資料分析環境](https://help.openai.com/en/articles/8437071-data-analysis-with-chatgpt) 可編寫及執行部分 Python 程式，使用上載的檔案。 | 可先用來討論腳本和整理逐幕指示。文件未保證所需字型、影音編碼器、逐幀同步或跨次重建。若試用此路線，要實測能否下載原始碼和有聲影片，再以新對話重做。 |
| Codex 配合 Remotion | [Composition](https://www.remotion.dev/docs/composition) 設定寬高、幀率、長度和輸入參數。[插值](https://www.remotion.dev/docs/interpolate) 控制位置，[Sequence](https://www.remotion.dev/docs/sequence) 配合[音訊元件](https://www.remotion.dev/docs/html5-audio) 指定出聲幀。[命令列](https://www.remotion.dev/docs/cli/render) 可按指定[編碼](https://www.remotion.dev/docs/encoding) 輸出 MP4。 | 試用獨立數字元件，測試繁中換行及不同位數的碰撞。若片中主要是字卡、倒數和數字移動，建議先試這條路線，因為可以共用一條以幀計的時間軸。 |
| Codex 配合 Manim Community | [文字與算式](https://docs.manim.community/en/stable/guides/using_text.html) 可分別用 Pango 及 LaTeX。[Transform](https://docs.manim.community/en/stable/reference/manim.animation.transform.Transform.html) 控制物件變化，[Scene.add_sound](https://docs.manim.community/en/stable/reference/manim.scene.scene.Scene.html) 插入音效，[渲染設定](https://docs.manim.community/en/stable/guides/configuration.html) 可調解像度、幀率及輸出格式。 | 若需要多步代數變形，可先試這條路線。使用 MathTex 時要準備 LaTeX。測試直式場景的取景範圍、中文字與數式基線及音效時機。 |

## 建議的換題測試

1. 用 1080 × 1920、30 fps 顯示「首尾配對」。讓 1 和 100 在第 60 幀靠攏，響一下並顯示 101。核對繁中、算式、手機可讀性，以及匯出影片聲畫偏差是否在一幀內。
2. 改為 2 和 20，答案改為 22。把靠攏時間移後 15 幀，檢查音效有否一同移動。關閉再開專案，重新輸出有聲 MP4。
3. 記下初次設定時間、第二次改動時間、手動調位次數和額外費用。這些結果才可以用來比較實際製作負擔。

## 使用前核對

- [OpenAI 方案](https://chatgpt.com/pricing/) 列出 ChatGPT 和 Codex 的可用功能及用量差異。
- [Remotion 授權與價格](https://www.remotion.dev/docs/license/pricing) 列明個人及最多三人的公司可用免費方案。按實際使用主體核對資格，別只計算製作人數。
- [Manim Community 授權](https://github.com/ManimCommunity/manim/blob/main/LICENSE) 為 MIT。字型、音效等素材的使用條件要另行查核。
