# 天樂的樂器從哪裡來

R513 起，遊戲裡的撥弦、敲擊、吹奏樂器都是真人演奏的錄音，一共 117 個音，取自下列兩套公開樂器庫。
兩套都以 **CC0 1.0（公眾領域貢獻宣告）** 釋出，可以自由使用、修改、散布，包括放在公開網站與公開程式庫。

| 樂器庫 | 作者 | 授權 | 版本 |
|---|---|---|---|
| [Versilian Community Sample Library (VCSL)](https://github.com/sgossner/VCSL) | Versilian Studios LLC／Sam Gossner 與貢獻者 | CC0 1.0 | 7f9e4b5 |
| [VS Chamber Orchestra: Community Edition (VSCO 2 CE)](https://github.com/sgossner/VSCO-2-CE) | Versilian Studios LLC／Sam Gossner；Simon Dalzell（Ivy Audio） | CC0 1.0 | 52ceb82 |

| 遊戲裡 | 實際錄音 | 來源 |
|---|---|---|
| 豎琴 | 音樂會豎琴，輕重兩層 | VCSL `Concert Harp` |
| 箜篌 | 民族豎琴（箜篌的近親），輕重兩層 | VCSL `Folk Harp` |
| 琵琶 | 越南彈箏 đàn tranh，單撥與輪指 | VCSL `Dan Tranh` |
| 簫、笛 | 長笛，帶抖音 | VSCO 2 CE `Flute/susvib` |
| 笙 | 口琴輕吹（與笙同為自由簧），濾柔後疊五度 | VCSL `Harmonica-Hohner-Special20-C/Soft` |
| 磬、寶鈴 | 手持音管；尼泊爾小鈴 | VCSL `Hand Chimes`、VSCO 2 CE `NepaleseBells` |
| 虛空長音 | 用弓拉的鐵琴 | VCSL `Vibraphone/Bowed` |
| 腰鼓 | 框鼓，用手擊 | VCSL `Frame Drum` |
| 微風寶網 | 風鈴排 | VCSL `Mark Trees` |

琵琶、笙、箜篌本身沒有找到授權合適的單音錄音，所以用同一家族的樂器代替。

長音鋪底不是錄音，是 `orchestra.js` 在瀏覽器裡現場合成的：每個泛音是一小團頻率，不是一條線，聽起來像許多人合鳴。
做法參考 Paul Nasca 公開的 PADsynth 演算法，程式是自己寫的。旋律與配器也是為這個世界寫的。

## 重新製作

`prep.py` 從兩套樂器庫的原始錄音切出每個音：去掉起頭空白、量出實際音高、把響度調到一致、做出循環、壓成 MP3，
再包成 `music-0.bin`（先到）、`music-1.bin`（隨後）、`music-2.bin`（電腦才下載）。

```sh
python3 -I src/r513/prep.py <放 vcsl 與 vsco-2-ce 的資料夾> <輸出資料夾>
python3 src/r404/embed.py
node src/r513/check.cjs
```
