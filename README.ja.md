<img src="gallery/ja.svg" width="100%" alt="夕暮れの版画。海の上に山なみがあり、霧が2すじ、小舟が5そう、松が1本">

# git-ukiyoe

**GitHubでの1年を、浮世絵に。**

52週が山なみになります。いちばん忙しかった週には雪がかかり、休んでいた週には霧がかかり、空はいちばんよく手を動かす時間の色になります。ひとりに1枚。プロフィールに置けて、毎日刷り直されます。

**[自分の版画を刷る →](https://adabana-saki.github.io/git-ukiyoe/?lang=ja)** インストールもログインもいりません。GitHubの名前を入れるだけです。

[English](README.md) · [日本語](README.ja.md)

<table>
<tr><td width="50%"><img src="gallery/octo-crafter.svg" alt="赤い日と霧がひとすじの、昼の版画"></td><td width="50%"><img src="gallery/night-owl.svg" alt="月と星の、夜の版画"></td></tr>
<tr><td width="50%"><img src="gallery/early-bird.svg" alt="長い休みに霧がかかった、明け方の版画"></td><td width="50%"><img src="gallery/moss-fern.svg" alt="英語の文字が入った夕暮れの版画"></td></tr>
</table>

## 版画の読み方

| 見えるもの | 意味 |
|---|---|
| **遠くの山なみ** | 52週を左から右へ。忙しい週ほど稜線が高くなります |
| **雪** | 1年でいちばん忙しかった週 |
| **霧** | 長い休み。何かが欠けているわけではなく、見えないだけです |
| **空** | いちばんよく手を動かす時間。明け方、昼、夕暮れ、月と星の夜 |
| **手前の丘** | 12か月 |
| **舟** | この1か月に触ったプロジェクトごとに1そう（6そうまで） |
| **鳥** | 今の連続3日ごとに1羽 |
| **短冊と印** | 年と、名前の頭文字 |

## プロフィールに置く

[お試しページ](https://adabana-saki.github.io/git-ukiyoe/?lang=ja)が、下の2つを書いてくれます。自分で書く場合：

1. プロフィール用リポジトリ（`自分の名前/自分の名前`）に `.github/workflows/ukiyoe.yml` を追加します。

```yaml
name: ukiyoe
on:
  schedule: [{ cron: "37 4 * * *" }]
  workflow_dispatch:
  push: { paths: [.github/workflows/ukiyoe.yml] }
permissions:
  contents: write
jobs:
  print:
    runs-on: ubuntu-latest
    steps:
      - uses: adabana-saki/git-ukiyoe@v1
        with:
          lang: ja
          timezone: Asia/Tokyo
```

2. `README.md` に次の1行を足します。`YOU` は2か所とも自分の名前にしてください。

```markdown
![私の1年の浮世絵](https://raw.githubusercontent.com/YOU/YOU/ukiyoe/ukiyoe.svg)
```

版画は `ukiyoe` という専用のブランチに入ります。JavaScriptも外部フォントも追跡もない、動くSVGです。読むのは公開の活動だけです。

### 設定

| 項目 | 初期値 | 内容 |
|---|---|---|
| `timezone` | `UTC` | 住んでいる場所（`Asia/Tokyo` など）。空の色が決まります |
| `sky` | 働く時間から | `dawn`（明け方）、`day`（昼）、`dusk`（夕暮れ）、`night`（夜） |
| `mist` | `14` | 何日静かな日が続いたら霧がかかるか（7〜90） |
| `lang` | `en` | `en` か `ja` |
| `name` | ログイン名 | 版画の下に書く名前 |
| `branch` | `ukiyoe` | 絵を置くブランチ。**毎回まるごと置き換わります** |

## 絵柄について

19世紀の日本の風景版画の描き方にならった、新しい絵です。平らな色、ぼかした空、すやり霞、赤い日、短冊と印。特定の版画を写したものではありません。

姉妹作の [git-kintsugi](https://github.com/adabana-saki/git-kintsugi) は、同じ1年を金で継ぎます。

## ライセンス

コードは [MIT](LICENSE)。文字の輪郭は、しっぽり明朝と Zen Kaku Gothic New（[SIL Open Font License](licenses)）から作りました。
