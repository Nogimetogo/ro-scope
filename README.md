# RO-SCOPE（ロスコープ）

抽象画を生成し、名前を付け、似た色の画像を探し出すブラウザツールです。

- **ブラウザで試す:** [nogimetogo.com](https://nogimetogo.com/) を開き、メニューの「RO-SCOPE」を選んでください。ノギメトゴウの写真で試せます。
- **自分の写真で使う:** [ZIPをダウンロード](https://github.com/Nogimetogo/ro-scope/archive/refs/heads/main.zip)してください。手順は「[自分の写真で使う](#自分の写真で使う)」にあります。

[nogimetogo.com](https://nogimetogo.com/) の作品「ロスコープ」から生まれました。

[English](#english)

## できること

1. 抽象画を生成する
2. 和名から作品名を自動で付ける
3. 似た色チャートの画像を抽出する

## 使い方

絵を押すだけです。新しい抽象画が描かれ、作品名が付き、似た色の写真が下に並びます。

### 自分の写真で使う

インストールもサーバーも要りません。パソコンのブラウザだけで動きます。

1. [ZIPをダウンロード](https://github.com/Nogimetogo/ro-scope/archive/refs/heads/main.zip)し、展開します（Windowsでは右クリックして「すべて展開」）。
2. 展開したフォルダの中の `photos` フォルダに、自分の写真を入れます。サブフォルダに分けても使えます。
3. `index.html` をダブルクリックして開きます。
4. 「写真フォルダを選ぶ」を押し、`photos` フォルダを選びます。色を調べ終わると、絵に近い写真が下に並びます。

- 写真はブラウザの中だけで処理し、どこにも送信しません。「アップロードしますか」とブラウザが確認することがありますが、ブラウザに読み込むだけです。
- ブラウザの決まりで、フォルダは開くたびに選び直す必要があります。一度調べた写真の結果はブラウザに残るので、2回目からはすぐに並びます。
- `photos` 以外の、いつも使っている写真フォルダを選んでもかまいません。
- JPEG・PNG・WebPなど、ブラウザで表示できる形式に対応しています。iPhoneのHEICは、多くのブラウザではJPEGへの変換が必要です。

## 特徴

- **押すたびに新しい絵ができる**：和色から主役1色と相手役1〜2色が自動で選ばれます。配色の知識がなくても、気に入る絵が出るまで何度でも試せます。
- **絵に合った名前が付く**：色の和名に、余白や重なり、ずれといった構図の特徴を組み合わせます。名前を手がかりに、絵の見どころに気づけます。
- **雰囲気の近い写真が見つかる**：色に加えて、絵がシンプルか複雑かも合わせて選びます。言葉で検索しなくても、色から写真に出会えます。
- **作品番号が付く**：色の組み合わせと構図をもとにした番号です。気に入った絵を、名前と番号で控えておけます。
- **使われた和色がわかる**：パレットで、絵に使われた色に印が付きます。色にカーソルを合わせると、和名と読みも確かめられます。
- **結果をまとめて見られる**：生成した絵を先頭に、選ばれた写真を最大60枚まで1ページで見られます。気になる写真は、ダウンロード版では押すと大きく、nogimetogo.com では作品ページで見られます。

## ファイルの構成

| 場所 | 内容 |
|---|---|
| `index.html` | これを開くと使えます |
| `photos/` | 自分の写真を入れるフォルダ |
| `js/ro-scope.js` | 抽象画の生成と、似た写真の選び出し |
| `js/naming.js`、`js/naming-en.js` | 作品名と番号 |
| `js/analyze.js` | 写真の色と複雑さを調べる処理 |
| `js/photos.js` | 写真フォルダの読み込み |
| `data/palette.js` | 和色のパレットと、複雑さの目盛り |

## ライセンス

コードは [Apache License 2.0](LICENSE) で公開しています。商用を含めて自由に使い、改造し、再配布できます。
「RO-SCOPE」の名称の使用は、このライセンスでは許諾していません（出どころを示すための記載を除く）。nogimetogo.com に掲載している写真も対象外です。

## 不具合の報告

不具合を見つけたら、[Issues](https://github.com/Nogimetogo/ro-scope/issues)でお知らせください。個別の返信や修正の時期はお約束できませんが、今後の改善の参考にさせていただきます。

## 支援

開発を応援していただける方は、[GitHub Sponsors](https://github.com/sponsors/Nogimetogo) からご支援いただけます。
ご支援の有無で、使える機能や対応に差はつけません。

---

## English

RO-SCOPE is a browser tool that generates an abstract painting, gives it a name, and finds images in similar colors.

- **Try it in your browser:** open [nogimetogo.com](https://nogimetogo.com/) and choose "RO-SCOPE" in the menu. It uses Nogime Togo's photographs.
- **Use your own photos:** [download the ZIP](https://github.com/Nogimetogo/ro-scope/archive/refs/heads/main.zip) and follow the steps in [Use your own photos](#use-your-own-photos).

It grew out of "Rothkoscope", a piece on [nogimetogo.com](https://nogimetogo.com/).

### What it does

1. Generates an abstract painting
2. Names it automatically, using traditional Japanese color names
3. Picks out images with a similar color chart

### How to use it

Just press the painting. A new abstract painting is drawn and given a title, and photographs in similar colors line up below it.

#### Use your own photos

No installation and no server: it runs in the browser on your computer. The buttons are in Japanese.

1. [Download the ZIP](https://github.com/Nogimetogo/ro-scope/archive/refs/heads/main.zip) and extract it.
2. Put your photos in the `photos` folder. Subfolders are fine.
3. Double-click `index.html`.
4. Press 「写真フォルダを選ぶ」 (choose a photo folder) and pick the `photos` folder. When the colors have been read, matching photos line up below the painting.

- Your photos are processed inside the browser and never sent anywhere. The browser may ask whether to "upload" the files; it only means loading them into the page.
- Browsers require you to pick the folder each time you open the page. Results are remembered, so the second time is quick.
- Any format your browser can display works, such as JPEG, PNG and WebP. HEIC photos need converting to JPEG in most browsers.

### Features

- **A new painting with every press**: one leading color and one or two companions are chosen automatically from traditional Japanese colors. You need no knowledge of color schemes, and can keep trying until you find one you like.
- **A name that suits the painting**: Japanese color names are combined with traits of the composition, such as empty space, overlap and offset. The name can point you to what is worth noticing.
- **Photographs with a similar mood**: photographs are chosen by color and also by how simple or complex the painting is. You can come across photographs through color, without searching in words.
- **A work number**: the number is based on the color combination and the composition, so you can note down a painting you like by name and number.
- **See which colors were used**: the palette marks the colors in the painting. Hover over a color to see its Japanese name and reading.
- **Results on one page**: the painting comes first, followed by up to 60 selected photographs. Press one to enlarge it in the downloaded version, or open its work page on nogimetogo.com.

### License

The code is released under the [Apache License 2.0](LICENSE). You may use, modify and redistribute it, including commercially.
The license does not grant permission to use the "RO-SCOPE" name, except to describe where the code came from. The photographs on nogimetogo.com are not covered either.

### Bug reports

If you find a bug, please report it in [Issues](https://github.com/Nogimetogo/ro-scope/issues). I can't promise individual replies or a date for a fix, but reports help improve the tool.

### Support

If you would like to support development, you can do so through [GitHub Sponsors](https://github.com/sponsors/Nogimetogo). Sponsoring does not unlock features.
