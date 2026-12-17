# Digitart テクノロジー愛好会 公式サイト

青山学院大学公認学生団体「Digitart テクノロジー愛好会」の公式サイト（<https://www.digitart.jp>）のリポジトリです。
Next.js（App Router）で作り、OpenNext（`@opennextjs/cloudflare`）で Cloudflare Workers に公開しています。

## ドキュメント

| ドキュメント | 内容 |
|---|---|
| [docs/architecture.md](docs/architecture.md) | ディレクトリ構成・依存ルール・コーディング規約・静的チェック。**コードを書く前に読んでください** |
| [docs/requirements.md](docs/requirements.md) | サイトの要件定義・実装仕様（画面・機能・データ・セキュリティ・運用） |

## セットアップ

必要なもの：Node.js 24（CI と同じバージョン）・npm 11

```bash
npm ci
npm run dev
```

<http://localhost:3000> で確認できます。

> [!NOTE]
> `package-lock.json` は npm 11 で更新しています。古い npm（7 など）で `npm install` すると lockfile の形式が変わり、大きな差分が出ます。`npm -v` を確認するか、`npx npm@11 install <パッケージ>` を使ってください。

### 環境変数

公開ページの表示だけなら不要です。管理画面（記事投稿）を動かすときは、`.env.local` に次を設定します。

| 変数 | 必須 | 内容 |
|---|---|---|
| `ADMIN_PASSWORD` | 管理画面を使うとき | ログイン用の共有パスワード（本番では毎週自動で変わります） |
| `ADMIN_SESSION_SECRET` | 管理画面を使うとき | ログイン Cookie の署名鍵。32 文字以上のランダムな文字列（例：`openssl rand -base64 48`） |
| `GITHUB_TOKEN` | 記事を投稿するとき | 記事の PR を作るための Fine-grained Personal Access Token |
| `GITHUB_OWNER` | 記事を投稿するとき | リポジトリの所有者（`digitart-tech-assoc`） |
| `GITHUB_REPO` | 記事を投稿するとき | リポジトリ名（`Digitart_HP`） |
| `GITHUB_BRANCH` | 任意 | PR のベースブランチ（未設定なら `main`） |

`GITHUB_TOKEN` は、このリポジトリだけを対象にし、権限を **Contents: Read and write** と **Pull requests: Read and write** だけにしてください。Workflows の権限は付けません（理由は [docs/requirements.md](docs/requirements.md) の「8. セキュリティ要件」）。

## よく使うコマンド

| コマンド | 内容 |
|---|---|
| `npm run dev` | 開発サーバーを起動 |
| `npm run format` | Prettier で整形（Tailwind のクラス順も並べ替え） |
| `npm run lint` | ESLint |
| `npm run typecheck` | 型チェック |
| `npm test` | ユニットテスト（Vitest） |
| `npm run test:e2e` | E2E のスモークテスト（Playwright。先に `npm run build` が必要。初回は `npx playwright install chromium`） |
| `npm run build` | 本番ビルド（記事の frontmatter や `content/events.json` の検証もここで行われる） |
| `npm run preview` | OpenNext でビルドし、ローカルの Workers ランタイム（`wrangler dev`）で起動する。本番と同じ環境で確認したいときに使う |

PR を出すと、GitHub Actions で整形・lint・型チェック・ユニットテスト・ビルド・E2E のスモークテストと、秘密情報の検出（Gitleaks）が実行されます。すべて通るまでマージしないでください。

## 記事の投稿

### 管理画面から投稿する（おすすめ）

1. サイトの「お知らせ」ページの「記事を書く」から、管理画面（`/admin/news/login`）を開く
2. Discord で共有されているパスワードでログインする（パスワードは毎週日曜に自動で変わり、Discord に通知されます）
3. タイトル・著者・公開日・カテゴリ・ファイル名・概要を入力し、Markdown で本文を書く。画像は貼り付け・ドラッグ＆ドロップで挿入できる
4. 右側のプレビューで見た目を確認して投稿する
5. GitHub に記事の PR が自動で作られる。幹部がレビューしてマージすると、サイトに公開される

### Markdown ファイルを直接追加する

GitHub のアカウントがあり、Git を使えるメンバー向けの方法です。

1. リポジトリをクローンし、記事用のブランチを作る（ブランチ名は `<自分の名前>/<内容>` の形にそろえています）

   ```bash
   git clone https://github.com/digitart-tech-assoc/Digitart_HP.git
   cd Digitart_HP
   npm ci
   git switch -c <自分の名前>/article-<slug>
   ```

2. `content/news/YYYY-MM-DD-<英小文字・数字・ハイフン>.md` を作る。ファイル名（拡張子を除く）が記事の URL（`/news/<ファイル名>`）になるので、既存の記事と重ならないようにする
3. 先頭に frontmatter を YAML で書く（1 行目は `---` だけにする。`---js` などほかの言語は、ビルドでエラーになります）

   ```yaml
   ---
   title: "記事タイトル"
   date: "2026-10-01"
   author: "著者名"
   excerpt: "一覧に表示する概要"
   category: "notice" # notice（お知らせ）または column（コラム）
   image: "/images/articles/2026-10-01/thumbnail.png" # 任意
   ---
   ```

4. 画像は `public/images/articles/<公開日>/` に置き、本文からは `/images/articles/<公開日>/<ファイル名>` で参照する
5. `npm run dev` で <http://localhost:3000/news> を開き、表示を確認する
6. コミットして push し、`main` に向けて PR を出す。コミットメッセージは `add: 記事「<タイトル>」を追加` のようにする。frontmatter の書き間違いは CI のビルドで検出されます

   ```bash
   git add content/news public/images/articles
   git commit -m "add: 記事「<タイトル>」を追加"
   git push -u origin <自分の名前>/article-<slug>
   ```

### レビューからマージまで

どちらの方法で投稿しても、公開されるのは PR がマージされたあとです。

1. PR が作られると、GitHub Actions のチェックが自動で始まり、通るとプレビュー用の Worker にデプロイされる。PR に付くコメント（「プレビュー」）の URL から、公開後と同じ見た目を確認できる（Basic 認証で保護しているので、開くには Discord で共有しているプレビューのパスワードが必要。ユーザー名は何でもよい。パスワードは管理画面のパスワードと一緒に毎週変わる）
   - URL は 1 つで、最後にデプロイされた PR の内容になる（デプロイされるのは、同じリポジトリのブランチからの PR で、CI が通ったものだけ）。ほかの記事の PR があると上書きされていることがあるので、開いたら自分の記事が表示されるかを確かめる
   - push したのにプレビューのコメントが更新されないときは、ほかの PR のデプロイと重なって取り消された可能性がある。PR の「Checks」から CI を再実行する
2. 幹部が内容（誤字・表現・画像・個人情報の写り込みなど）を確認し、コメントや修正の依頼をする
3. 修正を頼まれたら、次のどちらかで直す
   - Git を使える場合：同じブランチで修正をコミットして push する（PR に自動で反映される）
   - 管理画面から投稿した場合：PR の「Files changed」から該当ファイルの「…」→「Edit file」で直接直すか、幹部に修正を頼む。管理画面から投稿し直すと別の PR になるので、元の PR は閉じてもらう
4. チェックがすべて通り、幹部が承認したら、幹部がマージする
5. `main` へのマージで Cloudflare Workers Builds が自動でビルドし、数分後にサイトに公開される

## 画像を追加するとき

管理画面から投稿した画像は、自動で縮小・WebP 化されます。ファイルを直接追加するときは、コミットの前に次のスクリプトで変換してください。

```bash
node scripts/optimize-images.mjs          # 変換の見込みを表示する（ファイルは変更しない）
node scripts/optimize-images.mjs --write  # 変換して元の画像を削除し、記事やコードの参照を書き換える
```

- `public/images/` の JPEG・PNG を、長辺 2000px までの WebP にします。元より小さくならない画像は、そのまま残ります
- 記事の frontmatter の `image`（SNS で共有したときのサムネイル）と `digitart_OGP.jpg` は、WebP に対応していないサービスがあるため変換しません
- PR で 500KB を超える画像を追加すると、CI が警告を表示します（マージはできます）

## その他のコンテンツの更新

| 更新したいもの | ファイル |
|---|---|
| トップページの「直近のイベント」 | `content/events.json` |
| サークル規約 | `content/bylaws.md` |
| 制作物・沿革・幹部・活動データなど | `features/<機能>/data.ts` |
| ナビゲーション・SNS のリンク | `lib/constants.ts` |

詳しくは [docs/architecture.md](docs/architecture.md) の「どこに何を置くか」を見てください。

## デプロイ

- Cloudflare Workers Builds の Git 連携で、`main` へのマージ時に自動でビルド・公開されます（本番の Worker では `main` 以外のブランチをビルドしません）
- PR のブランチは、GitHub Actions がプレビュー用の Worker `digitart-hp-worker-preview` にデプロイします。CI（`ci.yml`）でビルドした成果物を、`main` の定義で動く `preview-deploy.yml` が `wrangler deploy` します。ブランチのコードと Cloudflare の API トークンを同じ場所で動かさないためです。プレビュー用の Worker には本番の secret を設定せず、入口の `preview/worker.ts` が Basic 認証で保護します（詳しくは [docs/requirements.md](docs/requirements.md) の「10.3 Cloudflare Workers」）
- ビルドには OpenNext（`@opennextjs/cloudflare`）を使っています（設定は `open-next.config.ts` と `wrangler.toml`）。デプロイは必ず `npm run deploy`（`opennextjs-cloudflare deploy`）で行います。`wrangler deploy` を直接使うと、ページのキャッシュが入らず一部のページが表示できなくなります（PR のプレビューだけは、CI で先にキャッシュを入れてから `wrangler deploy` します）
- `GITHUB_OWNER`・`GITHUB_REPO` は `wrangler.toml` の `[vars]` に、秘密情報は Worker の secret に設定します（[docs/requirements.md](docs/requirements.md) の「9. 環境変数・外部サービス」）
- 管理画面のパスワード（`ADMIN_PASSWORD`）は、GitHub Actions（`.github/workflows/rotate-password.yml`）が毎週日曜 0 時（UTC）に自動で変更し、Worker の secret に登録してから Discord に通知します（登録した時点で本番に反映されます）。PR のプレビューのパスワード（`PREVIEW_PASSWORD`）も同時に変えて通知します。失敗したときは、パスワードを含まない失敗の通知が Discord に届くので、原因を直してからこのワークフローを手動実行してください。手動で変えたいときも、このワークフローを手動実行してください
- 上記のワークフローには、Environment `production` のシークレット `CLOUDFLARE_API_TOKEN`（本番とプレビュー用の Worker を編集できる権限）・`CLOUDFLARE_ACCOUNT_ID`・`DISCORD_WEBHOOK` が必要です。プレビューのデプロイ（`preview-deploy.yml`）には、Environment `preview` のシークレット `CLOUDFLARE_API_TOKEN`（プレビュー専用に作ったもの）・`CLOUDFLARE_ACCOUNT_ID` が必要です。どちらの Environment も、デプロイできるブランチを `main` だけにします。リポジトリのシークレットには置きません（同じリポジトリのブランチで動くワークフローにも渡ってしまうため）
