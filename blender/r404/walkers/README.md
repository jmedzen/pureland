# 經行觀世音 · 兩尊持蓮立像

紅衣像執盛放蓮華，肩後繞青綠披帛。白衣像托一枝含苞蓮華，寶冠垂雙鏈，胸前的瓔珞延伸到裙襬。兩份 Blender 檔各自包含一尊可編輯立像、燈光、攝影機與四向對照場景，可離線開啟。

| 立像與原檔 | 頂點 | 三角面 | 近觀 |
| --- | ---: | ---: | --- |
| [紅衣觀音](Pureland-r404-padma.blend) | 260,825 | 483,122 | [全身](Pureland-r404-padma-portrait.png) · [寶冠與眉眼](Pureland-r404-padma-face.png) · [手印與蓮華](Pureland-r404-padma-mudra.png) |
| [白衣觀音](Pureland-r404-padmablue.blend) | 252,799 | 466,704 | [全身](Pureland-r404-padmablue-portrait.png) · [寶冠與眉眼](Pureland-r404-padmablue-face.png) · [手印與蓮華](Pureland-r404-padmablue-mudra.png) |

## 四向對照

![紅衣觀音的正面、斜側、側面與背面](Pureland-r404-padma-elevations.png)

![白衣觀音的正面、斜側、側面與背面](Pureland-r404-padmablue-elevations.png)

## 看光影、換鏡頭、編輯

開檔時在「經行」場景，以頂點色顯示全身。按 **F12** 用 Cycles 渲染，或在 3D 視窗按 **Z** 選「渲染」。要換鏡頭，在大綱檢視器展開第 05 集合，選攝影機後將游標移回 3D 視窗，按 **Ctrl + 數字鍵盤 0**。沒有數字鍵盤時，可用「檢視」選單中的「攝影機」將目前物件設為作用中攝影機。

| 鏡位代號 | 用途 |
| --- | --- |
| `portrait` | 微斜視角的全身像，開檔預設 |
| `front`、`quarter`、`profile`、`rear`、`other` | 等比例正投影，分別為 0°、35°、90°、180° 及另一側的 −90° |
| `face`、`mudra`、`lotus` | 看眉眼與寶冠、兩手與腕釧、持蓮手和花瓣 |
| `elevations` | 在右上角將場景切至「四向對照」，四個視角會同時入鏡 |

請在「經行」場景編輯第 01 集合。髮髻與寶冠、兩掌與各自的金釧、蓮華、足部和衣飾都可單獨選取，共 18 份網格。「四向對照」共用這批網格，編修一處即可從四個方向檢視。若要搬動整尊像，調整最上層與立像同名的空物件即可。調整比例或位置後，也請檢查四向版面的間隔。

## 模型與材質

模型來自遊戲 `padmaModel404` 的 L0 原始立姿。檔案保留靜止造形、原始三角拓撲與飄動權重，經行路徑和即時飄帶動畫由遊戲執行。遊戲座標 `(x, y, z)` 對應 Blender 的 `(x, −z, y)`，正面朝 −Y，Z 軸向上。各部件保留原始尺寸，父物件等比放大兩倍，成像約高兩公尺。

- `jewel` 保留線性頂點色。眼部另有供實體檢視使用的「視窗色」。UV「經緯」沿用原網格，UV「虹膜」依兩尊像各自的眼眸投影生成。
- 「原始頂點」、「造形部位」、「表面編號」、「原始法線」與 `flex` 可對照遊戲資料。曲面採用自訂法線，寶石切面保留銳利的交界。
- 「間接光」、「窗光可見度」與「環境可見度」保留遊戲近景烘焙資料，供重製時取用。棚拍由 Cycles 獨立計算反射、透光和間接光，故與遊戲戶外光色有別。
- 材質節點直接讀取模型色與 UV，在髮絲、緞面、雙波織金、琉璃與蓮瓣上分別控制光澤與透光。兩個場景都不依賴外部貼圖。

## 從專案重建

在 `blender/r404/walkers` 目錄執行。製作時使用 Blender 5.3.1、Node.js 26 和 Bash，使用 Blender 內附的 NumPy。腳本會尋找 `blender` 或 macOS 的標準安裝位置。其他安裝位置可用環境變數 `BLENDER` 指定執行檔。

```bash
bash rebuild.sh ./new-studio --render
bash rebuild.sh ./new-studio --check
```

第一行在新目錄建立兩份模型及本頁八張預覽。省略 `--render` 可只重建模型。已有同名輸出時腳本會停止，以保留手動編輯過的檔案。第二行另啟 Blender 重開兩份檔案，對照目前原始碼與光照資料檢查網格、法線、材質、UV、頂點屬性、鏡頭和四向間距。要校驗隨附的兩份原檔可執行 `bash rebuild.sh . --check`。

`geometry.cjs` 從專案首頁取出內建 Three.js，載入 `src/r404` 的造形模組、眼部投影和兩份光照資料。`studio.py` 與 `materials.py` 建立場景、材質及內嵌說明。已有模型時，可單獨用 `render.py` 渲染任意鏡頭，例如在 `blender` 位於執行路徑時執行下列指令。

```bash
blender -b --factory-startup --disable-autoexec --python-exit-code 1 \
  Pureland-r404-padmablue.blend -P render.py -- ./study rear lotus --samples 80
```

預設優先選擇可用的 Cycles GPU，無可用裝置時使用 CPU。可附加 `--cpu` 強制使用 CPU，或附加 `--percent 40` 快速檢視小圖。
