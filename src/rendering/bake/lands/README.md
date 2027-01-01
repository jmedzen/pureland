# 蓋中十方的光影圖集

[近看實景](https://jmedzen.github.io/pureland/#view=tenLands)　·　[蓋映十方的經論依據](../../../../極樂世界的變現.md)

遊戲已內嵌 [realms.webp](../../../world/realms/realms.webp)。調整佛身、池岸蓮華或十景中的殿宇後才需要重算。一般遊玩與前端改動只用 [embed.py](../../../build/embed.py)。

## 重建

使用近期 Node.js、sharp、playwright-core、可執行 WebGL 2 的 Chrome、Python 3.11 以上及 Blender 5.3.1。可用環境變數 `BLENDER` 指向 Blender 的執行檔。先在專案根目錄同步遊戲，讓算圖取到本版的坐佛與花瓣。

```sh
python3 -P src/build/embed.py
sh src/rendering/bake/lands/rebuild.sh /tmp/pureland-preview.webp
```

提供輸出路徑只產生預覽。拿掉路徑後，腳本會更新圖集，嵌入根目錄及 Pages 的 HTML。也可分步檢視每一層。

```sh
dir="$(mktemp -d)"
code=src/rendering/bake/lands
node "$code/sky.cjs" "$dir"
node "$code/shore.cjs" "$dir"
node "$code/palaces.cjs" "$dir"
node "$code/atlas.cjs" "$dir" "$dir/realms.webp"
```

要改用 CPU，將第三個 Node 指令的末尾加上 `--cpu`。十景在暫存目錄內完成並驗證後才會取代同名的中景 PNG。每張大小 768 × 320，最下方可見像素在第 271 列，從 0 開始計數。水線以下的中景須保持透明。

## 哪些部分在遊戲中運算

- [palaces.cjs](palaces.cjs) 直接使用主景的[彩塑阿彌陀佛 GLB](../../../figures/triad/buddha.glb)，保留原本的造形和貼圖。[palaces.py](palaces.py) 以 Blender Cycles 建立十座不同的蓮臺、寶殿與樓閣組合，每像素預設 72 次取樣。每景都在同一透視條件下渲染，便於光中換景。
- [sky.cjs](sky.cjs) 預算雲層沿觀察方向與入射光的透射量。[shore.cjs](shore.cjs) 用遊戲的六輪蓮瓣製作近岸。[atlas.cjs](atlas.cjs) 將十幅中景、雲與近岸編成兩欄六列的直通透明度 WebP。中景順序為東、南、西、北、東南、西南、西北、東北、上、下。
- [fruitcanopy.js](../../../world/canopy/fruitcanopy.js) 檢查可見的真實果位、枝葉與周圍建物，將旋光、花蓋與光景繫在同一枚果上。[lands.js](../../../world/realms/lands.js) 以視點和橢球的關係計算可見區域，對三層施加各自的視差，再計算水波、倒影、圓光與換景光。遠近、轉頭與側移都會改變視景。精簡場景將圖集寬高各縮半。這些殿宇供蓋內觀賞，無需生成十座可碰撞的城市。
- 若移動佛首，請同步修正 [lands.js](../../../world/realms/lands.js) 的 `centre`，從影像下緣量到圓光中心後除以影像高度。保留正中珠簾的空隙，並檢查斜視時是否遮住佛面。

## 驗證

```sh
node tests/scene/check-fruitcanopy.cjs
node tests/browser/test-lands.cjs index.html /tmp/pureland-lands-check
```

前者檢查果位、遮擋、同時數量、18 秒完整停留和自動接續十方。後者在 Chrome 測試按鍵、輕點、減少動態、導覽預覽和離開景點。省略最後的資料夾參數即可只測試而不輸出畫面。
