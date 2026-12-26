# 音のフォルダ

## 効果音（2026-12-24 から）
全部の効果音が `se.mp3` の1本に入っています。鳴らす仕組みは `se.js`（中の表が［開始秒, 長さ］）。

作り直すとき：`tools/sfx/game.py` を回すと `se.mp3` と表（`se.json`）ができるので、表を `se.js` の `SPR` に貼る。
シャッフルの音（`sh…`）は `venue3d.js` の `shuffleMe` と同じ時刻で作ってあるので、シャッフルの動きを変えたら `game.py` の時刻も変える。

### 使った音源（すべて CC0・表記不要）
| 作者 | パック | 入手先 |
|---|---|---|
| Kenney | Casino Audio / RPG Audio / Interface Sounds / Impact Sounds / Sci-fi Sounds | https://kenney.nl/assets |
| lentikula | Basic Spell Impacts / Druid Spell Impacts / Healing Spell Impacts | https://lentikula.itch.io |
| CoMiGo | Bleeps and Bloops | https://comigo.itch.io/bleeps-n-bloops |
| Wyzowl | SFX Kit | https://github.com/wyzowl/sfx-kit |
| rubberduck / Julien Matthey / Nooskewl / OpenGameArt の各作者 | 召喚（雷・炎）・撃破（爆発）の素材。`tools/sfx/god.py`・攻撃と撃破は `tools/sfx/battle.py`・決着は `tools/sfx/fin.py` に一覧 | https://github.com/zuujis-cc0 （OpenGameArtのCC0音源の写し） |

## BGM（2026-11-28 追加）
| 場面 | ファイル名 | 鳴るタイミング |
|---|---|---|
| 通常バトル | `bgm-resolve.mp3`（Burning Resolve。Sunoで作ったオリジナル。くり返し用の加工は `tools/bgm/loop.py`） | 対戦開始から。ループ |

- 決着したら止まり、リザルトへ。「もう一度戦う」は通常バトルBGMから始まります。
- 音量・ミュートは効果音と共通（対戦画面のスピーカーボタン）。
- 同じ名前のファイルで上書きすれば曲を差し替えられます。
