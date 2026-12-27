---
name: holon
description: 木の構成——部品表（BOM）、部品の一覧、その他の入れ子の内訳——を、潜って調べる形で確かめる。すべての部品が全体になれて、割合はそれに対して測り直される。依存ゼロ・単一ファイルの holon サンバーストを使う。利用者が、部品が何でできているかを確かめたい時、BOM の版を比べたい（差分）時、部品に印を付けて決定リストにしたい時、親子行／CSV／keifu のノードと辺を、組み立てなしに対話できる図へ読み込みたい時に使う。
next:
  text: '日本語 README'
  link: '/README.ja'
---

# holon

holon は、すべての部品が全体になれる小さなサンバーストです。部品をクリックすると中心へ移り、すべての割合はそれに対して測り直されます。
中心をクリックすると、1段ずつ外へ戻ります。keifu 一家での席は **潜って調べる** こと——全体の構成を1枚の静かな絵で見る方は ohgi を使ってください。

1ファイル、gzip で 13.5 KB、依存ゼロ、全体が ES5（古いブラウザでも動きます）。現在の版：0.7.4。MIT ライセンス。

## 使う時／使わない時

keifu 一家：表示の層、安定版。その席は潜って調べることです。

holon を使うのは：

- 1つの部品が何でできているかを、それ自身に対して測って確かめる時：部品をクリックすると、それが全体になり、割合が測り直されます。
- 部品の現れを歩く時、BOM の版を比べる時、部品に印を付けて決定リストにする時。
- 入力が入れ子の木、親子行、CSV、keifu のノード／辺で届き、組み立てが要らない時。

holon を使わないのは：

- 全体の構成が、対話なしに1枚の静かな絵で読めるべき時——それは ohgi の席です。逆も間違いで、潜る問いを ohgi へ送らないでください。
- データが日々にわたる系譜——誰が誰から生まれ、2つの日付の間に何が変わったか——の時は keifu の席です。
- 題材が会話のスレッドの景色の時は chatmap の席です。

## 導入

```sh
npm install @taisukey/holon
```

```html
<script src="https://cdn.jsdelivr.net/npm/@taisukey/holon@0.7.4/holon.js"></script>
```

CommonJS の `require("@taisukey/holon")` と ESM のデフォルト import も効きます。
任意の第2ファイル `holon.ja.js` が、日本語 UI の文字列（`holon.jaStrings`）を足します。

## データ（最小の形）

入れ子の木です。重みを持つのは葉の `value` だけで、内側の弧の大きさは、その下の葉の合計です。

```html
<script src="holon.js"></script>
<div id="stage"></div>
<script>
  var h = holon.mount(document.getElementById("stage"), {
    name: "Engine ASSY",
    children: [
      { name: "Cylinder", children: [
        { name: "Piston", value: 1 },
        { name: "Rings", value: 2 }
      ]},
      { name: "Crankshaft", value: 3 }
    ]
  });
</script>
```

ノードは `img`（写真の URL／パス）、`href`（自身のページ。辿るのは `http:`、`https:` と相対リンクだけ）、`note` も持てます。

読み込み口は、実データが届く形から木を作ります：

```js
holon.fromRows([           // 親子行、BOM の形
  { id: "eng", parent: "",    name: "Engine ASSY" },
  { id: "cyl", parent: "eng", name: "Cylinder" },
  { id: "pis", parent: "cyl", name: "Piston", value: 1 }
]);
holon.fromCSV(csvText);    // CSV テキストとしての同じ列
holon.fromKeifu({ nodes, edges });  // keifu の文法、そのまま
```

`fromKeifu` では、共有部品は親ごとに1回ずつ現れます——使う箇所ごとに1つの現れ——そしてどこでも自身の `id` を保ちます。葉の値は、経路沿いの `qty` の積です（欠けた `qty` は1として数えます）。

ハンドル：`focus(idOrPath)`、`up()`、`reset()`、`select(idOrPath)`、`getFocus()`、`setData(data)`、`exportSVG()`、`destroy()`。純粋な助っ人：`holon.diffTrees(a, b)`、`holon.decisionList(tree, marks)`、`holon.marksToCSV(rows)`。

便利なオプション：`diff`（以前の木。追加は輪郭、削除は破線の亡霊として残り、変更はパネルで名乗ります）、`marks: {}`（旗／決定／却下の印と、決定リストの書き出しを有効にします）、`hash: false`（フォーカスの経路を URL ハッシュに保つのを止めます）、`size`、`palette`、`strings`。

## しないこと

- 完成した成果物は作りません：報告書も注文書もありません。出力はビューと CSV／JSON／SVG の書き出しで止まります。
- 中核にフレームワークの包みはなく、取得も、サーバも、追跡もありません。データはあなたが渡し、どこへも送られません。
- 親が複数のグラフは扱いません。図は親が1つの木で、`fromKeifu` は共有部品を使う箇所ごとに1つの現れへ平らにします。関係その物を読むのは keifu の仕事です。
- 概要を先に置くレイアウトはありません：1度に1つの全体。ひと目で見る扇は ohgi を見てください。
- 既存の物を外さずに、新しいオプションは足しません。

## よくある間違い

- **内側のノードに `value` を置く。** 重みを持つのは葉だけで、内側の合計は常にその下の和です。親の `value` は図に足されません。
- **悪いデータが落とされると思う。** id の無いノード、重複した id、知らないノードへの辺、重複した辺、正でない `qty`、循環、根へ決して届かない部品は、犯人を名乗るエラーを投げます。データを直してください。捕まえて黙って続けないでください。
- **共有部品を id だけでフォーカスする。** `focus("clip")` が効くのは、その id が1回だけ現れる時だけです。現れを経路で名乗ります：`focus(["eng", "pst", "clip"])`。`select` も同じ規則です。印は論理的な部品に属するので、1つの現れに印を付けると全部に付き、決定リストは現れごとに1行を見せます。
- **マウントの後で入力を書き換える。** マウントはあなたの入力を決して書き換えません——holon は内部の写しで動きます（あなたの余分なフィールドは残ります。ただし `_` で始まるキーは holon 自身の物で除きます）。コールバックが受け取るのは内部の写しで、あなたのオブジェクトではありません。木を替えるには `setData` を使います。
- **URL を持つホストアプリの中で `hash` を付けたままにする。** フォーカスの経路は、ビューを共有できるように既定で `#f=...` に住みます。ホスト自身がハッシュで経路を決める時は `hash: false` を渡してください。

## 試す

- Playground（見本データつき、CSV／JSON のダウンロード）:
  https://taisukey.github.io/holon/playground.html
- ライブの写真デモ: https://taisukey.github.io/holon/demo-photo.html
- npm: https://www.npmjs.com/package/@taisukey/holon
- ソース: https://github.com/taisukey/holon

文法は1つ。道具は小さく。データはそのまま渡ります——同じ `{ nodes, edges }` が keifu（系譜）と ohgi（全体をひと目で）へ渡ります。
