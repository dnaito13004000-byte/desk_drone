# 姿勢ミエル（v2）の元のコード

- `npm install` のあと `node build.mjs release` で、1つ上のフォルダ（公開される場所）に書き出します。
- 測り方は `src/measure.js`、言葉は `src/texts.js`、画面は `src/pages.js` と `src/result.js`、カメラは `src/camera.js`。
- 測定の計算を変えて以前の記録と比べられなくなるときは、`measure.js` の `AV` を1つ上げます。
- `body.bin` は3Dの人体。MakeHuman（CC0 1.0）のデータから `body/` のスクリプトで作りました。
- `pelvis.bin` は骨盤の形。`body/pelvis.py` で作った自作の模式図です。歩き方の動きは `src/gait.js`。
