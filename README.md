# 極樂世界 · 寶樹光庭 R523

## 華嚴聞法

用瀏覽器開啟[離線遊戲](index.html)，在主畫面選「華嚴聞法」。面向文殊菩薩按 **E**，在[蓮花選單](shots-r523/menu.webp)選「入席聽法」。入席後再按 **E**，能切換「普賢講席」、暫停、重聽或起身。點「選讀經文」可從指定的一句開始聽。

| [文殊菩薩 · 淨行品](index.html#view=wenshuSeat) | [普賢菩薩 · 普賢行願品](index.html#view=puxianSeat) |
|---|---|
| [![文殊菩薩在青獅上講經，兩側比丘聆聽](shots-r523/wenshu.webp)](index.html#view=wenshuSeat) | [![普賢菩薩乘白象宣說十大願王](shots-r523/puxian.webp)](index.html#view=puxianSeat) |

- **在各處互動**　看向物件或把游標移到物件上按 **E**。只有一個動作時直接執行，有多種選擇時展開選單。可用滑鼠點選，也可用方向鍵移到選項後再按 **E**。手機可輕點物件或畫面下方的互動鈕。
- **從漫遊入席**　走到文殊或普賢的講席前，或對著空處按 **E**，選「華嚴聞法」再選講席。兩位菩薩在南、北各有一席，在席間切換會留在同一側。
- **近看與聆聽**　在「觀賞視角」切換講席、全身、面容或坐騎。「聞法設定」可調整講經音量、字幕與自然動作。語音沿用試玩版以 audio.cpp 合成的[兩段中文錄音](src/r523/audio)，已收進離線檔，遊玩時不需要啟動本機語音服務。網頁版按需載入各講席的錄音。

## 歷次更新

R521 版加入應念化現的景象，並重修全境的造像、樓閣與寶幢。R411 到 R440 逐一精細化樓閣簷角、寶幢、諸天童子與垂珠。R441 到 R460 依經文加入變現：足下生蓮、散花成蓋、念佛光攝、丈六金身、佛微笑放光、寶樹與花蓋中的十方佛土。宮殿的柱子全部改為透光琉璃，「遊境」改為選一處主景後自動巡看。

R461 到 R475 重做了珠光變現、須彌山與七金山、風吹散華，新增樓閣重重。後加的蓮花一律改用七寶池的蓮花，蓮蓬寬大平整。三聖與諸菩薩都帶微笑。七寶欄楯與柱的位置重新對齊，寶樹光庭移入自己的一格，黃金道筆直通過。

R476 新增地動寶花。R477 把右下的小地圖加大成矩形，隨面向轉動，前方永遠朝上。R479 讓每一種應念化現都有自己的伎樂，加寬摩尼寶水，並為直立的手機重新安排七寶應器與隨念宮殿。R480 重做散花成蓋，散出的蓮花在空中合成一座眾華寶蓋，每次再散就大一倍。

R514 重做天樂。豎琴、箜篌、笛、笙、琵琶、鈴磬與鼓全部用新寫的合成音色，入庭後在背景現場算出，不需下載任何音檔。豎琴有自己的旋律、琶音與刮奏；長音鋪底像許多人合鳴，緩緩流動。做法見 [voices.js](src/r514/voices.js)。

R515 以 Blender 重修七寶樹全部枝幹、分叉、末梢枝梢與葉柄為連續平滑圓柱曲面，並為全境七尊立體造像烘焙光線追蹤環境遮蔽、薄紗透光與曲率浮雕，同時深化蓮瓣、雕金、寶石與即時光追的多尺度接觸影和間接溢色層次。

R516 以 Blender 重修地面聞法眾中的光頭比丘出家像頭部模型，移除原本螺髮壓平造成的頭頂破洞、額上白毫與髮際線後頸斷層，以連續平滑顱頂曲面、調和膚色與單層光追環境遮蔽無縫銜接五官、雙耳與袈裟領口。

R517 加入三維 HRTF 立體空間定位音效與講堂、池畔、露天三區動態殘響（觀池寶樓十六位天樂伎、虛空懸樂、如意珠王噴泉水脈、飛鳥與寶網風鈴皆隨轉頭與距離真實定位），並加入靜觀無操作時自動淡出、移動或點擊即喚醒的沉浸介面模式。

R518 全面強化視聽觸感與手機體驗：新增材質腳步聲、涉水與飛行風聲（依琉璃地／寶石／七寶池深與飛行速度、高度即時合成）、步態呼吸起伏、落地緩衝、飛行側傾與視野張力，以及手機可選「陀螺儀轉頭」與輕觸微震；並加入近場寶光微塵、晝夜六時恆明光韻、至膝以上涉水焦散漣漪、念動即至柔光過渡與手機精簡浮層排版。

R519 新增琉璃寶地七彩流轉（`寶地七彩`）：全境琉璃花塼基底、水邸內殿琉璃地、廊下透光琉璃與地下金幢光床依光譜色環同步漸變七種寶石色澤（紺青琉璃、水精頗梨、翡翠碧玉、金珀流光、赤珠紅蓮、紅碧璽光、紫晶摩尼），每色停留 10 秒並以 3.5 秒平滑轉換；可於「設定 → 畫質 → 寶光流轉」隨時切換回固定紺青琉璃。

R520 深化「有情應機」與「靜心觀想」五大沉浸體驗：念佛時鄰近聖眾與童子泛起圓光蓮韻唱和、駐足時微禮生蓮，迦陵頻伽隨靜立來儀和鳴並於行飛時展翅伴飛；八功德水涉水推開連續水波與左右交替漣漪，琉璃地與金道行步留七寶微蓮餘韻（附「步履微蓮」開關）；飛行支援順視仰升俯滑、低空掠水激波與高速流風光絲；輕觸珠燈或寶鈴引動鄰近迴廊「帝網重重」3D 聲光連鎖回響；並新增「敷蓮靜坐・隨息觀想」模式（目前對著空處按 **E**，選「敷蓮靜坐」），自生雙層七寶蓮臺承座，配合呼吸蓮環與隨息念佛自在安住。

R521 修正念佛日輪金蓮改為十念具足時定點化現於世界座標（不再跟隨鏡頭視線移動），修復地面靜立仰望時空中飛行菩薩身相與蓮花座分離不同步的問題；全面高質化白鵠、孔雀、鸚鵡、舍利、迦陵頻伽、共命之鳥六種飛鳥模型與各向異性羽絲光澤著色（3D 海鷗弧翼、四層覆羽、雕塑鳥喙／羽冠／脛羽爪趾與五重孔雀百眼屏）；並於地面六處聞法集會加入文殊（青獅）與普賢（白象）主講造像及遊境近觀視角。

R481 到 R510 是性能優化，物件的形狀、顏色與透光感不變：

- 走動時每格畫的三角形少了六到七成，遠處的模型自動改用較輕的一級，走近再換回細緻的。
- 線上版（`docs/`）拆成多個檔案，進場前要下載的由約 39 MB 降到約 18 MB，其餘入庭後再慢慢送來。
- 走動時送給顯示卡的指令少了約六成。
- 著色程式與花蓋、須彌山、掌中世界、珠光變現等，都在用到之前分小塊備好，第一次出現時不再停頓。
- 入庭時顯示卡要放的資料變少。若瀏覽器中途把頁面重開，下一次會自動用較輕的步調進場。

地面的琉璃之下只有七寶金幢，沒有佛菩薩的形像。

對著空處按 **E** 或點畫面下方「應念」，選「應念變現」即可使用十三項互動，包括散花成蓋與敷蓮靜坐。念佛可直接在「應念」選單選取。

後續目標見 [R408 開發計畫](PLAN.md)。本頁部分圖片仍是 R406 到 R408 的畫面。

[**進入極樂世界**](https://jmedzen.github.io/pureland/)　·　[省電入口](https://jmedzen.github.io/pureland/?lite=1)　·　[寶蓮放光](https://jmedzen.github.io/pureland/#view=lotusLight)　·　[道上望樓](https://jmedzen.github.io/pureland/#view=skyWalk)　·　[清風寶鈴](https://jmedzen.github.io/pureland/#view=skyBell)　·　[雙尊經行](https://jmedzen.github.io/pureland/#view=padmaPair)　·　[選擇西方三聖](https://jmedzen.github.io/pureland/#view=statues)

以淨土三經、世親《往生論》與曇鸞《往生論註》為依據的第一人稱漫遊。用支援 WebGL 2 的瀏覽器開啟 [index.html](index.html)。這一個檔案已包含 Three.js 0.170.0、模型、聲音程式及光照資料，可以離線使用。

[七寶金幢](https://jmedzen.github.io/pureland/#view=goldShaft)　·　[八稜幢首](https://jmedzen.github.io/pureland/#view=shaftCrown)　·　[左講堂觀音](https://jmedzen.github.io/pureland/#view=songGuanyin)　·　[右講堂彌勒](https://jmedzen.github.io/pureland/#view=maitreya)

[![九池四色蓮華放光，紫金色佛身在花上顯現](shots-r519/lotusLight.webp)](https://jmedzen.github.io/pureland/#view=lotusLight)

### R407 · 寶蓮放光，光中現佛

走近九座蓮池的岸邊，稍候片刻，會有一朵蓮華先放出自己的色光，紫金色佛身漸現，光再映向池水和鄰花。這一幕取意於[《無量壽經》卷上](https://deerpark.app/cbeta/T0360/1)。為了看清花與光的次第，也保留從池岸遠望三聖的視線，近處一次呈現一尊。

- 點選另一朵蓮花，或對準花按 **E**，就能換到那朵花。停留注視可延長顯現，花光展開後再點一次可以重看。
- 從「遊境 → 七寶蓮池」巡看到[寶蓮放光](https://jmedzen.github.io/pureland/#view=lotusLight)，或直接點連結，按「環看」後拖曳即可從側面或背面觀察。啟用「減少動態效果」時，選擇景點或點花會直接顯示完整靜景。
- 空中樓閣、懸鈴與箜篌的色彩調淡，地面沿用原來的配色。寶樹下已移去固定的一佛二菩薩造像，中央三聖與六處聞法眾維持原位。

[![兩尊觀音沿琉璃地持蓮經行](shots-r519/padmaPair.webp)](https://jmedzen.github.io/pureland/#view=padmaPair)

| 經行觀音與琉璃地 | 持蓮觀音與光明臺 |
|---|---|
| [![紅衣觀音正面](shots-r519/padmaFace.webp)](https://jmedzen.github.io/pureland/#view=padmaFace) | [![白衣觀音斜側](shots-r519/padmaBlueQuarter.webp)](https://jmedzen.github.io/pureland/#view=padmaBlueQuarter) |
| [紅衣觀音](https://jmedzen.github.io/pureland/#view=padmaFace)的瞳仁、眼瞼與映光 | [白衣觀音](https://jmedzen.github.io/pureland/#view=padmaBlueFace)的側臉與視線 |
| [![道上望樓](shots-r519/skyWalk.webp)](https://jmedzen.github.io/pureland/#view=skyWalk) | [![清風寶鈴](shots-r519/skyBell.webp)](https://jmedzen.github.io/pureland/#view=skyBell) |
| [道上望樓](https://jmedzen.github.io/pureland/#view=skyWalk)。漫遊時抬頭，等空中幾座樓閣先後顯現。 | [清風寶鈴](https://jmedzen.github.io/pureland/#view=skyBell)。開啟聲音，輕觸寶鈴或對準後按 **E**。 |
| [![金繩邊的八瓣光紋](shots-r519/skyWell.webp)](https://jmedzen.github.io/pureland/#view=skyWell) | [![七重閣內的蓮燈](shots-r519/skyInner.webp)](https://jmedzen.github.io/pureland/#view=skyInner) |
| [地光初起](https://jmedzen.github.io/pureland/#view=skyWell)。看金繩邊的光紋沿琉璃地散開。 | [光明臺樓心](https://jmedzen.github.io/pureland/#view=skyInner)。光從臺底升至蓮心，沿花瓣傳到藻井。 |
| [![光中出風，懸空箜篌應聲](shots-r519/skyMusic.webp)](https://jmedzen.github.io/pureland/#view=skyMusic) | [![寶樹隨願映現他方國土](shots-r519/treeMirror.webp)](https://jmedzen.github.io/pureland/#view=treeMirror) |
| [天樂箜篌](https://jmedzen.github.io/pureland/#view=skyMusic)。開啟聲音，聽清風拂過樂器。 | [寶樹映國](https://jmedzen.github.io/pureland/#view=treeMirror)。選擇方位，近看葉間的他方國土。 |

## 從哪裡開始

載入頁、開場與設定都會顯示版本。選「入庭漫遊」可從寶樹光庭出發，也可以從「蓮華化生」或「觀想進入」開始。指定景點的連結會直接入境並靜音，按右上「聲音」可開啟。

舊裝置可先用[省電入口](https://jmedzen.github.io/pureland/?lite=1)，從載入時就採用精簡配置。這個連結本身不會覆寫先前的畫質設定。只要瀏覽器能恢復 WebGL 繪圖環境，就能在原地繼續漫遊。

按 **M** 或點「遊境」，選一處**主景**，畫面會自動巡看它的各個角度與細節。150 個景點歸在 26 處主景之下，搜尋細節的名稱也找得到，並從那一處看起。巡看時按任一移動鍵、點畫面或點「停下」，就從原處開始漫遊。預設點一下鎖定滑鼠，移動滑鼠轉頭，按 **Esc** 顯示游標。偏好按住拖曳可到設定切換。右下小地圖隨你轉向，前方永遠朝上，標出寶池、主要道路與三聖，金蓮花指向阿彌陀佛。

| 想看什麼 | 到景點後試試 |
|---|---|
| [道上望樓](https://jmedzen.github.io/pureland/#view=skyWalk)與[地湧寶光](https://jmedzen.github.io/pureland/#view=lightRise) | 前者是地面的自然視角。後者可重播[寶光上升、蓮臺與樓閣漸成的過程](shots-r519/lightRise.webp)。飛近時樓身會保持完整。 |
| [寶樹映國](https://jmedzen.github.io/pureland/#view=treeMirror) | 面向寶樹按 **E**，選「樹中觀國」。再按 **E** 可選「下一方」、「上一方」或「收起觀國」。 |
| [寶果化蓋](https://jmedzen.github.io/pureland/#view=fruitLight)與[蓋映十方](https://jmedzen.github.io/pureland/#view=tenLands) | 有的果只現花蓋。對準花蓋或蓋中佛土可持續觀看，移開後重新計時 18 秒。對著蓮瓣或垂珠按 **E** 可留觀花蓋。對著蓋中佛土按 **E** 或輕觸佛土可換景。 |
| [天人奏樂](https://jmedzen.github.io/pureland/#view=ensemble)與[金鈿蓮紋](https://jmedzen.github.io/pureland/#view=galleryInlay) | 走到觀池寶樓一層，聽箜篌、琵琶與腰鼓。垂珠、樂者和藻井的影子隨視角移動。到[池岸珠燈](https://jmedzen.github.io/pureland/#view=shoreLamp)看七寶欄楯。 |
| [白衣觀音](https://jmedzen.github.io/pureland/#view=padmaBlue)與[紅衣觀音](https://jmedzen.github.io/pureland/#view=padma) | 從[雙尊經行](https://jmedzen.github.io/pureland/#view=padmaPair)看兩尊持蓮菩薩並行。九池共用這兩款造像，沿內外兩道分成 40 對。各有全身、正面、斜側、側面與背面五個視角。試著從[白衣側面](https://jmedzen.github.io/pureland/#view=padmaBlueSide)或[紅衣斜側](https://jmedzen.github.io/pureland/#view=padmaQuarter)旋轉觀察。移動時退出隨行。 |
| [菩薩聞法](https://jmedzen.github.io/pureland/#view=listen)與[講堂內殿](https://jmedzen.github.io/pureland/#view=sanctum) | 地面六處由觀音、[文殊](https://jmedzen.github.io/pureland/#view=wenshu)、[普賢](https://jmedzen.github.io/pureland/#view=puxian)各主講兩席。可在「遊境」搜尋「文殊」或「普賢」，近看青獅與白象。搜尋「[文殊慈顏](https://jmedzen.github.io/pureland/#view=wenshuFace)」或「[普賢慈顏](https://jmedzen.github.io/pureland/#view=puxianFace)」，點「環看」可從側面看微笑與垂眸。在文殊與普賢講席前按 **E** 可入席、合掌問訊、散花供養或選讀經文。觀音講席保留集會、四方風動、五音和華雨。 |
| [八稜幢首](https://jmedzen.github.io/pureland/#view=shaftCrown)、[七寶金幢](https://jmedzen.github.io/pureland/#view=goldShaft)與[幢身側面](https://jmedzen.github.io/pureland/#view=shaftPanel) | 在琉璃上看寶珠自行映光。點一顆珠或瞄準後按 **E** 可暫時加強它的映色。長按 **Q** 細看金縷與對側稜面，點左上地名重讀第二觀。 |
| [琉璃地](https://jmedzen.github.io/pureland/#view=beryl)與[七寶柔軟](https://jmedzen.github.io/pureland/#view=softness) | 離開幢首，輕觸空曠地面，再試行走和跳落。足下短暫下陷，折光回復。 |
| [三聖全景](https://jmedzen.github.io/pureland/#view=panorama)與[來覲供養](https://jmedzen.github.io/pureland/#view=homage) | 看池岸、兩座講堂和三聖的相對位置。進入供養後可選擇先向哪一座呈華，也可選「自動」。[天華寶蓋](https://jmedzen.github.io/pureland/#view=flowerCanopy)、[華間細觀](https://jmedzen.github.io/pureland/#view=florets)、[微風垂幡](https://jmedzen.github.io/pureland/#view=streamers)可分開看。 |
| [宋式觀世音](https://jmedzen.github.io/pureland/#view=songGuanyin)與[彌勒](https://jmedzen.github.io/pureland/#view=maitreya) | 點「環看」後拖曳。兩側各有正面、斜側、慈顏、側臉、手部與蓮座六個鏡位。按 **0** 回正，移動退出環看。 |
| [如意珠王](https://jmedzen.github.io/pureland/#view=spring)與[觀池寶樓](https://jmedzen.github.io/pureland/#view=gallery) | 從如意珠觀水脈，觸水看光走過金渠。到[樓前五階](https://jmedzen.github.io/pureland/#view=gallerySteps)，兩座樓東西相對，從兩側折梯走到[三樓](https://jmedzen.github.io/pureland/#view=balcony)回望三聖。 |
| [諸天童子](https://jmedzen.github.io/pureland/#view=child)與[妙華宮殿](https://jmedzen.github.io/pureland/#view=shrine) | 點[捧珠雙手](https://jmedzen.github.io/pureland/#view=hands)中間的摩尼珠，光沿瓔珞向外擴散。到[翠瓦垂鈴](https://jmedzen.github.io/pureland/#view=tile)輕敲上下兩層簷角。 |
| [白玉步橋](https://jmedzen.github.io/pureland/#view=bridge)與[水精華館](https://jmedzen.github.io/pureland/#view=harp) | 從步橋走近寶樹、花窗與珠燈。到華館橫向撥過 21 根箜篌弦，或登上[瓔珞水邸](https://jmedzen.github.io/pureland/#view=loggia)的樓梯看花窗投光。 |

[經論出處與美術取捨](經論對照與美術建議.md)　·　[經論中的變現](極樂世界的變現.md)　·　[早期實機錄影與截圖](https://github.com/jmedzen/pureland/tree/a96792d66b23e7956da0025645d046746acb8ed4/shots-r404)

## 操作

| 動作 | 電腦預設 | 手機與平板 |
|---|---|---|
| 行走、轉頭 | WASD 移動，滑鼠轉頭，Shift 加速 | 左下圓盤移動，右側滑動轉頭 |
| 越過欄杆 | 向前走，按空白鍵跳躍，平地跳高約 2.25 公尺 | 移動時按跳躍 |
| 起飛或落地 | F 切換，連按空白鍵維持原本模式 | 飛行或落地按鈕 |
| 飛行中 | 空白鍵上升，C 下降，Shift 加速 | 按住上升、下降 |
| 縮放、互動 | 滾輪、長按 Q 或加減鍵，0 還原，點物件或按 E | 雙指開合，輕點物件 |
| 遊境與入池深度 | M 選景，V 切換至足、至膝、至腰、至頸 | 在遊境選擇 |
| 巡看主景 | 點「遊境」裡的主景。移動鍵、Esc 或點畫面停下 | 點主景。輕觸畫面或「停下」 |
| 閱讀、念佛、普觀 | 對空處按 E 選「此處經文」或「念佛」。十念後可選「普觀」，按 E 出定 | 點左上地名讀經，或用下方互動鈕開啟選單 |
| 操作與設定 | Esc 釋放游標，再按 Esc 開設定，P 切換鎖定 | 右上設定 |
| 介面 | H 隱藏或顯示 | 在設定隱藏，再輕點兩下恢復 |
| 光影 | G 切換間接光，L 切換桌面即時光追 | 在設定中調整間接光、畫質和曝光 |

「設定 → 操作 → 自訂按鍵」可更改十個動作。選用已被占用的鍵時，兩個動作互換。Esc 可取消這次設定。瀏覽器允許本機儲存時會記住選擇，點「還原預設」可復原。

### 主景與巡看

[sights.js](src/r404/sights.js) 列出每處主景與它的景點，依巡看順序排列。新增景點時，把 key 放進其中一份清單，或在景點物件加上 `sight:'主景的 key'`。兩者都沒有的景點會自成一項，排在「其他」，不會遺失。需要多看幾秒的景點寫在 `rest404`。

兩個角度之間，[tour.js](src/r404/tour.js) 只沿 [tourpaths.js](src/r404/tourpaths.js) 裡核對過的路線飛行，其餘以淡入銜接，所以鏡頭不會穿過樓閣、造像或樹。景點或建築移動後，用 [tour-paths.cjs](src/r404/tour-paths.cjs) 重算路線。每個景點原有的 `#view=` 直接連結不變。

### 三聖造像

在開場或漫遊時點「西方三聖」，也可以直接開啟[造像選擇器](https://jmedzen.github.io/pureland/#view=statues)。預設為彩塑三聖：坐姿阿彌陀佛，面對佛時大勢至立於左、觀世音立於右，模型與貼圖在 [src/r408/triad](src/r408/triad)，由 [painted.js](src/r408/painted.js) 載入，重新打包用 [pack.py](src/r408/triad/pack.py)。三尊在原座上左右轉身，隨時面向玩家（[facing.js](src/r408/facing.js)）。圓光中的化佛由同一尊阿彌陀佛減面而成（[emanation.js](src/r408/emanation.js)）。金身與白玉兩組共用三尊的原始雕塑，分別呈現金色身光和碧琉璃蓮瓣輪光。切換範圍包含三尊身像、背飾、身光與圓光。大紅蓮臺、七彩大蓮花、花蓋、垂幡和兩座講堂的造像保持原樣。

新增造像時，建議提供包含材質與貼圖的 GLB 2.0，並把身像、背光和可移除的臺座分件命名。可編輯原檔也可用 Blender。模型需先校準尺度、坐姿和蓮座接點，再透過 [statues.js](src/r404/statues.js) 註冊一組三尊。選單目前只選擇已製作完成的組別。


## 經論與造形取捨

| 位置 | 依據與設計 |
|---|---|
| [地湧寶光](https://jmedzen.github.io/pureland/#view=lightRise) | [《觀經》第二、六觀](https://deerpark.app/cbeta/T0365)寫地上寶光成光明臺、百寶樓閣、花幢與天樂。遊戲以四處光源會合、樓層依次顯現來表現。兩側各懸一具蓮紋金鈴，是本作對天樂的取形。 |
| [寶樹映國](https://jmedzen.github.io/pureland/#view=treeMirror) | [《無量壽經》卷上第四十願](https://deerpark.app/cbeta/T0360/1)寫菩薩隨願於寶樹中照見十方佛土。樹映隨玩家選擇出現，果光化蓋另有時間與因緣。 |
| [妙華宮殿](https://jmedzen.github.io/pureland/#view=shrine) | [《佛說觀無量壽佛經》第四觀](https://deerpark.app/cbeta/T0365)記述寶樹的真珠網、妙華宮殿、諸天童子與摩尼瓔珞。童子雙髻、捧珠坐姿、盤金蓮紋、垂鈴與雙簷樣式是美術設計。桌面放置 1,182 座華宮與 2,364 位童子，精簡場景保留 23 座與 23 位。 |
| [七重行樹](https://jmedzen.github.io/pureland/#view=avenue) | [《佛說無量壽經》卷上](https://deerpark.app/cbeta/T0360/1)描述莖枝相準、葉葉相向、花果相應。行樹用七組寶色輪替。主樹由瑪瑙本、硨磲莖接入紫金枝、白銀條、琉璃葉、水精華和珊瑚實。樹幹與一百零八處枝杈共享連續曲面。地面沒有草叢或常駐碎花。 |
| [蓋映十方](https://jmedzen.github.io/pureland/#view=tenLands) | [《觀經》第四觀](https://deerpark.app/cbeta/T0365)說明果光化蓋、蓋中映現佛事。[善導《觀經疏》卷三](https://deerpark.app/cbeta/T1753/3)同時提到佛國景物和其中的眾生。十種建築、寶色與依次顯現的節奏屬遊戲詮釋。 |
| [講堂聞法](https://jmedzen.github.io/pureland/#view=sanctum) | [《無量壽經》卷下](https://deerpark.app/cbeta/T0360/2)述七寶講堂集會、四方風起、寶樹五音與散華供養。遊戲用空間音效、樹光、風和飄花表現，經文可選讀。 |
| [琉璃地](https://jmedzen.github.io/pureland/#view=beryl) | [《觀經》第二觀](https://deerpark.app/cbeta/T0365)說金繩間錯、七寶分界，未述形狀。元照《觀經義疏》釋為「如世花塼」。R409 以約 12 公尺的方格排列重瓣八瓣蓮，見 [tiles.js](src/r409/tiles.js)。花形、七寶次序與絞索形金繩是本作設計。 |
| [七寶金幢](https://jmedzen.github.io/pureland/#view=goldShaft) | [《觀經》第二觀](https://deerpark.app/cbeta/T0365)與[善導《觀經疏》卷三](https://deerpark.app/cbeta/T1753/3)描述地內外映徹、八面八稜、眾寶散彩。幢高 80 公尺，琉璃透射量為原設定的 70%。鏤金花葉、幢身分段和輕點後的加強映光是本作設計。 |
| [池中蓮華](https://jmedzen.github.io/pureland/#view=plan) | [《佛說阿彌陀經》](https://deerpark.app/cbeta/T0366)與[《稱讚淨土佛攝受經》](https://deerpark.app/cbeta/T0367)記述四色蓮華及四邊階道。每座大池保留青、黃、赤、白各 38 朵的配置與池心金蓮，沿用原始的六輪 93 瓣和十九顆蓮子。 |
| [黃金為渠](https://jmedzen.github.io/pureland/#view=channels) | [《觀無量壽佛經》第五觀](https://deerpark.app/cbeta/T0365)記述八池水、如意珠王、十四支水與黃金渠。遊戲沿用九品對應九座大池的導覽安排，每池十四道金渠。 |
| [四寶欄楯](https://jmedzen.github.io/pureland/#view=rails) | [玄奘譯《稱讚淨土佛攝受經》](https://deerpark.app/cbeta/T0367)的七重欄楯用金、銀、吠琉璃、頗胝迦交飾。[《往生論》](https://deerpark.app/cbeta/T1524)與[《往生論註》](https://deerpark.app/cbeta/T1819/1)也記有寶欄圍繞。中央大道、池岸、開口與跨欄位置依遊戲動線安排。 |
| [明月圓殿](https://jmedzen.github.io/pureland/#view=rotunda)、[瓔珞水邸](https://jmedzen.github.io/pureland/#view=upper)、[水精華館](https://jmedzen.github.io/pureland/#view=petal) | [《佛說無量壽經》卷上](https://deerpark.app/cbeta/T0360/1)描述宮殿樓閣隨意化成。羅馬式圓殿、歐式拱廊與曲面花瓣穹頂為本作詮釋，與原有重簷寶閣並存。 |
| [三聖華座](https://jmedzen.github.io/pureland/#view=thrones)與[雙道](https://jmedzen.github.io/pureland/#view=precinct) | [《觀經》第七、八觀](https://deerpark.app/cbeta/T0365)描述華座及左右蓮座。三聖等比放大兩倍並後移，兩側紅摩尼花臺各為中央臺座的 65.45%。橫向主道位於三聖前方，只有兩條支道在講堂附近向後延伸。 |
| [天華寶蓋](https://jmedzen.github.io/pureland/#view=flowerCanopy)與[寶幔垂珠](https://jmedzen.github.io/pureland/#view=flowerBanners) | [《大寶積經》卷十八](https://deerpark.app/cbeta/T0310/18)有散花成蓋的供養情景，[《觀經》第七觀](https://deerpark.app/cbeta/T0365)另述四柱、寶縵與寶珠。遊戲以 69 朵大花、336 朵中花和 2,016 朵小花連成淺色花蓋。這一版省去四根立柱。六面垂幡用淡彩透光的雙尾、金縷、珠網和寶石，珠串隨幡一起擺動。 |
| [左講堂](https://jmedzen.github.io/pureland/#view=songFace)與[右講堂](https://jmedzen.github.io/pureland/#view=maitreyaFace) | R407 的宋式觀世音與彌勒坐像依提供的四面圖塑造，蓮座、圓光與背屏另行建模。左殿寶手、瓔珞參考[《觀經》第十觀](https://deerpark.app/cbeta/T0365)。R408 左殿改用閉目垂視的宋式觀音坐像，右殿改用[微笑彌勒坐像](shots-r519/maitreyaFace.webp)，兩殿的蓮座、圓光與背屏不變。 |
| [觀池寶樓](https://jmedzen.github.io/pureland/#view=gallery) | [《阿彌陀經》](https://deerpark.app/cbeta/T0366)提到池旁階道和樓閣。[《阿彌陀經疏鈔》卷二](https://deerpark.app/cbeta/X0424/2)解釋重屋為樓。本作在蓮池後方的中道兩側各立一座，左右對稱，門戶東西相對，讓出直望三聖的中軸。兩座三層皆可進入，各有八位樂師。樓高、位置及樂師的安排是設計選擇。 |

## 光影與效能

漫遊世界沒有可見的太陽。入境前「觀想進入」的日想保留在引導段落。

參考 [OpenAI Afterlight](https://developers.openai.com/showcase/afterlight) 對環境反射、間接照明、透明材質和即時互動的處理。場景使用自己的模型與光照資料。按 G 在固定曝光下比較間接光，調整曝光時可保留七寶顏色。

- 建模階段用 Metal 硬體射線追蹤，計算光庭、三種居舍、樹木、寶欄、宮殿與童子的反射和遮蔽。童子和宮殿取前三級幾何分別計算每頂點的光照，近景每點取 1,280 條路徑。手中珠、額前與簷角各有一張當地的高動態範圍反射圖。
- 遊戲以 WebGL 2 顯示。桌面版從畫面深度即時追蹤接觸陰影、反光與間接光，移動時降低取樣，靜止後逐幀累積。水與琉璃地有獨立倒影鏡頭，琉璃寶葉與捧珠沿切面計算折射、吸收和內反射。畫面外的照明由預先計算的光場和反射圖補足。精簡版保留預先計算的光照與水面倒影。
- 畫質可選自動、精細、均衡、流暢、省電。可獨立啟閉即時光追，在自動、僅靜止時、全程之間切換，並單獨調整接觸陰影、反彈光、反射和倒影。近景模型按視距分為四級，主鏡頭、倒影、金幢和陰影各自判斷可見物件。
- 自動畫質會依連續幀時間調整。暫時變慢時先減輕遠景負荷，持續吃緊才再降解析度。手動設定維持鎖定。可用[漫遊效能測試](src/r406/benchmark.cjs)比較固定路線的畫面耗時。
- 金幢的四級模型各有 93,472、23,328、3,024、496 個三角面。近景單幢包含 569 顆切面寶珠，幢首 57 顆，幢身 512 顆。鏡頭移動時按視錐選出可見實例，交接區共用互補的像素取樣。小螢幕在金幢觀景點會暫時提高地底畫面的解析度，離開後恢復原設定。點選寶珠時先排除視線之外的鑲座，再用近景模型的實際切面判定，避免選到相鄰的小珠。
- 乘蓮菩薩按視距調整精細度。R408 兩座講堂的坐像在各視距各用一份 GLB：左殿[宋式觀音](src/r408/songguanyin.js) 46,190 個三角面，右殿微笑彌勒 52,196 個。蓮座和背屏仍按視距切換精細度。彌勒原檔的 PNG 貼圖由 [maitreya-web.py](src/r408/maitreya-web.py) 另存為 WebP 後嵌入，原檔保留。
- 兩尊經行觀音各有四級模型，約 60,000、26,000、10,000、3,600 個三角面，前兩級共用頂點與貼圖，後兩級把顏色存在頂點。隨行取用遊戲中的同一尊人物。[walking.js](src/r408/walking.js) 沒有骨架：雙足是獨立部件，踏地時固定在原點，各層裙襬共用同一個連續位移場，因此層次不會互相穿出，披帛與髮帶另隨微風飄動。頭光和身光直徑增加 30%，發光強度增加 50%，場景曝光不變。
- [地光與天樂](src/r405/skyrise.js)共用每一臺的時鐘。桌面版六座光明臺、24 處地光，行動版四座、16 處。鏡頭近地時最多計算四處光紋，遠處由上行光帶與花星接續。減少動態時保留完整靜態光路。
- [觀池寶樓](src/r405/gallery.js)在近處桌面畫質使用按樓層裁切的平面倒影，左右兩樓共用一份，只畫參訪者所在的那座。轉向看不到地面的位置會跳過倒影繪製，省電和觸控模式保留材質本身的照明與反光。
- [蓋映十方](src/r404/lands.js)共用一張含透明度的 WebP。佛身和十景殿宇以 Blender Cycles 預算光影。天空、佛殿和岸邊蓮花分層取樣，水紋、倒影、寶光和視差在蓋內隨視角即時計算。每幀最多呈現兩座化蓋，精簡或減少動態模式只呈現一座。減少動態時可以手動換景。

## 工程與驗證

GitHub Pages 使用 `main` 分支的 `/docs`。發布目錄放遊戲 `index.html`、`.nojekyll` 與場景資料 `data/`。資料檔名帶有內容指紋，更新時只重抓變過的部分。離線遊玩可直接另存根目錄的 HTML，那一份是完整的單一檔。編輯模組後，以下嵌入指令會同步更新這兩份遊戲，提交時須包含整個 `docs/data/`。現行遊戲、建置與檢查都不需下載早期的 Blender 存檔和畫面錄影。

目前版號由 [release.txt](src/release.txt) 指定。`index.html` 保留基礎引擎與既有場景。[華嚴聞法](src/r523)、[微笑彌勒](src/r408)、[寶蓮放光](src/r407)與 `src/r402` 至 `src/r406` 的模型、著色器和導覽共同嵌入遊戲。前七項指令只需 Python 3 和近期 Node.js。

```sh
python3 src/r404/embed.py
node src/r402/check.cjs
node src/r403/check.cjs
node src/r404/check.cjs
node src/r405/skycheck.cjs
node src/r407/check.cjs
node src/r514/check.cjs
# Chrome 和 playwright-core 可用時
node src/r404/test-jewels.cjs
node src/r404/test-journey.cjs
node src/r404/test-keys.cjs
node src/r404/test-display.cjs
node src/r404/test-portraits.cjs
node src/r404/test-flowerfall.cjs
node src/r404/test-web.cjs
node src/r404/test-lands.cjs
node src/r404/test-statues.cjs
node src/r405/test-world.cjs
node src/r405/test-ambient.cjs
node src/r406/test-release.cjs
node src/r406/test-context.cjs
node src/r407/test-lotus.cjs
node src/r523/tests/play.cjs
WEB=1 node src/r523/tests/play.cjs
WEB=1 node src/r523/tests/world.cjs
TOUCH=1 node src/r523/tests/world.cjs
node src/r523/tests/interaction.cjs
TOUCH=1 WEB=1 node src/r523/tests/interaction.cjs
node src/r523/tests/objects.cjs
node src/r523/tests/wishes.cjs
node src/r523/tests/navigation.cjs
node src/r523/tests/entry.cjs
node src/r523/tests/recovery.cjs
```

執行 `play.cjs` 時可將 `PROOF` 設為現有的輸出目錄，保存兩位菩薩各視角的實景與播放紀錄。

如需重拍上方實景，在 Chrome 與 playwright-core 可用時執行 `node src/r404/capture.cjs shots-r519 lotusLight,padmaPair,padmaFace,padmaBlueQuarter,skyWalk,skyBell,skyWell,skyInner,skyMusic,treeMirror,lightRise,maitreyaFace --webp`。省略 `--webp` 則會輸出 PNG 與目錄縮圖。

若修改蓋中殿宇或池岸，可依[十景的重建說明](src/r404/bake/lands/README.md)重算圖集。

光照資料已嵌入網頁。若修改幾何或材質分類，可在支援 Metal 硬體光追且已安裝 Apple Command Line Tools 的 Mac 執行下列指令。

```sh
# 光庭、居舍、樹木
sh src/r404/bake/build.sh 8
# 童子、妙華宮殿、欄楯
sh src/r404/bake/votive.sh 10
# 飛行菩薩
sh src/r404/bake/pilgrim.sh 12
```

R408 換下的左殿觀音與兩尊經行觀音，雕塑程式和光照資料仍留在 `src/r404`，不再嵌入網頁。新造像以下列指令重新打包，再執行 `embed.py`。

```sh
# 需要 numpy、scipy、Pillow；經行觀音另需 Node 套件 meshoptimizer
python3 src/r408/triad/pack.py --one 宋觀音.glb src/r408/song-guanyin.glb
python3 src/r408/walk/pack.py 白衣觀音.glb 紅衣觀音.glb
```

## 歷史版本

[R407](https://github.com/jmedzen/pureland/tree/a96792d66b23e7956da0025645d046746acb8ed4)　·　[R406](https://github.com/jmedzen/pureland/tree/ae9cfcb6c2d52eb2b62c9f3c0f0673b61376c499)　·　[R405](https://github.com/jmedzen/pureland/tree/13502654ea8cd2cbda6e645c89156e1a9ac36026)　·　[R404](https://github.com/jmedzen/pureland/tree/8b4f628cd6217d360d4f51f13839e99f4a141419)

R405 以前的[離線 Blender 工程與造像原稿](https://github.com/jmedzen/pureland/tree/a96792d66b23e7956da0025645d046746acb8ed4/blender)、[舊版遊戲快照](https://github.com/jmedzen/pureland/tree/a96792d66b23e7956da0025645d046746acb8ed4/src)和[美術參考](https://github.com/jmedzen/pureland/tree/a96792d66b23e7956da0025645d046746acb8ed4/ref-lotus)可從 Git 歷史取回。還原舊版的大型媒體檔時需使用 Git LFS。原始構想見 [PLAN.md](PLAN.md)。
