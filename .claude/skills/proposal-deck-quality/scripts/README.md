# 検品スクリプト

前提：1ページ＝`<section class="page">`、その中に `.hdr` `.lbl` `.nav` `h1.t` `.body` `.banner` `.foot`（`assets/base.css` の形）。
Node の playwright と Python の pikepdf・Pillow、`pdftoppm` を使う。

| スクリプト | 何を見るか |
|---|---|
| `build_pdf.js deck.html deck.pdf` | PDF化。ページごとの倍率と空き。`TOO_FULL` のページは分ける |
| `render_page.js deck.html N out.png` | 1ページを画像に。作るたびに見る |
| `check_overflow.js deck.html` | 文字が箱の端に触れる・はみ出す・切れる |
| `check_contain.js deck.html` | 箱から要素が飛び出す・ページの余白に食い込む |
| `check_contrast.js deck.html` | 読みにくい色の組み合わせ |
| `check_wrap.js deck.html` | 短い言葉の折れ・ラベルの2行化・最終行の1〜2字 |
| `check_images.js deck.html` | 画質の足りない画像 |
| `must_check.py deck.html rules.json` | 必須の中身・禁止語・表記 |
| `no_shadow.py in out` | 影・ぼかしを消す（HTML・CSSに） |
| `pdf_check.py deck.pdf` | ページ数・半透明マスク0・10MB未満 |
| `shrink_pdf.py in.pdf out.pdf` | 画像を表示サイズに合わせて圧縮 |
| `contact_sheet.py deck.pdf outdir` | 全ページの一覧画像（目で見る用） |

どれも、何も出なければ合格。何か出たら直して、全部やり直す。機械が見つけない崩れ（バランス・写真の中心・意味）は、一覧画像と1ページ画像を目で見て探す。

## 書体

Noto Sans JP（400/500/700/900）と、手紙用の Klee One を使う。`npm i @fontsource/noto-sans-jp @fontsource/klee-one` で入れ、
`node_modules/@fontsource/noto-sans-jp/900.css` などを HTML の `<link>` で読み込む（`base.css` より前）。書体が読み込まれないと、折れ方と倍率が変わる。
