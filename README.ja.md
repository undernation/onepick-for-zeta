<p align="center">
  <img src="docs/banner.ja.png" width="1280" alt="OnePick for zeta: 長い返信3つを短い名前3つにして数字で選ぶ">
</p>

<p align="center">
  <a href="README.md"><img src="https://img.shields.io/badge/%ED%95%9C%EA%B5%AD%EC%96%B4-d0d7de?style=for-the-badge" alt="한국어"></a> <a href="README.en.md"><img src="https://img.shields.io/badge/English-d0d7de?style=for-the-badge" alt="English"></a> <a href="README.ja.md"><img src="https://img.shields.io/badge/%E6%97%A5%E6%9C%AC%E8%AA%9E-6d28d9?style=for-the-badge" alt="日本語"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Chrome_Extension-MV3-4285F4?logo=googlechrome&style=flat-square&logoColor=white" alt="Chrome Extension MV3">
  <img src="https://img.shields.io/badge/JavaScript-no_build-E0A800?logo=javascript&style=flat-square&logoColor=white" alt="JavaScript">
  <img src="https://img.shields.io/badge/FastAPI-server-009688?logo=fastapi&style=flat-square&logoColor=white" alt="FastAPI">
  <img src="https://img.shields.io/badge/Claude-Haiku_5.5-D97757?logo=claude&style=flat-square&logoColor=white" alt="Claude Haiku 5.5">
  <img src="https://img.shields.io/badge/Docker-OCI-2496ED?logo=docker&style=flat-square&logoColor=white" alt="Docker">
</p>

zetaの長いおすすめ返信を全部読まなくても、**数字キーひとつで選べる**Chrome拡張機能です。

<p align="center">
  <img src="docs/demo.ja.gif" width="720" alt="長い返信3つが短い名前に変わり、数字を押すと入力欄に入るデモ">
  <br><sub>サンプルの会話で、実際の拡張機能のコードを動かした画面です。</sub>
</p>

| ⚡ zetaのおすすめ（제타 추천） | ✨ AIのおすすめ（AI 추천） |
| --- | --- |
| zetaが作った返信3つを短い名前にして表示します。選ぶと元の文章が入ります。 | 会話に続く新しい場面をAIが3つ作ります。 |

📄 [説明書 PDF(韓国語)](docs/guide.pdf): 作った理由と、難しかったところ

## 📦 インストール

1. このページの **Code → Download ZIP** からダウンロードし、ZIPを展開します。
2. Chromeのアドレスバーに `chrome://extensions` と入力し、右上の**デベロッパー モード**をオンにします。
3. **パッケージ化されていない拡張機能を読み込む**を押し、`manifest.json` が入っているフォルダを選びます。

> [!TIP]
> APIキーなどの設定は必要ありません。

## 🎮 使い方

[zeta](https://zeta-ai.io/ko)にログインして、チャットルームを開きます。すでに開いていた場合は再読み込みします。
拡張機能の表示は韓国語で、韓国語版のzetaで動作します。

| キー | できること |
| --- | --- |
| <kbd>1 · 2 · 3</kbd> | 選んだおすすめを入力欄に入れる。別の数字を押すと切り替わります。 |
| <kbd>Enter</kbd> | 送信 |
| <kbd>Tab</kbd> | グレーで表示されているおすすめを入れる |
| <kbd>4</kbd> | AIのおすすめを新しくもらう |
| <kbd>5</kbd> | zetaのおすすめ ↔ AIのおすすめを切り替える |

> [!NOTE]
> 自分で文章を書いている間は、数字はそのまま入力されます。

> [!IMPORTANT]
> 返信が届くたびに、zetaの無料おすすめを1回使います。無料分がなくなると止まるので、ピース（피스）は使いません。

## 🔒 プライバシー

- zetaのおすすめでは返信3つを、AIのおすすめでは最近のメッセージを最大20件、おすすめサーバーを通してAnthropic APIに送ります。
- サーバーは会話を保存しません。利用回数を数えるため、IPアドレスを元に戻せない値に変えて、その日だけ保存します。

## 🛠️ コード

```mermaid
flowchart LR
  A["🧩 拡張機能"] --> B["☁️ おすすめサーバー<br/>APIキーの保管<br/>回数制限"] --> C["✨ Claude<br/>Haiku 5.5"]
  style A fill:#6d28d9,stroke:#6d28d9,color:#fff
  style B fill:#db2777,stroke:#db2777,color:#fff
  style C fill:#c2410c,stroke:#c2410c,color:#fff
```

<details>
<summary><b>ファイルごとの役割</b></summary>

| ファイル | 役割 |
| --- | --- |
| `src/main.js` | ボタンとショートカット |
| `src/zeta.js` | zetaの画面を読み取り、入力欄に入れる |
| `src/ai.js`, `src/background.js` | おすすめサーバーへのリクエスト |
| `src/recommend.js`, `src/scenes.js` | AIが答えられないときに使う基本のおすすめ |
| `src/outer.js` | チャットの外をクリックしても数字キーが使えるようにする |
| `server/` | おすすめサーバー（FastAPI）。[自分で動かす方法](server/README.md)（韓国語） |

テストは `node --test` で実行します。

</details>
