# マーケティング導線設計ポートフォリオ

静的HTML/CSS/JavaScriptで作成した日英サイトです。日本語トップは1ページ、英語版は `/en/` 以下の複数ページで構成しています。英語トップはLINEマーケティングのLPです。

## 公開前に差し替えるもの

- 問い合わせ先を変更する場合は `index.html` の Google フォーム URL と `en/contact/index.html` のメールアドレス
- 必要に応じて `<title>`、OGP文言、フッター表記

## 公開方法

このフォルダの静的ファイルをそのまま公開します。日本語トップは `https://srir.jp/`、英語版は `https://srir.jp/en/` 以下です。Cloudflare Pages の `srir-portfolio` プロジェクトは `main` ブランチを自動配備し、フレームワーク指定なし、ビルドコマンドなし、出力ディレクトリ `.` です。旧 GitHub Pages URL も `main` から公開され、新ドメインを canonical に指定しています。

更新前に `python3 scripts/validate_static.py` を実行し、内部リンク、構造化データ、サイトマップを確認してください。DNS のバックアップや認証情報は公開リポジトリに入れません。

## 英語版の更新

- 英語LPは `en/index.html`、ページ専用の `en/editorial.css`、操作用の `en/app.js`、`en/assets/` にあります。フォントライセンスは `en/assets/fonts/` に同梱されています。日本語ページにはLPのCSSを読み込みません。
- LPの問い合わせボタンは英語の Google フォームを開きます。必須項目は名前、メールアドレス、お問い合わせ内容の3つです。フォームは `kkawanabe@srir.jp` の Google アカウントで管理し、新しい回答のメール通知を有効にしています。料金プランのボタンを押すと、選んだプラン名をお問い合わせ内容に事前入力します。料金・作業範囲を変更する際は、カードとプランボタンの `data-plan` を合わせて更新します。
- `en/app.js` または `en/editorial.css` を更新する場合は、`en/index.html` の読み込みURLに付けた `?v=` も更新します。Cloudflareの静的アセットはブラウザにキャッシュされます。
- ページは `en/<slug>/index.html`、記事は `en/blog/<slug>/index.html` に追加します。HTML の本文、title、description、canonical、JSON-LD の内容を一致させます。
- 公開するページだけ `sitemap.xml` に追加します。英語版ブログ一覧と関連ページから内部リンクを張ります。
- 数字を伴う実績、顧客名、スクリーンショットは、本人の担当と公開許諾を確認してから掲載します。研究所の公開デモと顧客への導入成果は分けて記述します。
- プラットフォーム仕様や料金は公開時に公式資料で確認します。記事には著者、公開日、更新日、参照元を記載します。
- `robots.txt` と Cloudflare 側のクローラー設定を照合し、検索用クローラーが公開ページを取得できることを確かめます。

## アクセス解析とプライバシー

- GA4 の測定IDは `analytics-consent.js` の `measurementId` に設定しています。初回訪問時は解析タグを読み込まず、訪問者が許可した場合だけ起動します。拒否または許可取り消し後は読み込みません。
- 解析についての日英説明は `privacy/index.html` と `en/privacy/index.html` にあります。各ページのフッターから説明と設定変更に進めます。
- 記事やページを追加するときは、`analytics-consent.css` と `analytics-consent.js` を正しい相対パスで読み込み、フッターにプライバシー説明へのリンクを追加してください。
- Google Search Console は `srir.jp` のドメインプロパティで確認済みです。`sitemap.xml` を送信し、13ページの登録状況を継続して確認します。
