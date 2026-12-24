# 動画の高精細化
Real-ESRGAN のアニメ動画用モデル（realesr-animevideov3、BSD-3-Clause、https://github.com/xinntao/Real-ESRGAN ）で縦横2倍にする。
1. `conv.py`：配布されている .pth を安全に読み、ONNX にする → 2. `nc.py`：ncnn 用に直す → 3. `run.py 入力.mp4 出力フォルダ 秒数上限`：1コマずつPNGにする（途中から再開できる）→ 4. ffmpeg で mp4 に戻す
