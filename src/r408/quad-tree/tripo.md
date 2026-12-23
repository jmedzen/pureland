# R408 七寶樹幹枝對照

本包只含幹枝幾何、檢查程式和本機報告。沒有上傳任何資產，也沒有使用 Tripo 點數。

## 測試條件

用同一棵約 9.44 公尺高的幹枝，保留單位、朝向和原點。只需挑一份高模作為輸入。若要保留四邊形，優先使用 FBX。

| 檔案 | 用途 |
|---|---|
| Stem-Original-203904Q.fbx | 原始高模，203,904 個四邊形 |
| Stem-Original.glb | 同一份原始高模的遊戲三角化版本，407,808 個三角形 |
| Stem-Local-5888Q.fbx | 本機製作的對照組，5,888 個四邊形 |
| compare_fbx.py | Blender 離線比對工具，讀取幾何後輸出統計 |
| deviation.json | 本機版本對原始高模的報告 |

[Tripo Studio Retopo](https://www.tripo3d.ai/product-doc/studio/module-post-processing/retopo) 可處理已存在的高模。建議選四邊形、目標 5,888 面，輸出 FBX。若用 [Retopology API](https://developers.tripo3d.ai/en/docs/mesh-decimate)，v2.0 與 v3.0 的四邊形目標範圍是 500 至 10,000，對照條件為 `quad=true` 與 `face_limit=5888`。實際輸出面數需重新檢查。[Smart Mesh P2.0](https://www.tripo3d.ai/features/smart-mesh) 的 25,000 面為生成規格。服務版本、輸出與計費以操作當時為準。

## 本機量測

在解壓後的目錄執行以下指令可重現本機報告。這是 Blender 內建 Python 腳本。它會建立空場景，只在結尾寫入指定的 JSON 檔。

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --disable-autoexec --python-exit-code 1 --python compare_fbx.py -- Stem-Local-5888Q.fbx --out local-report.json
```

對外部結果使用相同命令，將候選檔改為外部 FBX，另取輸出檔名。若工具改變模型的單位或原點，可以加上 `--fit-height` 另做一次量測，報告會保留等比縮放和位移。模型若有旋轉需先對齊。

正反兩向各按面積取樣 80,000 點，固定亂數種子。從高模量到本機版，偏差中位數為 5.3583 毫米，P95 為 21.786 毫米。從本機版量回高模，分別為 4.8241、21.8311 毫米。雙向皆為最近表面距離，最大抽樣誤差約 9.5 公分。請一併檢查分叉、枝尖、逆光輪廓，並確認邊界、方向衝突和多於兩面共邊等欄位。這些分數不衡量外觀材質，也無法證明模型完全沒有自交。
