# 極樂世界原始碼導覽

按遊戲功能找程式、模型與素材。目錄以用途命名，版號記在 [release.txt](release.txt)，歷史版本可以從 Git 查閱。

| 目錄 | 用途 |
|---|---|
| [world](world/) | 場景配置、建築、寶樹、金幢、寶池、天空與十方世界 |
| [figures](figures/) | 西方三聖、講堂造像、聞法眾、經行與飛行人物的模型、貼圖和製作工具 |
| [hearing](hearing/) | 文殊與普賢的講席、動作、字幕與錄音 |
| [player](player/) | 移動、操作、E 鍵互動、景點與巡看路線 |
| [interface](interface/) | 開場畫面、遊境、設定、地圖與樣式 |
| [wishes](wishes/) | 應念、供養、放光與各種變現效果 |
| [audio](audio/) | 環境音、天樂與樂器音色 |
| [rendering](rendering/) | 光影、材質、繪圖效能、遠景與離線算圖 |
| [build](build/) | 離線版與網頁版的打包、模型壓縮與遊戲截圖 |

[測試](../tests/)和[實景截圖](../screenshots/)各自放在專案根目錄。要調整講經內容，可從 [hearing](hearing/) 開始。若要改講經者的造像，請看 [figures/teachers](figures/teachers/)。

## 造像與講堂

| 要調整的內容 | 程式與素材 |
|---|---|
| 彩塑西方三聖 | [阿彌陀佛、觀世音、大勢至的 GLB](figures/triad) · [造像、比例與材質](figures/triad/painted.js) · [朝向玩家](figures/triad/facing.js) |
| 三聖背光及華座 | [座位、身光與光點](figures/triad/statues.js) · [圓光化佛](figures/triad/emanation.js) · [臺座](figures/triad/pedestals.js) · [花蓋](world/canopy/floralroof.js) · [真珠網與寶鈴](world/canopy/canopybells.js) |
| 左右講堂 | [講堂與位置](world/architecture/lecture.js) · [左殿宋式觀音](figures/guanyin/songguanyin.js) · [右殿微笑彌勒](figures/maitreya/maitreyasmile.js) |
| 地面講經與聽眾 | [座位配置](figures/sangha/assembly.js) · [主講與聽眾模型](figures/sangha/sangha.js) · [文殊、普賢 GLB](figures/teachers) |
| 華嚴聞法 | [講經場地](hearing/court.js) · [字幕、播放與鏡頭](hearing/hearing.js) · [講經動作](hearing/motion.js) · [語音](hearing/voice.js) · [錄音檔](hearing/audio) |
| 經行與飛行 | [經行模型](figures/walkers/walking.js) · [路線](figures/walkers/walkers.js) · [乘蓮飛行](figures/pilgrims/skyflight.js) · [來覲供養](figures/pilgrims/procession.js) |

## 環境、操作與音效

| 要調整的內容 | 程式與素材 |
|---|---|
| 琉璃地、金幢與寶石 | [地面透光](world/ground/stone.js) · [柱體、寶石與遠近細節](world/ground/goldshaft.js) · [寶飾測試](../tests/browser/test-jewels.cjs) |
| 地面與建築材質 | [金繩七寶花塼](world/ground/tiles.js) · [黃金](rendering/materials/aurum.js) · [琉璃柱](rendering/materials/liuli.js) · [日光與陰影](rendering/lighting.js) |
| 寶池、蓮華與水光 | [水流](world/water/waterflow.js) · [蓮華](world/water/lilies.js) · [蓮池現佛](world/water/lotus.js) · [身光](world/water/radiance.js) |
| 寶樹、宮殿與天空 | [寶樹模型](world/trees/quad) · [地面樓閣](world/architecture/residences.js) · [空中樓閣](world/sky/skycourt.js) · [十方世界](world/realms/landstage.js) |
| 移動、互動與視角 | [漫遊及快速入口](player/roam.js) · [按鍵](player/bindings.js) · [觸控](player/touch.js) · [E 互動選單](player/actions.js) · [應念變現](wishes/wish.js) |
| 遊境與巡看 | [景點資料](player/navigation/sights.js) · [近觀視角](player/navigation/views.js) · [選單](interface/journey.js) · [移動至景點](player/navigation/visit.js) · [巡看](player/navigation/tour.js) |
| 開場、設定與介面 | [版面](interface/intro.html) · [樣式](interface/style.css) · [畫質與操作](interface/display.js) · [講經介面](hearing/panel.html) |
| 沉浸感與聲音 | [步履與飛行](player/immersion.js) · [足下生蓮](wishes/footlotus.js) · [飛鳥](world/wildlife/birds.js) · [環境音](audio/sound.js) |
| 天樂與應念配樂 | [天樂演奏](audio/orchestra.js) · [樂器音色](audio/voices.js) · [應念配樂](wishes/music.js) |

## 應念與變現

要改 **E** 鍵互動選單，從 [actions.js](player/actions.js) 進入。要改應念的觸發、切換與消退，從 [wish.js](wishes/wish.js) 進入。各項效果使用的程式如下。

| 功能 | 程式 |
|---|---|
| 佛光與造像 | [光明攝取](wishes/grace.js) · [丈六金身](wishes/greatbody.js) · [微笑放光](wishes/smile.js) |
| 世界與樓閣 | [欲見須彌](wishes/sumeru.js) · [掌中世界](wishes/palm.js) · [隨念宮殿](wishes/abode.js) · [樓閣重重](wishes/pavilions.js) |
| 摩尼珠與供具 | [七寶應器](wishes/feast.js) · [摩尼水](wishes/manistream.js) · [珠光變現](wishes/jewelforms.js) |
| 珠光的三種形相 | [金剛臺](wishes/adamant.js) · [真珠網](wishes/pearlnet.js) · [雜花雲](wishes/flowersea.js) |
| 花雨與行步 | [散花成蓋](wishes/scatter.js) · [風吹散華](wishes/windflowers.js) · [菩薩足下](wishes/wheelstep.js) · [地動寶花](wishes/tremor.js) |
| 共用元件與測試 | [應念共用工具](wishes/kit.js) · [蓮座花瓣與蓮蓬](wishes/poollotus.js) · [互動測試](../tests/hearing/wishes.cjs) |

## 渲染、打包與檢查

| 要調整的內容 | 程式與工具 |
|---|---|
| 效能與顯示 | [畫質預算](rendering/quality.js) · [可見範圍](rendering/visibility.js) · [遠景](rendering/distance.js) · [遠景索引重建](rendering/bake-distance.cjs) · [貼圖解析度](rendering/texels.js) · [著色器預熱](rendering/warm.js) |
| 繪圖與記憶體 | [法線與邊界計算](rendering/swift.js) · [頂點資料](rendering/buffers.js) · [遠處網格簡化](rendering/lean.js) · [緩衝區綁定](rendering/bind.js) · [後製緩衝區](rendering/relay.js) |
| 模型處理 | [三聖模型打包](figures/triad/pack.py) · [微笑](figures/smile.py) · [GLB 壓縮](build/glbpack.py) · [解壓](figures/unpack.js) · [讀取模型](figures/packed.js) |
| 發行 | [離線打包](build/embed.py) · [網頁分檔](build/parted.py) · [分檔載入](rendering/parts.js) · [載入與重試測試](../tests/build/check-parts.cjs) |
| 驗證 | [全場景](../tests/scene/check.cjs) · [三聖幾何](../tests/scene/check-statues.cjs) · [三聖入口與舊書籤](../tests/browser/test-statues.cjs) · [遊戲操作](../tests/browser/test-web.cjs) · [網頁繪圖復原](../tests/browser/test-context.cjs) · [講經測試](../tests/hearing) |

### 改動後如何驗證

根目錄的 [index.html](../index.html) 同時保存基礎引擎和離線遊戲。打包器會依 `// BEGIN` 和 `// END` 標記上的路徑讀取並嵌入模組，再產生 [docs](../docs/) 網頁版。日常改動請編輯原始檔。新增或搬動模組時，以原始碼相對於專案根目錄的完整路徑標記起訖，並保留相依模組的載入順序。

例如，三聖造像的載入程式由以下兩個標記定位。

```js
// BEGIN src/figures/triad/painted.js
// END src/figures/triad/painted.js
```

在專案根目錄執行以下指令。

```sh
python3 -B src/build/embed.py
node tests/build/check-layout.cjs
node tests/build/check-parts.cjs
node tests/scene/check.cjs
```

- [打包檢查](../tests/build/)比對兩個版本的模組內容、順序與資料載入。
- [場景模擬](../tests/scene/)檢查造像、建築、行走路徑、可見範圍與聲音。
- [瀏覽器測試](../tests/browser/)驗證桌機和觸控介面、畫質設定與 WebGL。需要 Chrome 與 `playwright-core`。
- [聞法測試](../tests/hearing/)驗證講經播放、講席切換、互動與恢復流程。

若改動了遠景模型的頂點或面數，先打包一次讓模擬器讀入新幾何，再用 `meshoptimizer@1.3.0` 執行 `node src/rendering/bake-distance.cjs`。重新打包後，執行 `node tests/browser/test-release.cjs` 檢查桌機和手機的遠景索引。

更多瀏覽器測試與素材重建方式見[專案說明](../README.md)。
