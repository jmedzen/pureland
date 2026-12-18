# 極樂世界 r404 · Blender 場景與造像

[兩尊持蓮經行觀音](walkers/README.md)另有可編輯原檔和四向圖。樹上花果所展現的[十方佛國](../../src/r404/bake/lands/README.md)由獨立場景重建。

下列五個模型都可用 Blender 5.3.1 獨立開啟。材質、繡紋、虹膜與燈光已隨檔保存。開檔時以頂點色顯示，方便旋轉和編輯。按 F12 用 Cycles 渲染目前鏡位，或在 3D 視窗按 Z 選「渲染」檢視折射與光影。要換鏡頭，先在右上角的大綱視圖選取相機，再將游標移回 3D 視窗，按 Ctrl 加數字鍵盤的 0。相機的自訂屬性 `view` 是下方渲染指令使用的鏡頭名稱。

| 模型 | 開檔鏡位與編輯方式 |
| --- | --- |
| [全景世界](Pureland-r404.blend) | 從寶樹光庭入景，保留遊戲座標。編輯第 20 集合的原型可以同步調整所有共用實例。 |
| [左講堂宋式觀世音](Pureland-r404-guanyin.blend) | 斜觀寶冠、披帛與青瓷蓮座。12 個造像部件、座足、蓮瓣與玉屏分開編輯。 |
| [右講堂彌勒菩薩](Pureland-r404-maitreya.blend) | 斜觀白衣與仰覆寶蓮。10 個造像部件、蓮座、琉璃金輪及背屏分開編輯。 |
| [飛行菩薩](Pureland-r404-pilgrim.blend) | 供華全身像。16 個部件涵蓋容貌、衣飾、天妙華、圓光與寶蓮。 |
| [妙華宮殿與諸天童子](Pureland-r404-child.blend) | 珠網內的雙簷華宮。正背兩位童子共用 16 個部件，另有 5 個建築部件。 |

[另見 walkers/README.md](walkers/README.md)，兩位經行觀音的獨立全身模型與四向立像校對。

## 近觀造像

四份近觀檔都把主像移到原點，面朝 −Y，Z 軸向上。原有的比例、曲面法線、切面、經緯紋理座標和頂點色仍可編輯。每份近觀檔各有專用的 `portrait`、`front` 和 `profile` 鏡頭。相同名稱會使用相同的輸出檔名，請將不同模型的圖片存到不同資料夾。

**宋式觀世音**依照正面、斜側、左側與背面四個角度設置鏡頭。`hands` 近觀抬起的手掌與腕釧，`face` 看眉眼與寶冠，`rear` 觀察髻後繫帶與垂裳，`screen` 看玉屏背面的身光與項光，`corolla` 看座下摩尼華。第 04 集合的十八組蓮瓣共用網格，編輯一組即可同步調整整圈。

**彌勒菩薩**的 01 至 05 分別是頭頰、眉眼唇與白毫、耳珠、髮髻、寶冠與繫帶，06 至 08 為身軀雙臂、佩飾和白衣，12 為合掌，14 為雙足。十六瓣組共用一份網格。要轉看整尊，可暫時隱藏第 05 集合的圓光。鏡頭 `rear` 將近裁切面放在背屏與衣褶之間，便於直接觀察髻後繫帶和垂衣。`screen` 能看完整背屏，`face`、`hands`、`corolla` 分別取慈顏、掌指及仰覆蓮瓣。

`songSide` 和 `maitreyaSide` 保留遊戲的側觀位置，可比較鼻尖、唇峰與下頷的輪廓。宋式觀世音有 398,691 個頂點、734,776 個三角面，彌勒菩薩有 344,943 個頂點、635,340 個三角面。兩尊講堂造像的各部件都保留遊戲的「間接光」、「窗光可見度」和「環境可見度」頂點屬性，方便對照講堂內的光照。Cycles 渲染時會另依所在場景的燈光計算明暗。

**飛行菩薩**保留十方來覲起點的捧華姿態。頭頸與上身依彌陀眉間的位置轉動，視線投在曲面的角膜上。主物件的「彌陀眉間」屬性記錄目光所向。可用 `tiara`、`offering`、`posture`、`stole` 和 `underside` 觀察寶冠、妙華、坐姿、披帛及蓮底。主像有 576,825 個頂點、1,007,478 個三角面。

**妙華宮殿與童子**可用 `shrine`、`childFront`、`face`、`mani`、`hands` 和 `tile` 觀看。單尊童子有 325,061 個頂點、563,096 個三角面，宮殿有 408,612 個頂點、603,308 個三角面。切換第 04、05 集合的眼睛與相機圖示，可分別控制宮殿和背面童子在視窗及渲染中的顯示。

## 全景鏡頭

第 22 集合的 94 台相機沿用遊戲導覽點的名稱，`view` 對應網頁的 `#view=`。另有一台 Blender 專用的珠幡正觀相機。下表依相機編號排列。第 01 至 17 號為保留的造景鏡頭，第 08 號改為空中光明臺。

| 相機編號 | 內容 |
| --- | --- |
| 18–28 | 寶樹光庭、步橋、枝葉、寶果與琉璃地 `beryl` |
| 29–31 | 八稜幢首 `shaftCrown`、七寶金幢 `goldShaft` 與金幢側面 `shaftPanel` |
| 32–33 | 屋脊與重簷 |
| 34–43 | 明月圓殿、瓔珞水邸、水精華館與室內 |
| 44–49 | 觀池寶樓 `gallery`、樓前五階、天人奏樂、折梯、懸燈與三樓望池 `balcony` |
| 50–55 | 來覲、懸空花蓋 `standards`、珠幡 `flowerBanners`、垂帶 `streamers`、細花 `florets` 與珠網 `flowerWeave` |
| 56–60 | 三聖全景 `panorama`、池畔瞻禮 `approach` 與三聖華臺 |
| 61–62 | 講堂金道 `goldWalk`、俯觀雙道 `precinct` |
| 63–66 | 菩薩聞法 `listen`、東西講堂與內殿 |
| 67–72 | 宋式觀世音 `songGuanyin`、披帛與瓔珞、慈顏、髮髻、接引手和蓮座 |
| 73–78 | 彌勒菩薩 `maitreya`、合掌、慈顏、垂眸、寶手與仰覆寶蓮 |
| 79–81 | 天雨寶華、天華寶蓋與頂上摩尼 |
| 82–88 | 妙華宮殿、童子、寶冠、捧珠與瓦鈴 |
| 89–96 | 飛行菩薩、思惟垂眸、捧華、披帛與隨行 |
| 97–104 | 四寶欄楯、黃金渠、水脈、百寶色鳥與蓮池 |
| 105–111 | 七重行樹、原版蓮華、旃檀、寶果、珠網、藻井與寶閣 |
| 112 | [珠幡正觀](Pureland-r404-gemWeave.png) `gemWeave`，從藍色垂幡外側看紅寶、青玉與夾鑲金工 |

第 23 集合收錄 3,405 座金剛七寶金幢。每幢高 80 公尺，由地面下 1.75 公尺延伸到 81.75 公尺。相鄰兩幢中心相距 14 公尺。每幢上部有 57 顆切面寶珠，往下另有 512 顆，共 569 顆。連同通透的八面內壁，每幢有 93,472 個三角面。要修改金骨與鏨金紋，可在第 20 集合選「八面七寶金幢 · 金骨、鎏線與真珠」。七種頂珠各有原型，修改其中一種會同步更新同色序的整列寶珠與琉璃內壁。材質中的「八方光窗」只影響珠寶和金線的映光。「金幢 · 深處琉璃映光」節點群組按幢心離相機的水平距離與入地深度調節藍色透光。「金幢 · 寶珠內光」按切面中心的遠近調節光度。「琉璃地 · 幢頂七色映光」跟著幢首的方位將八瓣光紋投在地面，黃金道仍覆在琉璃上層。反射與折射由 Cycles 追蹤。

第 26 集合以 1,182 座妙華宮殿和 2,364 位童子組成樹上珠網。每個定位點的 `r401_basis` 保留朝向和比例。第 24、29、30 集合收錄 14 座居舍、51 座寶樓、19 座外園八角亭和東西講堂，各自連同階座安放。第 34 集合為右講堂內的白衣彌勒與寶蓮，第 37 集合為左講堂的宋式觀世音與青瓷蓮座。三聖左右兩座紅摩尼華臺按中央的 7.2 / 11 等比縮小。

三聖、華臺、寶蓋與垂幡放大為原來的兩倍。遊戲的 Z 軸對應 Blender 的 −Y 軸，三聖和兩座講堂位於 Blender 的 Y = 212 公尺，兩尊菩薩和講堂分別在中軸左右 94 和 183.672 公尺處，母樹位於 Y = 348 公尺。第 35 集合包含三聖的身光、圓光和華臺映光。在實體模式中，這些透光平面以線框顯示，避免遮住造像。

琉璃地以遊戲的 8.8 公尺晶格與七寶色序重建，透光度保留初版的七成。黃金道以雙金縷鑲青玉和八瓣紋。Y = 144 公尺的橫道寬 9.6 公尺，往北只留 X = ±144 公尺的兩條支路，各寬 6.4 公尺，在左右華臺與講堂之間通過。

天色由地平線的淺藍漸變為頂上的澄藍。琉璃地和池水保留周遭景物的反射，天空與地面都不顯示日輪。要調整珠寶與金飾的高光，可在「朝光 · 珠寶折光」的光源連結檢視排除清單。

第 36 集合是主池東南側的三層觀池寶樓，設有樓前五階和兩側折梯。八位樂師分列一樓兩側，各自連同寶蓮、琵琶、箜篌或腰鼓安放。編輯樓中的共用柱身、階梯、珠網和懸燈時，可在第 20 集合依「觀池寶樓」搜尋原型。

第 31 至 33 集合包含 40 位乘蓮菩薩、寶蓋、珠幡與花雨。捧華和思惟兩尊用近觀模型，其他 38 尊用旅途中景模型。華蓋懸空，大花 69 朵、中花 336 朵、小花 2,016 朵。各圈保留原有傾角，金脈沿花瓣兩側延伸。花雨取 44 處視野在同一時刻的花朵，依位置去重並共用 18 種花形與配色。

第 32 集合的六道珠幡各有 2,752 顆珠玉與 464 段金絲，分別沿同一陣風彎曲。每幡有一幅透光主紗與四條飄帶，四個鑲口讓主珠透光。編輯時將同號的「垂幡 · 蓮紋金縷瓔珞」和「寶縵 · 六色流光」一起移動，即可保持金線與寶石對位。

第 38 集合承托六處聞法眾和十二組樹下三像。每處說法者面前排兩行聽眾，每行四位，中央留通道。新增的 90 個蓮房與 6 個高座均依實際坐姿與尺度安放。

第 25 集合含九池、每池十四支黃金渠與水脈、四隻百寶色鳥、38 座盂池的水面，以及 1,645 朵四色蓮華。初生大蓮沿用原來的六輪花瓣與非等比縮放。遊戲會隨機選擇初生花色，靜態場景取第一款玫瑰紅。

這些檔案提供可編輯的靜態場景。飛行取自航程起點，水脈、鳥翼、花雨、珠幡與幢頂映光都定格在第 2.1 秒。巡航、供養、風吹與玩家互動保留在遊戲內。隨玩家移動的地下金幢改用固定陣列。Cycles 重新計算反射、透射與光照，呈色會與網頁即時畫面略有差異。

## 重建與驗證

從專案根目錄執行下列指令。需要 Node.js、Blender 與保留的 r403 全景模型。可用環境變數 `BLENDER` 指定執行檔。本目錄保存 r404。若目前遊戲較新，匯出器會從本機 Git 歷史的 [8b4f628](https://github.com/jmedzen/pureland/commit/8b4f628cd6217d360d4f51f13839e99f4a141419) 讀取對應網頁與場景程式，無須切換工作分支。輸出位置若已有同名檔，程式會停止以保留舊檔。

```sh
bash blender/r404/rebuild.sh /tmp/pureland-r404-output
```

`export.cjs` 讀取離線遊戲的模型與矩陣。`world.py` 比對網格、定位、材質、UV、保留物件與華臺。`miniature.py` 按部位拆分四份近觀模型，檢查各部件頂點、面、法線、材質和紋理。五份模型存檔後都會重開複驗，通過才複製至輸出目錄。

以下指令可一次渲染宋式觀世音的五個鏡位。已存在的同名圖片會保留，請指定空資料夾。

```sh
BLENDER="/Applications/Blender.app/Contents/MacOS/Blender"
"$BLENDER" -b --factory-startup --disable-autoexec --python-exit-code 1 \
  blender/r404/Pureland-r404-guanyin.blend -P blender/r404/render.py -- \
  /tmp/pureland-guanyin portrait front profile rear hands --samples 96 --percent 100
```

## 重製圖錄

圖錄有 56 組遊戲與 Cycles 對照。全景檔供 41 張場景與建築圖，四個獨立近觀檔供 15 張造像圖。珠網細觀另附一張 Blender 專用的正面近照。圖錄中的 `face`、`hands` 指童子的寶冠與捧珠。觀世音和彌勒的近照使用各自專名，避免同名圖片互相覆蓋。

從專案根目錄執行。每次建立新的暫存資料夾。圖片為 2400 × 1500 的 PNG，使用自適應取樣和降噪。以下數字為每像素的取樣上限。先檢視新圖，再選擇要替換的圖錄圖片。

```sh
BLENDER="${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}"
out="$(mktemp -d /tmp/pureland-gallery.XXXXXXXX)"
render_pureland_gallery() {
  model="blender/r404/Pureland-r404$1.blend"
  samples="$2"
  shift 2
  "$BLENDER" -b --factory-startup --disable-autoexec --python-exit-code 1 \
    "$model" -P blender/r404/render.py -- "$out" "$@" --samples "$samples" --percent 100
}
render_pureland_gallery '' 48 goldShaft shaftCrown shaftPanel beryl panorama
render_pureland_gallery '' 48 flowerBanners flowerWeave gemWeave streamers standards florets listen
render_pureland_gallery '' 40 songGuanyin songQuarter songLotus maitreya lotusThrone \
  pilgrim goldWalk precinct gallery galleryStairs ensemble balcony \
  flowerCanopy heavenlyCrown thrones
render_pureland_gallery '' 40 tree bridge branch crystal crown avenue rotunda \
  loggia upper petal harp rails channels lotus plan
render_pureland_gallery -guanyin 72 songFace songSide songHand
render_pureland_gallery -maitreya 72 maitreyaFace maitreyaSide maitreyaHands
render_pureland_gallery -pilgrim 72 tiara offering
render_pureland_gallery -child 72 child childFront face mani hands shrine tile
printf '%s\n' "$out"
```

[《觀無量壽佛經》第四觀](https://cbetaonline.dila.edu.tw/zh-tw/T12n0365_p0342b04) 描寫樹上真珠網、妙華宮殿與諸天童子。[《無量壽經》卷下](https://cbetaonline.dila.edu.tw/zh-tw/T12n0360_p0272c11) 記十方菩薩持華來覲。左堂安置宋式觀世音、右堂安置白衣彌勒、華蓋各層的花數和九品導覽的池數均為本作的造形與空間設計。
