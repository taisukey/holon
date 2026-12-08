[English](README.md) · [日本語](README.ja.md)

<p align="center"><img src="logo-proto/E3_wordmark.svg" width="320" alt="holon — every part is a whole"></p>

# holon

どの部分も全体になれる、小さなサンバーストです。

ツリーを1つ渡します。部分を押すと、その部分が中心へ来て全体になり直し、割合はすべて「いまの全体」に対して測り直されます。中心を押すと、一段外へ戻ります。

- **ファイル1つ、gzip 11.0 KB**（`holon.js`、37.4 KB）— script タグだけで、ビルドは不要で、フレームワークも要りません
- **古いブラウザでも動きます** — 素の ES5 風コードです
- **依存ゼロ** — 他に何も付いてきません
- **データは手元の形のまま** — 入れ子のツリー、親子表（BOM の形）、CSV に対応します
- **印と決定リスト** — 図の上で要確認／決定／却下を付け、リストを CSV・JSON で書き出せます

> 概念：holon（全体であると同時に部分であるもの）が、末広（suehiro）の扇のように開きます。

状態：開発中で、まだ公開していません。「holon」は作業名です。

## 使い方

```html
<script src="holon.js"></script>
<div id="stage"></div>
<script>
  var h = holon.mount(document.getElementById("stage"), {
    name: "エンジン ASSY",
    children: [
      { name: "シリンダー", children: [
        { name: "ピストン", value: 1 },
        { name: "リング", value: 2 }
      ]},
      { name: "クランクシャフト", value: 3 }
    ]
  });
</script>
```

- 重みを持つのはリーフの `value` だけです。内側の弧の大きさは、その下のリーフの合計になります。
- 弧を押すと、その部分にフォーカスが移ります。中心を押すと一段外へ戻ります。図の上のパンくずが「全体の連なり」を示し、下のパネルには各部分の「いまの全体に対する割合」が並び、パネルの見出しには表示中の部分について2つの数字（いまの全体に対する割合と、元のルートに対する割合）が出ます。
- パネルには Pareto の一文も出ます。数本の枝が全体を担っている時は、約8割に達する最小の枝の組と、実測の累計割合を一文で示します。
- フォーカスの経路は URL のハッシュ（`#f=...`）に書かれるため、表示をリンクとして共有でき、ブラウザの戻る／進むでフォーカスの履歴を辿れます。止める時は `hash: false` を指定します。
- 前版を `diff` に渡すと、変わった所が見える形で描きます。追加された部分は朱の輪郭、消えた部分は破線の亡霊として残り、変わった部分はパネルに前後の割合が出ます。BOM の改訂確認が一望で済みます。
- キーボードでも操作できます。弧と中心はフォーカス可能で、Enter または Space で実行します。詳しくは [ACCESSIBILITY.md](ACCESSIBILITY.md) をご覧ください。

## データの取り込み

実務のデータが入れ子のツリーの形で届くことは少ないため、ツリーを組む所まで holon が担います。

親子表 —— 部品表（BOM）や一覧表の形です：

```js
var tree = holon.fromRows([
  { id: "eng", parent: "",    name: "エンジン ASSY" },
  { id: "cyl", parent: "eng", name: "シリンダー" },
  { id: "pis", parent: "cyl", name: "ピストン", value: 1 },
  { id: "rng", parent: "cyl", name: "リング",  value: 2 }
]);
holon.mount(el, tree);
```

同じ列の CSV（`id,parent,name,value`、見出し行は任意です）：

```js
holon.mount(el, holon.fromCSV(csvText));
```

## 写真

各ノードには `img`（画像の URL またはパス）、`href`（その部品のページ）、`note`（短いメモ）を持たせられます。オブジェクトの項目としても、親子表の列としても、CSV の追加列（`value` の後に `img,href,note`）としても書けます。持たせると：

- フォーカスした部品の写真が、朱のリングとともに中心に入ります。
- パネルに部品ごとのサムネイルが並びます。
- サムネイルを押すと「すぐ見る」が開きます。枠に収まる写真全体、ルートに対する割合、メモ、そして `href` がある場合は「部品ページを開く」ボタンが出ます。

`demo-photo.html` が `sample-bom.csv` と Wikimedia Commons の写真（出典は `demo-img/CREDITS.md`）でこの形を示しています。`playground.html` ではエンジン BOM と自転車のサンプルを切り替えられ、表示中のデータを CSV／JSON でダウンロードできます。

## API

| メンバー | 内容 |
|---|---|
| `holon.mount(el, data, opts)` | `el` に描き、ハンドルを返します |
| `handle.focus(id)` | そのノードを全体にします |
| `handle.up()` | 一段外へ戻ります |
| `handle.reset()` | ルートに戻ります |
| `handle.select(id)` | 詳細パネルでノードを選びます |
| `handle.setData(data)` | ツリーを差し替えます |
| `handle.exportSVG()` | 現在の表示を SVG 文字列で返します |
| `handle.destroy()` | 図を取り除きます |
| `holon.fromRows(rows)` | 親子表からツリーを組みます |
| `holon.fromCSV(text)` | CSV からツリーを組みます |
| `holon.diffTrees(a, b)` | 2つのツリーを比べ、合成ツリーと要約を返します |
| `holon.decisionList(tree, marks)` | 印つきノードを行（キー、名前、経路、印、割合）で返します |
| `holon.marksToCSV(rows)` | その行を CSV 文字列にします |
| オプション `diff: a` | a を前版として b を描きます |

オプション：`size`（既定 560）、`palette`（分岐の色、符号として使います）、`strings`（UI の文言。既定は英語で、日本語は `holon.js` の後に `holon.ja.js` を読み込んで `holon.jaStrings` を渡します）、`hash`（既定 true）。CommonJS の `require("holon")` でも読み込めます。

## 入れないもの

小さく、領分を守るために、次は入れません：

- **完成品は作らない**：帳票・発注・文書そのものは生成しない。ライブラリの仕事は「渡す」まで——見方、差分、印、決定リストを、あなたの道具が受け取れる形で出す。
- **フレームワークの皮は中核に混ぜない**：holon は素の JavaScript 1ファイル。React／Vue 等の皮は、作るとしても中核の外に置く。
- **データの取得・サーバ・トラッキングはしない**：データは渡すもの。どこかへ送信することはない。
- **データを黙って落とさない**：使えない入力は報告する（エラーで知らせる）。静かに捨てたり書き換えたりしない。
- **設定は、既存の何かを消す提案とセットでなければ増やさない**：設定の数は看板の一部。
- **多親のグラフは扱わない**：単親の木だけ。親が複数ある関係は keifu の席。
- **構成比の一望はしない**：割合を扇で一望するのは ohgi の席。holon は「部分を全体として検討する」ことに絞る。

## 実測（約束ではなく数字です）

keifu シリーズの計測の看板から（2026-12-06、Chromium、3回の中央値）：

| ノード数 | mount | focus |
|---|---|---|
| 1,025 | 11.4 ms | 1.7 ms |
| 10,101 | 17.2 ms | 2.1 ms |

（2026-12-07 に v0.5.3 で再測しました。）「いまの全体」の子孫はすべて配置しますが、描くリングは最大で5層までで、1ピクセルに満たない弧は描きません。詳細パネルの一覧には残り、フォーカスすれば戻ってきます。上の計測では、ルート表示で描く弧は 1,025 ノードで 1,024 本中 803 本、10,101 ノードで 10,100 本中 100 本、フォーカスしたグループでは 31／100 本です。再測は `tests/bench.py` で、容量の予算は `series-bench/` のシリーズ共通スクリプトで確認できます。

## テスト

```
node tests/check_import.mjs                       # fromRows / fromCSV
~/workspace/card-proto/venv/bin/python tests/check_demo.py   # 実ブラウザ検証
~/workspace/card-proto/venv/bin/python tests/check_phase2.py # ハッシュ＋Pareto
```

## ロゴ

<p>
<img src="logo-proto/A3_primary.svg" width="120" alt="holon のマーク">
<img src="logo-proto/D3_appicon.svg" width="120" alt="holon のアプリアイコン">
<img src="logo-proto/E3_wordmark.svg" width="260" alt="holon のワードマーク">
</p>

マークは A 系統です。サンバーストの中心に、小さな完全なサンバースト（全体になった部分）が座り、朱（#e8481f）はその印だけに使います。`logo-proto/` の一式は、A3 正本／透過／単色（印刷・刻印用）／反転（暗い地用）、D3 アプリアイコン、F3 ファビコン簡略版（16px 用）、E3 ワードマークです。A 系統が本命候補（2026-12-06 選択）で、扇の系統は保留として残してあります。

## ライセンス

MIT です。[LICENSE](LICENSE) をご覧ください。貢献も歓迎します。[CONTRIBUTING.md](CONTRIBUTING.md) をご覧ください。
