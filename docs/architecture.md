# アーキテクチャとディレクトリ構成

このドキュメントは「どこに何があるか」「新しいコードをどこに置くか」を迷わず判断できるようにするためのものです。
コードを書き始める前に一度読んでください。

## 基本方針

1. **`app/` はルーティング専用**: URL とファイルを対応させる場所です。ページの中身は `features/` に書き、`page.tsx` は薄く保ちます。
2. **機能（feature）単位でまとめる**: 「ニュース」「イベント」など機能ごとに、部品・データ読み込み・型を 1 つのディレクトリに集めます。
3. **依存の向きは一方通行**: 下の図の矢印の向きにしか `import` できません。ESLint が自動でチェックします。

```
app  →  features  →  components / lib
```

## ディレクトリ構成

```
.
├── app/                 # ルーティング専用（page.tsx / layout.tsx / route.ts など）
│   ├── (site)/          # 公開サイト。Header / Footer を持つレイアウト
│   └── (admin)/admin/   # 管理画面。専用レイアウト・認証あり
├── features/            # 機能単位のコード。普段の開発はほぼここ
│   └── <機能名>/
│       ├── components/  # その機能でだけ使う部品
│       ├── actions.ts   # Server Actions（'use server'）
│       ├── schema.ts    # 型・zod スキーマ・定数
│       ├── *.ts         # データ読み込み・外部 API 呼び出しなど
│       └── <サブ機能>/  # 大きな機能は分けてよい（例: features/news/editor/ は記事エディタ）
├── components/          # 機能に依存しない共通 UI
│   ├── ui/              # Button / SectionHeading などの汎用部品
│   ├── layout/          # Header / Footer
│   ├── sections/        # 複数ページで使うセクション（PageHero / JoinUsSection など）
│   ├── markdown/        # Markdown の表示
│   └── seo/             # 構造化データなど
├── lib/                 # ドメイン知識を持たない汎用処理（サイト定数・メタデータ・日付など）
├── content/             # コードではないもの（記事 Markdown・イベント JSON・規約など）
├── public/images/       # 画像。URL で参照する
├── e2e/                 # E2E のスモークテスト（ユニットテストは対象のファイルの隣に置く）
├── preview/             # ブランチのプレビュー用の Worker の入口（Basic 認証）。Next.js のアプリには含まれない
├── scripts/             # 手元や CI で実行するスクリプト（画像の変換・サイズの確認）。Next.js のアプリには含まれない
└── docs/                # ドキュメント
```

### 依存ルール

| import する側 | import してよいもの |
|---|---|
| `app/` | `features/` `components/` `lib/` |
| `features/<A>/` | 同じ `features/<A>/` 内、`components/` `lib/` |
| `components/` | `components/` `lib/` |
| `lib/` | `lib/` のみ |

- **機能同士（`features/A` → `features/B`）は import できません。** 2 つ以上の機能で使いたくなったら `components/` か `lib/` に移してください。
- 親ディレクトリへの相対 import（`../`）は禁止です。`@/` から始まるパスで書いてください（同じディレクトリ内の `./` は OK）。

## どこに何を置くか

| 追加したいもの | 置き場所 |
|---|---|
| 新しいページ | `app/(site)/<パス>/page.tsx`（中身は `features/` 側に書く） |
| ニュース記事 | `content/news/YYYY-MM-DD-<slug>.md` |
| 記事内の画像 | `public/images/articles/<公開日>/`（管理画面から投稿すると自動で置かれる）。直接追加するときは `scripts/optimize-images.mjs` で変換する（README の「画像を追加するとき」） |
| ページで使う画像 | `public/images/<ページ・機能名>/`（例: `public/images/works/`）。コードからは `/images/works/xxx.webp` の文字列で参照する |
| イベント・制作物などのデータ | `content/*.json`（型とスキーマは `features/<機能>/schema.ts`） |
| 1 つの機能でだけ使う部品 | `features/<機能>/components/` |
| 2 つ以上の機能で使う部品 | `components/ui/` など |
| フォーム送信などのサーバー処理 | `features/<機能>/actions.ts` |
| 外部 API の呼び出し | `features/<機能>/<サービス名>.ts`（先頭に `import "server-only";`） |
| 色・余白などのデザイン値 | `app/globals.css` の `@theme` |

## 共通部品

ボタンや見出しを新しく作る前に、次の部品が使えないか確認してください。

| 部品 | 場所 | 用途 |
|---|---|---|
| `ButtonLink` / `buttonClassName` | `components/ui/Button.tsx` | ボタンの見た目のリンク / `<button>` に付けるクラス。`variant`（primary・solid・outline・outline-dark・outline-light・neutral）と `size`（sm・md・lg）を選ぶ |
| `Card` / `cardClassName` | `components/ui/Card.tsx` | 白い面のカード（角丸・枠線・影）/ リンクなどに付けるクラス。`padding`（none・sm・md・lg）を選び、カード全体がリンクのときだけ `interactive` を付ける |
| `Eyebrow` | `components/ui/Eyebrow.tsx` | 見出しの上の小さな英字ラベル |
| `SectionLabel` | `components/ui/SectionLabel.tsx` | 緑の点つきの控えめなラベル（About・年間行事・団体の歩み・活動データの上部の見出しに使う） |
| `PageHero` | `components/sections/PageHero.tsx` | About 配下のページ上部の見出しエリア（`/about/events`・`/about/works`・`/about/history`・`/about/data` を除く） |
| `JoinUsSection` | `components/sections/JoinUsSection.tsx` | ページ末尾の入会案内 |
| `Logo` | `components/ui/Logo.tsx` | サークルのロゴ |
| `ImageWithFallback` | `components/ui/ImageWithFallback.tsx` | 読み込みに失敗したら代わりの画像を出す画像 |

色は `app/globals.css` の `@theme` で定義したブランドカラー（`bg-brand`・`text-brand-strong` など）を使い、`#8cc63f` のような値を直接書かないでください。

| 用途 | 使う色 |
|---|---|
| ブランドの緑（ボタン・リンク・アクセント） | `brand`・`brand-hover`・`brand-strong`・`brand-deep`、濃淡の `brand-50`〜`brand-950` |
| 文字・背景・枠線の無彩色 | `slate-*` を基本にする |
| エラー / 注意の表示 | `red-*` / `amber-*` |
| ヒーローの写真に重ねる暗い緑 | `hero-overlay-top`・`hero-overlay-bottom`・`hero-overlay-edge`（濃さは `/28` のように不透明度で調整する） |
| 記事のカテゴリ | `features/news/schema.ts` の `ARTICLE_CATEGORIES` |
| 直近のイベントの種類 | `features/events/components/EventCalendar.tsx` の `TYPE_DOT_CLASS` |
| 所属学部のグラフ・Instagram | `faculty-*`・`instagram`（それ以外の用途には使わない） |
| 青山強化宣言のページ（`/aoyama-initiative`）の背景・見分ける色・イラストの色 | `aoyama-*`（それ以外のページには使わない。イラストの色は SVG の中の値と合わせる） |

- 緑が必要なときは、`emerald-*`・`green-*` ではなく `brand-50`〜`brand-950` の濃淡を使う（`brand-500` が `brand`、`brand-600` が `brand-strong` と同じ色）
- 季節のタグやイラストなど、色の違いで見分ける・飾るための色は、Tailwind の標準の色（`sky-*`・`amber-*` など）のクラスを使ってよい。標準の色にない値が必要なときは、`@theme` に用途の分かる名前で追加する
- インラインスタイル（`style`）は、スクロール量・データ・画像の URL など、実行時に決まる値にだけ使う。2 つの状態の切り替えはクラスを出し分ける
- 白・淡い背景の上の文字は `brand-700` 以上にする（`brand-600` 以下は文字として読むにはコントラストが足りない）。白い文字を載せる背景も `brand-700` 以上にする（ブランドカラーそのままの `primary` ボタンは除く）

フォントは、欧文が Geist（等幅は Geist Mono）、日本語が Noto Sans JP です（`app/layout.tsx` で読み込み、`app/globals.css` の `--font-sans`・`--font-mono` で組み合わせている）。

- フォントを個別に指定せず、`font-sans`（既定）と `font-mono` のクラスを使う
- `font-mono` はコード・ファイル名・日付など、半角の文字だけが入る場所に使う。番号付きリストの番号のように記号だけを等幅にしたいときは `marker:font-mono` を使い、日本語の入る本文や入力欄には付けない

## コーディング規約

| 項目 | ルール |
|---|---|
| export | `page.tsx` / `layout.tsx` など Next.js が要求するもの以外は **named export** |
| barrel ファイル | `index.ts` での再 export は作らない。ファイルを直接 import する |
| Server / Client | ページとレイアウトは Server Component。`"use client"` は操作が必要な小さな部品にだけ付ける |
| サーバー専用コード | ファイル読み込みや API トークンを扱うファイルは先頭に `import "server-only";` |
| ファイル名 | コンポーネントは `PascalCase.tsx`、それ以外は `camelCase.ts`、画像などは `kebab-case` |
| import | `@/` から始めるパスで書く。並び順は ESLint が自動で整える |
| 型 | `any` は使わない。外部から来るデータは zod で検証してから使う |
| コメント | 日本語で書く。「何をしているか」より「なぜそうしているか」を書く |

## 整形と静的チェック

| コマンド | 内容 |
|---|---|
| `npm run format` | Prettier で全ファイルを整形（Tailwind のクラス順も自動で並べ替え） |
| `npm run format:check` | 整形漏れがないか確認 |
| `npm run lint` / `npm run lint:fix` | ESLint によるチェック / 自動修正 |
| `npm run typecheck` | TypeScript の型チェック |

PR と main への push では、GitHub Actions（`.github/workflows/ci.yml`）が `format:check`・`lint`・`typecheck`・`test`・`build`・`test:e2e` を順に実行します。lint は警告も失敗扱いです。同時に Gitleaks で、追加されたコミットにトークンなどの秘密情報が含まれていないかも検査します。PR では、追加・変更された画像のうち 500KB を超えるものも警告します（`scripts/check-image-sizes.mjs`。失敗にはしません）。Gitleaks は `.github/gitleaks/Dockerfile` に書いた公式イメージ（タグと digest で固定）を `docker build` して実行します。ビルドでは記事の frontmatter も検証されるので、記事の PR もここで確認できます。

PR のときは、CI がビルドの成果物（`.open-next/`）を保存し、`.github/workflows/preview-deploy.yml` がそれをプレビュー用の Worker にデプロイして、PR に URL をコメントします。`preview-deploy.yml` は `workflow_run` で起動するので、定義は常に `main` のものが使われます。ブランチのコードを Cloudflare の API トークンと同じジョブで動かさないよう、`opennextjs-cloudflare deploy` は使わず、`main` の `wrangler.toml` と `.github/wrangler/` の wrangler を使います。バンドルを作る処理（シークレットのない `bundle` ジョブ）と、トークンを使うアップロード（`deploy` ジョブ。`--no-bundle`）は、別のジョブに分けています。プレビュー用の Worker の入口は `preview/worker.ts` で、Basic 認証を確かめてから、ブランチの Worker（`.open-next/worker.js`）か静的ファイルに渡します（詳しくは [requirements.md](requirements.md) の「10.3 Cloudflare Workers」）。

依存パッケージ（npm。`.github/wrangler/` の wrangler を含む）・GitHub Actions・Gitleaks のイメージの更新 PR は、Dependabot が毎月 1 日に作成します（`.github/dependabot.yml`）。ワークフローのアクションは、タグを付け替えられても別の中身が実行されないよう、`actions/checkout@<コミット SHA> # v7.0.1` のように SHA で指定しています。Dependabot は後ろのコメントのバージョンを見て、SHA とコメントをまとめて更新します。

`ADMIN_PASSWORD` は `.github/workflows/rotate-password.yml` が毎週日曜に作り直し（プレビューの `PREVIEW_PASSWORD` も同時に作り直し）、`wrangler secret put` で Worker の secret に登録してから、Discord に新しいパスワードを通知します。Workers の `secret put` は新しいバージョンを作ってすぐに本番へ反映するので、再デプロイや完了待ちはしません。secret はコードのデプロイ（記事のマージなど）では変わらないため、登録に失敗しても前のパスワードのまま使えます。どこかのステップで失敗したときは、パスワードを含まない失敗の通知を送り、手動での再実行を求めます。このワークフローは Cloudflare の API トークンを扱うため、トークンは `main` だけが使える Environment `production` に置き、権限は `contents: read` だけにし、wrangler は `npx` でその場で取得せず、wrangler だけを書いた `.github/wrangler/package.json` と `package-lock.json` から `npm ci --ignore-scripts` で入れたものを `npx --no-install` で使います。サイトの依存は入れず、install スクリプトも実行しないので、乗っ取られた依存パッケージが wrangler を書き換えて API トークンと一緒に実行される余地を減らせます。

## テスト

| コマンド | 内容 |
|---|---|
| `npm test` / `npm run test:watch` | ユニットテスト（Vitest）を 1 回実行 / ファイルの変更を見て再実行 |
| `npm run test:e2e` | E2E のスモークテスト（Playwright）。`npm run build` したアプリを `next start` で起動して確認する |

- ユニットテストは、対象のファイルと同じディレクトリに `<ファイル名>.test.ts`（JSX を書くときは `.test.tsx`）で置く（例: `lib/breadcrumb.ts` → `lib/breadcrumb.test.ts`）
- 対象は、検証・変換・認証などのロジック（`lib/`・`features/<機能>/*.ts`・サニタイズなど）。見た目だけの部品のテストは書かない
- 記事の追加や実行した日で結果が変わらないよう、ファイルの読み込みや「今日」はテスト用の値に差し替える（`app/sitemap.test.ts`・`features/news/articles.test.ts` を参照）
- `import "server-only";` のあるファイルもテストできる（`vitest.config.mts` で空のモジュールに差し替えている）
- E2E は `e2e/` に置く。確認するのは、主要ページが表示されて h1 が 1 つあること、未ログインで管理画面を開くとログイン画面に移動することなど、壊れると影響の大きい最小限の動きだけにする
- E2E を手元で初めて実行するときは、`npx playwright install chromium` でブラウザを入れる

エディタで保存時に Prettier が走るよう設定しておくと楽です。改行コードは `.gitattributes` と `.editorconfig` で LF に統一しています。
