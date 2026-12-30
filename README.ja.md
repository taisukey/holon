[English](README.md) · [日本語](README.ja.md) <a href="https://deepwiki.com/taisukey/holon"><img src="https://devin.ai/assets/askdeepwiki.png" alt="Ask DeepWiki" height="20"></a>

<p align="center"><img src="logo-proto/E3_wordmark.svg" width="320" alt="holon — every part is a whole"></p>

# holon

**keifu 一家 · ビュー層・stable — 潜って調べる**

どの部分も全体になれる、小さなサンバーストです。部品表（BOM）の確認や、部品のツリーを深く見るための道具です。

[写真デモ](https://taisukey.github.io/holon/demo-photo.html) ·
[Playground](https://taisukey.github.io/holon/playground.html) ·
[会議サンプル](https://taisukey.github.io/holon/sample-meeting.html)

**一家での holon の席は「潜って調べる」です。**「この部品は、それ自身に対して測ると何でできているか」に、押した部分を中心へ据え直して答えます。全体の構成を静止した1枚で見るのは [ohgi](https://github.com/taisukey/ohgi) の席です。

ツリーを1つ渡します。部分を押すと、その部分が中心へ来て全体になり直し、割合はすべて「いまの全体」に対して測り直されます。中心を押すと、一段外へ戻ります。

- **ファイル1つ、gzip 13.7 KB**（`holon.js`、48.7 KB。zlib で計測し、KB は 1,024 バイトです）— script タグだけで、ビルドは不要で、フレームワークも要りません。日本語の UI 文言を足す任意の2つ目のファイル `holon.ja.js` があります
- **古いブラウザでも動きます** — 全体が ES5 の文法で、変換は要りません
- **データは手元の形のまま渡せます** — 入れ子のツリー、親子表（BOM の形）、CSV、keifu の文法（`{ nodes, edges }`）に対応します
- **印と決定リスト** — 図の上で要確認／決定／却下を付け、リストを CSV・JSON で書き出せます
- **依存ゼロ** — 他に何も付いてきません

> 概念：holon（アーサー・ケストラー、1967年）は、部分であると同時に全体であるもののことです。図は末広（suehiro）——先へ行くほど広がる折り扇——のように開きます。

<p align="center"><img src="screenshot.png" width="640" alt="エンジン BOM を表示した holon。ピストンにフォーカスし、その写真が中心に入っています"></p>

## 導入

```sh
npm install @taisukey/holon
```

```html
<script src="https://cdn.jsdelivr.net/npm/@taisukey/holon@0.8.1/holon.js"></script>
```

```js
var holon = require("@taisukey/holon");   // CommonJS
import holon from "@taisukey/holon";      // ESM（デフォルト相互運用）
```

`holon.js` を自分のプロジェクトへコピーする形でも使えます。ファイル1つで、ライセンスは MIT です。手書きの TypeScript 型定義 `holon.d.ts` も同梱しています。

**コーディングエージェント向け:** スキルを同梱しています。`npx skills add taisukey/holon`
で、行データ／CSV／keifu 入力、共有部品の扱い、やらない事をエージェントへ教えられます。
エージェント向けの要約は [llms.txt](https://taisukey.github.io/holon/llms.txt) と [llms-full.txt](https://taisukey.github.io/holon/llms-full.txt) にあります。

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
- 弧を押すと、その部分にフォーカスが移ります。中心を押すと一段外へ戻ります。図の上のパンくずが「全体の連なり」を示し、下のパネルには各部分の「いまの全体に対する割合」が並びます。パネルの見出しには、選んだ部分について2つの数字（いまの全体に対する割合と、元のルートに対する割合）が出ます。
- パネルには Pareto の一文も出ます。数本の枝が全体を担っている時は、約8割に達する最小の枝の組と、実測の累計割合を一文で示します。
- フォーカスの経路は URL のハッシュ（`#f=...`）に書かれるため、表示をリンクとして共有でき、ブラウザの戻る／進むでフォーカスの履歴を辿れます。止める時は `hash: false` を指定します。
- 前版を `diff` に渡すと、変わった所が見える形で描きます。追加された部分は朱の輪郭、消えた部分は破線の亡霊として残り、変わった部分はパネルに前後の割合が出ます。BOM の改訂確認が一望で済みます。
- `marks: {}` を渡すと印が有効になります。パネルの各部品にチップが出て、要確認／決定／却下を切り替えられ、決定リストはパネル下のボタンから書き出せます。
- キーボードでも操作できます。弧と中心はフォーカス可能で、Enter または Space で実行します。詳しくは [ACCESSIBILITY.md](ACCESSIBILITY.md) をご覧ください。

React の場合（皮は中核の外に置きます。要るのはこれだけです）：

```jsx
function BomView({ tree }) {
  const ref = useRef(null);
  useEffect(() => {
    const h = holon.mount(ref.current, tree, {});
    return () => h.destroy();
  }, [tree]);
  return <div ref={ref} />;
}
```

何でも描ける汎用チャートライブラリは、整えたデータからサンバーストを数ある図の1つとして描きます。holon はこの図だけに絞り、周りの仕事——BOM の形の取り込み、改訂の差分、印と決定リスト——までを、依存ゼロのファイル1つに収めています。

keifu の文法もそのまま受け取ります。`holon.fromKeifu(data)` は keifu／keifu-tui／keifu-mcp と同じ `{ nodes, edges }` を受け取ります。

## データの取り込み

実務のデータが入れ子のツリーの形で届くことは少ないため、ツリーを組む所まで holon が担います。マウントしても入力は書き換えません。holon は内部のコピーで動き、利用者が足した項目は残ります（ただし `_` で始まるキーは holon の内部用で、コピーに残りません）。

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

同じ列の CSV です：

```js
holon.mount(el, holon.fromCSV(csvText));
```

CSV の書式は、正確には次のとおりです。

- 列は `id, parent, name, value, img, href, note` です。見出し行は任意で、先頭行のセルのうち2つ以上が既知の列名に合えば見出しとみなします。列名の照合は緩やかで（大小文字、空白、`_`、`-` は無視します）、各列に別名があります。id：`id`／`code`、parent：`parent`／`parent_id`、name：`name`／`label`／`title`、value：`value`／`qty`／`quantity`／`count`／`weight`、img：`img`／`image`／`photo`／`picture`、href：`href`／`url`／`link`、note：`note`／`notes`／`memo`。見出しが無い場合は、上の順の位置で読みます。
- UTF-8 のバイトオーダーマークは取り除きます。引用符つきのセルと CRLF に対応し、空行は飛ばします。
- 使えない入力は、落とさずに報告します。重複した id、親の循環（自分自身を親とする行を含みます）、id 列の無い見出し、負の値や数でないリーフの値は、いずれもエラーになります。

keifu の文法です。keifu／keifu-tui／keifu-mcp が話す `{ nodes, edges }` を、そのまま渡します。

```js
var tree = holon.fromKeifu({
  nodes: [
    { id: "eng", label: "エンジン" },
    { id: "pst", label: "ピストン" },
    { id: "crk", label: "クランクシャフト" },
    { id: "clip", label: "サークリップ" }
  ],
  edges: [
    { from: "eng", to: "pst" },
    { from: "eng", to: "crk" },
    { from: "pst", to: "clip", qty: 2 },
    { from: "crk", to: "clip", qty: 2 }
  ]
});
holon.mount(el, tree);
```

共有部品は親ごとに1回ずつ現れます。つまり、使われる場所ごとに「出現」が1つできます。どの出現でも、部品自身の `id` はそのまま保たれます。リーフの値は、経路上の `qty` の積です。`qty` が無い辺は 1 として数えます。弧、パネルの行、サムネイルを押した時は、押した出現そのものが選ばれます。コードから指す場合、`focus("clip")` が効くのは id の出現が1つだけの時です。共有部品の出現は、経路で指します。たとえば `focus(["eng", "pst", "clip"])` です。`select` も同じ規則です。印は部品そのものに付くため、サークリップへ印を付けると両方の出現に効きます。決定リストには出現ごとに1行ずつ出ます。`key` は同じで、`path` が出現を区別します。フォーカスした部品が複数の場所で使われている時は、パネルに使われている場所が全部並び、押すとその出現へ飛びます。

使えない文法は、落とさずに報告します。id の無いノード、重複したノード id、未知のノードを指す辺、重複した辺、正の数でない `qty`、循環、ルートへ届かない成分は、いずれも原因を名指しするエラーになります。

## 写真

各ノードには `img`（画像の URL またはパス）、`href`（その部品のページ）、`note`（短いメモ）を持たせられます。オブジェクトの項目としても、親子表の列としても、CSV の追加列としても書けます。持たせると：

- フォーカスした部品の写真が、朱のリングとともに中心に入ります。
- パネルに部品ごとのサムネイルが並び、選んだ部品のメモとページへのリンクもパネルに出ます。
- サムネイルはボタンです。押すと「すぐ見る」が開きます。枠に収まる写真全体、ルートに対する割合、メモ、そして `href` がある場合は「部品ページを開く」ボタンが出ます。Esc で閉じ、フォーカスはサムネイルへ戻ります。

辿るのは `http:`、`https:` と相対リンクだけで、それ以外のスキームの `href` は無視します。読み込めなかった写真は、壊れた形で出さずに隠します。

[写真デモ](https://taisukey.github.io/holon/demo-photo.html) が `sample-bom.csv` と 出典つきの写真でこの形を示しています（出典は `demo-img/CREDITS.md` と、ページ自体にも記しています）。[Playground](https://taisukey.github.io/holon/playground.html) ではエンジン BOM、自転車、洗濯機、椅子、IoTセンサーのサンプルを切り替えられ、表示中のデータを CSV／JSON でダウンロードできます。

## API

| メンバー | 内容 |
|---|---|
| `holon.mount(el, data, opts)` | `el` に描き、ハンドルを返します |
| `handle.focus(idOrPath)` | そのノードを全体にします。経路の配列では、共有 id の出現を1つ指せます |
| `handle.up()` | 一段外へ戻ります |
| `handle.next()` / `handle.prev()` | 兄弟部品を前後へ移ります（弧や中心で ←/→ でも） |
| `handle.reset()` | ルートに戻ります |
| `handle.select(idOrPath)` | 詳細パネルでノードを選びます |
| `handle.getFocus()` | 現在フォーカスしているノードを返します |
| `handle.setData(data)` | ツリーを差し替えます |
| `handle.exportSVG()` | 現在の表示を SVG 文字列で返します |
| `handle.destroy()` | 図を取り除きます |
| `holon.fromRows(rows)` | 親子表からツリーを組みます |
| `holon.fromCSV(text)` | CSV からツリーを組みます |
| `holon.fromKeifu(data)` | keifu の `{ nodes, edges }` からツリーを組みます。共有部品は親ごとに現れます |
| `holon.diffTrees(a, b)` | 2つのツリーを比べ、合成ツリーと要約を返します |
| `holon.decisionList(tree, marks)` | 印つきノードを行（キー、名前、経路、印、割合）で返します |
| `holon.marksToCSV(rows)` | その行を CSV 文字列にします |
| `holon.jaStrings` | 日本語の UI 文言です（`holon.js` の後に `holon.ja.js` を読み込みます） |
| `holon.version` | ライブラリの版を返します |

`mount` のオプションです：

| オプション | 既定 | 内容 |
|---|---|---|
| `size` | 560 | 図の大きさ（px）です |
| `palette` | 8色 | 分岐の色です。符号として使います |
| `colors` | — | ノード id またはラベルをキーにした色の上書きです |
| `strings` | 英語 | UI の文言です（日本語は `holon.jaStrings` を渡します） |
| `hash` | true | フォーカスの経路を URL のハッシュに保ちます |
| `marks` | 無効 | 印のオブジェクトを渡すと印が有効になり、その場で更新されます |
| `onMark(key, mark, marks)` | — | 部品の印が変わった時に呼ばれます |
| `onFocus(id, node)` | — | フォーカスが変わった時に呼ばれます |
| `onSelect(id, node)` | — | パネルの選択が変わった時に呼ばれます |
| `diff` | — | 前版のツリーです。新版に差分を表示して描きます |

コールバックに渡る node は、利用者のオブジェクトではなく、holon の内部コピーです。

## 入れないもの

小さく、領分を守るために、次は入れない方針です：

- **完成品は作らない**：帳票や発注文書そのものは生成しません。出力は、利用者の道具が受け取れる所まで——表示と、CSV・JSON・SVG の書き出しです。
- **フレームワークの皮は中核に混ぜない**：holon は素の JavaScript 1ファイルです。React／Vue 等の皮は、作るとしても中核の外に置きます。
- **データの取得・サーバ・トラッキングはしない**：データは渡すものです。どこかへ送信することはありません。
- **データを黙って落とさない**：使えない入力は報告します（エラーで知らせます）。静かに捨てたり書き換えたりしません。
- **設定は、既存の何かを消す提案とセットでなければ増やさない**：設定の数は、公開の約束の一部です。
- **多親のグラフは扱わない**：図そのものは単親のツリーです。`fromKeifu` は多親の文法を、使われる場所ごとの出現へ開きます。関係そのものを読む仕事は [keifu](https://github.com/taisukey/keifu) の領分です。
- **全体を一望する置き方はしない**：holon が出す全体は、一度に1つです。割合を扇で一望するなら [ohgi](https://github.com/taisukey/ohgi) をご覧ください。

## 実測（約束ではなく数字です）

10,101 ノードのカタログは約20ミリ秒でマウントでき、フォーカスの移動は数ミリ秒です。表と測り方は [docs/measured.md](docs/measured.md) にあります。

## テスト

Node の確認5本は、push と pull request のたびに GitHub Actions で回ります。ブラウザ確認はメンテナが Python + Playwright で回します。

```
node tests/check_import.mjs
node tests/check_diff.mjs
node tests/check_marks.mjs
node tests/check_fixes.mjs
node tests/check_fromkeifu.mjs
python3 tests/check_demo.py        # ほか tests/check_*.py も同様です
```

## ロゴ

マークとその規則は [docs/logo.md](docs/logo.md) にあります。

## 一家

文法は1つ、役割ごとに描く口を分けます。

- [keifu](https://github.com/taisukey/keifu) — ブラウザの 2D、読むため
- [keifu-3d](https://github.com/taisukey/keifu-3d) — 3D、眺めるため
- [keifu-tui](https://github.com/taisukey/keifu-tui) — ターミナル、シェルから確認するため
- [keifu-mcp](https://github.com/taisukey/keifu-mcp) — AI ツールが系譜を問い合わせるため（Model Context Protocol）
- [keifu-balloon](https://github.com/taisukey/keifu-balloon) — 吹き出しの表現層、流すため
- [keifu-quicklook](https://github.com/taisukey/keifu-quicklook) — Finder の Quick Look、ひと目で見るため
- [ohgi](https://github.com/taisukey/ohgi) — 同じ木のサンバースト／icicle 表示
- holon — どの部分も全体になれる木の探索 （この repo）
- [chatmap](https://github.com/taisukey/chatmap) — チャットのスレッドを地図にするスキル
- 文法そのもの：[keifu 文法 1](https://taisukey.github.io/keifu/grammar.ja.html) — 言葉での仕様。JSON Schema と適合の案内もここから辿れます。


## ライセンス

MIT です。[LICENSE](LICENSE) をご覧ください。貢献も歓迎します。[CONTRIBUTING.md](CONTRIBUTING.md) をご覧ください。

`demo-img/` のサンプル写真は MIT ではありません。各写真は CC0、パブリックドメイン、CC BY、CC BY-SA のいずれかで、`demo-img/CREDITS.md` に記しています。

保守は [Studio Tico](https://studiotico.com/) が行っています。
