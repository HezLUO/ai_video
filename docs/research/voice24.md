# 《消失的面積》三語男聲試聽名單

2026-12-29 · [哪些語音模型值得試配普通話、香港粵語和英語？](https://github.com/HezLUO/ai_video/issues/24)

**建議每語先比較兩把現成男聲，逐語選擇。** 兩家都列出三種地區語言的男聲，方便在相同文案下分辨口音與停頓。先以[Google 官方試聽表](https://docs.cloud.google.com/text-to-speech/docs/list-voices-and-types)及[Azure 官方語言表](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support)查下列完整名稱。表中只確認語種與男聲，成熟感、自然度和冷幽默都待實聽。

| 語言 | Google Chirp 3 HD | Azure 標準神經語音 | 先聽甚麼 |
| --- | --- | --- | --- |
| 普通話 | `cmn-CN-Chirp3-HD-Charon` | `zh-CN-YunyangNeural` | 「斜率」的「率」及「格」的聲調，句末會否變成報幕 |
| 香港粵語 | `yue-HK-Chirp3-HD-Charon` | `zh-HK-WanLungNeural` | 「十五格變十六格」的入聲，「多咗個窿」能否自然連讀 |
| 英語（先試美式） | `en-US-Chirp3-HD-Charon` | `en-US-GuyNeural` | fifteen、sixteen 重音是否清楚，笑點是否刻意拖長 |

## 哪些地方能調

- [Chirp 3 HD 控制及輸出](https://docs.cloud.google.com/text-to-speech/docs/chirp3-hd)支援同步輸出 LINEAR16、MP3。停頓標記須放在 markup，時長隨上下文變化。自訂發音功能明列排除香港粵語。遇錯音先改口語措辭或換聲，不依賴這項功能修正粵語。
- Azure 可用 [SSML break](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-synthesis-markup-structure)指定停頓，[音素](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-synthesis-markup-pronunciation)須按語種核對，勿直接套用普通話拼音。官方語言表未列 WanLung 的風格選項。可取 [24 kHz 單聲道 PCM](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/rest-text-to-speech)供剪輯。

## 試用與公開發佈分開核對

- **Google**。自訂稿件須開通計費。[定價](https://cloud.google.com/text-to-speech/pricing)列每月首 100 萬字元免費，超出每百萬 30 美元，會自動收費。[使用說明](https://docs.cloud.google.com/text-to-speech/docs/basics)允許把自行合成的音訊放進影片，仍須遵守服務條款與適用法律。
- **Azure**。[API 試用](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/get-started-text-to-speech)需訂閱和語音資源。[價目](https://azure.microsoft.com/en-us/pricing/details/speech/)列免費層每月 50 萬字元，付費按百萬字元計，須按地區和合約查價。[MCA 產品條款](https://www.microsoft.com/licensing/terms/productoffering/MicrosoftAzure/MCA)只向付費層客戶授予預建神經語音的輸出使用權，含商用。免費層限本次評估，成片要核對所屬合約並在付費層重新合成。

## 交給創作者試聽

同一語言固定兩句本地口語稿。第一句平靜陳述拼塊全在卻多了洞，第二句說清斜率不同、十五格變成十六格。先以相近音量盲聽乾聲，再只改一次停頓。請母語聽者標出錯音、口音突變或刻意壓嗓的位置。若兩把都不過關，保留無旁白方案。

本輪僅查文件，未開戶、付費、儲存音色或生成樣本。舊女聲試稿的問題只用來指定檢查點。下一步交由[哪種男聲、口音和講法最像一本正經的紀錄片旁白？](https://github.com/HezLUO/ai_video/issues/22)判斷。
