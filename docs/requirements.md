# Digitart.jp 要件定義書・実装仕様書

最終更新: 2026-10-07  
対象: `Digitart_HP`   
対象サイト: [Digitart テクノロジー愛好会](https://www.digitart.jp)

## 1. 文書の目的

本書は、青山学院大学公認学生団体「Digitart テクノロジー愛好会」の公式Webサイトについて、サイトの目的、利用者、画面要件、コンテンツ構造、システム構成、運用方法を一つにまとめた要件定義書・実装仕様書である。

実装と本書が異なる場合は、変更内容を確認したうえで、同一の変更単位で本書も更新する。

## 2. サイト概要

### 2.1 目的

- Digitartの活動内容、作品、イベント、沿革、活動データを学内外へ伝える
- 入会を検討する学生に、活動内容・参加方法・問い合わせ方法先を提供する
- 団体の最新情報をニュース記事として発信する
- 公式SNS、問い合わせフォーム、入会フローへの導線を集約する
- 検索エンジンやSNSで共有された際に、団体情報が正しく伝わるようにする

### 2.2 想定利用者

| 利用者 | 主な目的 |
| --- | --- |
| 入会検討者・一般 | 概要、活動内容、団体情報、イベント、入会方法の確認 |
| 在籍メンバー |  概要、活動内容、団体情報、イベント、ニュース投稿|
| 大学・外部関係者 | 団体の概要、実績、連絡先を確認する |

### 2.3 サイト基本情報

- サイト名: `Digitart テクノロジー愛好会`
- 所属: 青山学院大学公認学生団体
- 主な活動領域: プログラミング、ゲーム開発、AI/機械学習、デザイン、ハードウェア
- 正式URL: `https://www.digitart.jp`
- 対応言語: 日本語を基本とする
- 外部導線: 問い合わせ・入会フォーム、X、Instagram

## 3. サイトマップ・画面要件

### 3.1 公開画面

| パス | タイトル | 主な内容 |
| --- | --- | --- |
| `/` | - | ヒーロー、直近イベント、トピックス、最新ニュース、入会導線 |
| `/about` | Digitartについて | 団体概要、下位ページへのナビゲーション |
| `/about/events` | 年間行事 | 注目の3行事、1年の流れ（4つの段階）、時期の一覧、定例活動、青山キャンパスの学生への案内 |
| `/about/works` | 作品紹介 | ブラウザで遊べる・使えるメンバーの作品（ピックアップ作品、種類で絞り込める一覧）、入会案内への導線 |
| `/about/history` | 団体のあゆみ | 2019年の設立から現在までの期ごとの出来事（写真つき）と、いまの期の案内 |
| `/about/data` | 活動データ | 1週間の過ごし方と主な数値、メンバー数の推移、活動量（年間の実績とペース）、所属学部・学年の構成グラフ、注記 |
| `/about/supporter` | 幹部紹介 | 第7期役員のプロフィール、役職、所属、コメント、FAQ |
| `/news` | お知らせ | ニュース一覧、カテゴリ切替、記事作成画面への導線 |
| `/news/[slug]` | （記事タイトル） | Markdown記事の本文、日付、著者、コード、数式、画像、関連記事導線 |
| `/join` | Join Us | 仮入会から正式入会までの手順、入会費、よくある質問、問い合わせ先、活動概要 |
| `/sagamihara-fes/2026` | 相模原祭 2026 | 学園祭ポータル。開催日時、展示場所・構内マップ、出展作品一覧、SNS・団体紹介・入会導線（`/sagamihara-fes` は最新年へリダイレクト） |
| `/bylaws` | Digitart テクノロジー愛好会 規約 | `content/bylaws.md` を描画した団体規約 |
| `/aoyama-initiative` | 青山強化宣言 | 2027年度からの青山キャンパスでの活動の案内。所属（統計データサイエンス学環・文系学部）ごとの入り口、青山の定例、1年目の予定、相模原での実績・作品・卒業生、相談できる先輩、立ち上げメンバーの募集、仮入会への導線（ナビゲーションには載せない） |

### 3.2 管理画面

| パス | 画面 | 要件 |
| --- | --- | --- |
| `/admin/news/login` | メンバー確認 | `ADMIN_PASSWORD` と入力値を照合し、成功時に署名付きのセッションCookieを発行する（詳細は4.9） |
| `/admin/news/new` | 記事作成 | 記事メタデータ入力、Markdown編集、画像挿入、プレビュー、投稿リクエスト送信 |

管理画面は一般公開サイトのヘッダー・フッターを表示しない。`/admin` 配下は各ページで認証を確認し（`requireAdminSession`）、ログイン画面以外への未認証アクセスを `/admin/news/login` にリダイレクトする。ページのない `/admin` 配下のURLも未認証ならリダイレクトし、認証済みなら404を返す。管理ページを追加するときは、ページの先頭で `requireAdminSession` を呼ぶ。

### 3.3 共通UI

- ヘッダー: サイトロゴ、サイト名、ドロワー形式のナビゲーション。PC幅（768px以上）では、About・News・外部Contactのリンクと、入会ページへの「入会する」ボタンも常に表示する（Join Usはボタンと行き先が同じため並べない。Home・About配下の子ページ・Bylawsはドロワーから開く）。リンクの名前と行き先は `NAV_LINKS` から取る
- ナビゲーション: Home、About、News、Join Us、Bylaws、外部Contact（`lib/constants.ts` の `NAV_LINKS`。パンくずリストとサイトマップもここから作る）
- About配下は子ページを折りたたみ表示する
- ドロワーはネイティブの `<dialog>` で開き、Escや背景のクリックで閉じる。開いている間は背後のページを操作・スクロールできない
- ホームではスクロールするまでヘッダーを透明な背景・白文字で表示し、スクロール後は白背景に切り替える
- フッター: 団体名、サイトマップ、SNS、メールアドレス、コピーライト
- 管理画面では共通ヘッダー・フッターを非表示にする

## 4. 機能要件

### 4.1 ホーム

- ヒーロー表示から団体の印象と活動領域を伝える。見出し・キャッチコピー・入会ボタンはサーバーで描画する
- ページの見出し（h1）は「青山学院大学（青学）公認の技術系サークル」とし、キャッチコピー「好きをカタチにしよう」はh1にしない（検索エンジンがページの主題を読み取れるようにするため）
- 特設ページや学園祭の出展などのお知らせがあるときは、ヒーローにリンクを表示する（現在は青山強化宣言。`features/home/data.ts` の `HERO_NOTICE`。不要なときは `null`）。トピックス（`PICKUP_ITEMS`）の期間限定の告知とあわせて、`until`（日本時間でこの日まで）を付けると、期限を過ぎたあとのビルドから表示しない。ページは静的に生成されるため、消えるのは期限後の最初の `main` へのマージによる再ビルドのとき
- 高さが780px未満の画面では、ヒーローのお知らせに重ならないよう、下部の「SCROLL」を表示せず、ロゴを小さくする
- 最初の訪問時にロゴのイントロアニメーションを表示する。同じセッションでは2回目以降表示せず、視差効果を減らす設定のときも表示しない
- 背景画像のスライドショーは5秒ごとに切り替え、一時停止・再生できる。視差効果を減らす設定のときは自動で切り替えない
- 背景画像は、最初は1枚目だけを高い優先度で読み込む。2枚目以降は、自動で切り替えているときに次の1枚だけを先に読み込み、ほかは表示するときに読み込む。1枚目はサーバーコンポーネントの `preload()` では読み込まない（ヘッダーのロゴのリンクが `/` を先読みしたときに、ほかのページでも読み込まれるため）
- `content/events.json` のイベントから、表示した日（日本時間）以降の予定を3件表示する。絞り込みはクライアントで行う（ページは静的生成のため）
- About、Works、News、Join Usへのピックアップ導線を表示する
- ニュースを新しい順に表示し、ホームでは最大5件ずつ表示する
- ニュースのタブには、表示件数を絞っていてもカテゴリごとの実際の記事数を表示する。リストの直下に `/news` への「すべて見る」を置き、メンバー向けの「記事を書く」は見出しの横に控えめな見た目（`neutral`）で置く
- 入会案内セクションを表示する

### 4.2 About

- 上部に、パンくずリスト、キャッチコピーと紹介文、ロゴを中心にしたイラストを表示する
- 団体概要として、設立年・メンバー数・定例活動・活動拠点を表示する（メンバー数は `/about/data`、定例活動は `/about/events` と同じ値にそろえる）
- 5つの案内セクションからEvents、Works、History、Data、Supporterへ遷移できる
- イラストのアニメーションは、視差効果を減らす設定のときは止める
- スクロールに合わせてCSSのフェード・スライド演出を行う（JSがなくても、未対応のブラウザでも本文は表示される）
- 活動データ（`/about/data`）の上部の3つの数値（対面活動の回数・Discord の発言数・通話参加時間）は、カウントアップせずにそのまま表示する（カウントアップは、DevTools を開いた状態などでスクロールが固まる原因になっていたため外した）
- 活動データの上部には About と同じ形式のパンくずリスト（ホーム / Digitart について / 活動データ）を表示し、その下に曜日ごとの過ごし方（月・木は対面、ほかの日は Discord）を並べる。スマホでは1行に1曜日、md 以上では7列にする
- 活動データの活動量の表のペース（週・月・1日あたり）は、年間の実績を52週・12か月・365日で割って計算する（`features/stats/chart.ts`）。年度途中の値（通話参加時間）はペースを出さない
- 活動データのグラフ（メンバー数・学部・学年）は、データ（`features/stats/data.ts`）から棒の高さや円弧を計算して描く。所属学部は理工学部（情報テクノロジー学科を含む）・社会情報学部・相模原キャンパスの他学部・青山キャンパスの学部の4区分で表示し、理工学部・社会情報学部の色は大学公式サイトの学部カラーに合わせる（`app/globals.css` の `--color-faculty-*`）
- 活動データには、ほかのページのようなスクロールに合わせたアニメーション（セクションのフェードイン・棒グラフの伸び・吹き出し・数値のカウントアップ）を付けない。DevTools を開いた状態などでスクロールが固まる現象があり、原因を切り分けるために外した
- 団体の歩み（`/about/history`）の上部には About と同じ形式のパンくずリスト（ホーム / Digitart について / 団体の歩み）、見出し、設立年からいまの期の年までの大きな年号を表示する。年号は1行で表示するため、画面幅ごとに文字の大きさを変えて本文の幅に収める
- 団体の歩みは、第1期から最後の期までを1期ずつ、年号・期・出来事・写真で表示する。PC 幅では文と写真を左右交互に並べ、背景に薄い大きな年号を敷く。末尾に、いまの期（最後の期の次）を「第N期は、ここから。」として表示する。期・年は `features/history/data.ts` の `TIMELINE` から作る

### 4.3 イベント

- 上部に About と同じ形式のパンくずリスト（ホーム / Digitart について / 年間行事）、キャッチコピー、入会案内・新歓情報へのボタン、主な数値（メンバー数・年間行事の件数・創立年）、写真を表示する。写真は PC 幅（lg 以上）では3枚を重ね、それより狭い幅では1枚にする
- 「注目の3行事」（夏合宿・相模原祭・ハッカソン）を写真つきで並べる
- 「1年の流れ」として、年間行事を4つの段階（学ぶ・つくる・見せる・ふり返る）に分けて、時期・説明・写真と、関連ページがある段階にはリンク（新歓のお知らせ・相模原祭）を表示する
- 「時期の一覧」として、年間行事を前期・夏休み・後期・春休みに分けて時期と名前を表示する。「1年の流れ」と「時期の一覧」は、どちらも `features/events/data.ts` の `ANNUAL_EVENTS` から作る（年間行事の件数もここから数える）
- 定例活動（対面活動・活動場所・Discord）と、青山キャンパスの学生への案内を表示する
- 年間行事のページには、スクロールに合わせたフェードインのアニメーションを付けない（活動データと同じ理由）

### 4.4 作品

- 上部に About と同じ形式のパンくずリスト（ホーム / Digitart について / 作品紹介）、見出し、作品の画面を表示する。画面は PC 幅（lg 以上）では3枚を重ね、それより狭い幅では1枚にする
- ブラウザで遊べる・使える公開ページがある作品だけを載せる（`features/works/data.ts` の `WORKS`）。公開ページのない内部向けの作品は載せない
- 「ピックアップ作品」として、`pickup` を付けた3作品を、ひとことのラベル・紹介文・制作者・「遊ぶ」ボタンつきで表示する
- 「すべての作品」の一覧では、作品の画像・種類・制作者・説明と、相模原祭2026で展示した作品にはその旨を表示する。カード全体が作品の公開ページへのリンクで、新しいタブで開く
- 一覧は種類（すべて・ゲーム・Webアプリ）で絞り込める。絞り込みはクライアントで行い、JS がない環境ではすべての作品を表示する
- スマホ（md 未満）では、作品紹介を読んでいる間、画面下に入会案内へのボタンを固定表示する（Join Us のセクションの手前で止まる）

### 4.5 ニュース

- `content/news/*.md` を記事データとして読み込む
- ファイル名から拡張子を除いた値をslugとして使用する
- frontmatterの日付の降順で記事を並べる
- カテゴリは `notice`（お知らせ）または `column`（コラム）とする
- 記事本文はGitHub Flavored Markdown、HTML（許可リストにある要素・属性のみ。8章を参照）、数式、コードブロックに対応する
- 外部リンクは新しいタブで開き、内部リンクはNext.jsのLinkを使用する。文章の中に書いた長いURLがスマホ幅で本文からはみ出さないよう、リンクはどこでも折り返せるようにする（`overflow-wrap: anywhere`）
- 本文にURLだけを書いた段落（`https://...` または `<https://...>` だけの段落）は、リンク先のOGP（タイトル・説明・画像）を使ったリンクカードで表示する。日本語を含むURL（パスやドメイン）もカードにする。箇条書き（番号付きを含む）・引用の中の、URLだけを書いた項目・段落もカードにする（入れ子の中では上下の余白を小さくする）。`[文字](URL)` のように文字を付けたリンクや、文章の中のURLはカードにしない。カードの高さは文字の量で決まり、リンク先の画像は比率にかかわらず枠に合わせて切り抜く。OGPは記事ページを作るビルドのときに取得し（`features/news/linkPreview.ts`。Next.jsのfetchのキャッシュは使わない）、取得できなかったURL（タイムアウト5秒・エラー・HTML以外・タイトルなし・内部のアドレス）は、ビルドを止めずに警告を出し、文字のリンクのまま表示する。サイト名にはリンク先が名乗る名前ではなくURLのホスト名を表示し、画像はhttpsのものだけを使う。ただし、Xの投稿のURL（`x.com`・`twitter.com`）だけを書いた段落・項目は、リンクカードではなくXの公式ウィジェットで表示する（OGPも取得しない）。ウィジェットを読み込めないとき（`platform.twitter.com` への通信が止められているときなど）は、本文のリンクと同じ見た目の投稿へのリンクを表示する
- 本文の画像は、1枚目も含めてすべて遅延読み込み（`loading="lazy"`）にする。lazyでない画像にはReactがプリロードを出力し、記事一覧のリンクが記事ページを先読みしたときに、開いていない記事の画像まで読み込まれるため
- 存在しないslugは404とする
- 記事ごとにタイトル、概要、画像、パスを使用してメタデータを生成する

### 4.6 入会案内

- 仮入会フォームへの外部リンクを提供する。ページ上部（1画面目）に「仮入会フォームへ」ボタンを置き、手順01にも本文のリンクとあわせてボタンを置く
- `/join` に `?s=`（流入元のコード）・`?d=`（所属）を付けて来たときは、仮入会フォームへのリンクにも同じクエリを付けて引き継ぐ。`s` は AuthWebApp が記録する形（英小文字・数字・`_`、64 文字まで）、`d` は `01`（青山の理系）・`00`（青山の文系）・`1`（その他・相模原）のときだけ引き継ぐ。ページは静的に生成し、クエリはブラウザで読んで付ける（`lib/joinQuery.ts`）。`s` のコードの形式と発行済みの一覧は AuthWebApp の `docs/analytics/src.md` で管理する
- Discord参加を仮入会完了までの手順として説明する
- 正式入会時の入会費を1,000円、一度きりの支払い、年会費なしとして表示する
- AuthWebAppの問い合わせフォーム、X、Instagramを問い合わせ窓口として表示する
- 活動の詳細をAboutページへ誘導する
- よくある質問（`lib/faq.ts` の `FAQ_SECTIONS`）を見出しごとに表示する

### 4.7 学園祭ポータル（相模原祭 2026）

- 内容は `content/sagamihara-fes-2026.json` で管理し、ビルド時に `features/festival/schema.ts` の zod スキーマで検証する
- ヒーローに祭名・キャッチコピー・開催日・展示場所を表示し、作品一覧・展示場所へのページ内リンクを置く
- 開催日ごとに日付・曜日・時間、展示場所（キャンパス・場所・住所・補足）、Google マップへのリンクを表示する
- 構内マップ画像（`venue.mapImage`）が未設定の間は「準備中」を表示する
- 最終日（`days` の最後の日）を過ぎたあとのビルドでは、ヒーローの案内文（`lead`）を終了のお礼に替え、作品の「体験できます」の表示を出さない
- 出展作品は作品名・説明・カテゴリ・制作者・技術スタック・画像・体験可否・作品へのリンク（`url` が null の場合は非表示、新しいタブで開く）を表示し、カテゴリは `Game`・`Web app`・`Hardware`・`etc.` のいずれかとし、2種類以上あるときはタブで絞り込める。画像が未設定の作品は「準備中...」のプレースホルダーを表示する
- 開催前から最終日までは、ホームのヒーローのお知らせと、トピックスの2列幅のカードから導線を置く（2026年の分は終了したため外した）

### 4.8 青山強化宣言（/aoyama-initiative）

- ホームのヒーローのお知らせと、トピックスの2列幅のカード（どちらも `features/home/data.ts`）から導線を置く。掲載期限（`until`）は付けていないので、外すときは手動で消す
- 文言とデータは `features/aoyama/data.ts` で管理する。2027年度の活動は計画の段階なので、決まっていないことは約束として書かない。未確定だと書くのは5月の講座にまとめる
- ヒーローは、真っ白な青山の街並みの中で青山キャンパスの校舎だけが色づくイラストと、部品が組み上がる「青山強化宣言」のタイトルを表示する。タイトル（`public/images/aoyama-initiative/declaration-title.svg`）はビルド時に HTML に埋め込む。イラストは容量が大きいため埋め込まず、PC 幅では `campus-wide.svg`（幅 2560px まで途切れない）、スマホ幅では `campus.svg`（校舎のあたりだけ）を、ブラウザで読み込んで差し込む。URL には内容のハッシュを付け、差し替えたときに古いキャッシュが使われないようにする。ヒーローより下のイラスト（所属のカード・1年目の流れ・実績のアイコン・先輩の顔・入会案内）は、同じフォルダの SVG を HTML に埋め込み、動きは `features/aoyama/components/aoyamaIllustrations.css` に書く
- 街並みのイラストは、国土交通省 PLATEAU の3D都市モデル（渋谷区・2025年度）の建物の輪郭と高さ、道路の範囲から作った静的な SVG で、青山通り側（北西）から見下ろした実際の配置になっている。色づくのは青山キャンパスの敷地内の建物で、大学の校舎（学院の構内配置図で「大学」に区分されているもの）と、その間に建つ法人本部・間島記念館などは濃い色、旧短大・幼稚園・初等部・中等部・高等部などは薄い緑にする。敷地の外は白にする。PLATEAU のサイトポリシーに従い、ヒーローの左下（スマホ幅では左上）に「Project PLATEAU より作成」と記載し、データの配布ページにリンクする
- そのセッションで初めて開いたときはオープニング（タイトルが組み上がってから幕が上がり、校舎が色づく）を再生し、2回目以降は校舎が色づくアニメーションだけを再生する。直接開いたときも、サイト内の別のページから移動してきたときも同じ。スキップボタン・幕のクリック・スクロールで飛ばせ、再生後は「もう一度再生」で再生し直せる。見出し・説明文・入会のボタンは幕が上がってから表示する
- 視差効果を減らす設定のとき・JS が動かないときは、演出なしで完成形のイラストを表示する（JS が動かないときは画像として表示する）
- スマホ幅のヒーローは、画面の高さ（最大 812px・最小 640px）いっぱいにイラストを背景として置き、下側を白くぼかして、タイトル・見出し・説明文・入会のボタン・下へのスクロールを促す線を重ねる。所属への入り口（学環の人へ・文系学部の人へ）と「Digitartとは？」のリンクは PC 幅だけに表示する
- 「あなたは、どちら？」は所属（学環・文系学部）ごとのカードを押すと、カードが裏返ってその所属への約束が表に出て、カードの下にその所属の案内（リード文・Q&A 4つ・先輩の一言（確定するまで表示しない）・仮入会のボタン・いまできること・立ち上げメンバーの募集へのリンク）が開く。開いているカードをもう一度押すと閉じる。案内を開いている間も、もう一方の所属の案内の高さを確保して、切り替えたときに下の内容がずれないようにする。案内のイラストは PC の幅だけに表示する。最初はどちらも開いていない。PC 幅のヒーローのリンク（`#for-gakkan`・`#for-bunkei`）と、外部からのリンクの `?door=gakkan`・`?door=bunkei` で最初に開く所属を選べる。JS が動かないときは、両方の案内を表示する。カードと案内の下に、在学生（新2年生以上）への案内の1行と、ページの最後の所属を選ぶ欄（`#join`）へのボタンを置く
- 「講義が終わったらそのまま青山で。」の時間割は、スマホ幅では縦に並べ、スクロールで画面に入った行から1限〜5限を1つずつ弾ませて出し、最後に放課後の対面活動のカードを大きく出す（`features/aoyama/components/PopInRows.tsx`）。再生は1回だけで、視差効果を減らす設定のとき・JS が動かないとき・開いた時点ですでに画面に入っているか通り過ぎているときは、最初から表示する。PC 幅では横に並べる
- 先輩の紹介は、スマホ幅では1行ずつの名簿、PC 幅ではカードで表示し、1人選ぶとその先輩のひとことと所属・得意（確認できた人だけ）が開く（もう一度押すと閉じる）。Discord の招待は公開していないので、「Discord で質問する」は仮入会のフォーム（`/join`）にリンクする
- 入会のボタンは `/join` にリンクし、所属の案内と最後の所属を選ぶ欄のボタンでは、所属を `?d=` に付ける（学環 `01`・青山の文系 `00`・その他 `1`）。所属は入会案内のページを通して仮入会フォームに引き継がれる（4.6）。立ち上げメンバーの募集の「質問をする」は問い合わせフォームにリンクする
- 日付で変わる表示は、閲覧した日（日本時間）で決める。ページは静的に生成するため、サーバーではビルドした日で描画し、ブラウザで閲覧した日に描き直す（`features/aoyama/components/useTokyoToday.ts`）
  - 2027年4月1日より前は、ヒーローのボタンを「仮入会する」（`/join`）、以降は「体験会の日程を見る」（`/about/events`）にする。学環のリード文と最初の Q&A の答えの一文も切り替える
  - 1年目の流れは、閲覧した月にあたる項目に「いまここ」を付け、それより前の項目は説明を畳む（3月までは「入学前」の項目）
  - 相模原での歴史の年数は、設立年（2019年）からの経過年数を閲覧した年で計算する

### 4.9 ニュース投稿

1. メンバーがログイン画面でパスワードを入力する
2. サーバー側で `ADMIN_PASSWORD` と定数時間で照合する。同じIPアドレスから15分間に10回失敗すると、一時的にログインを受け付けない
3. 成功時、有効期限と署名を含むセッショントークン（`v1.<有効期限>.<HMAC-SHA256署名>`）を `admin_auth` Cookieとして7日間発行する
4. 記事作成画面でタイトル、著者、日付、カテゴリ、slug、概要、Markdown本文を入力する
5. 画像をファイル選択、貼り付け、ドラッグ＆ドロップで本文へ挿入する（複数枚をまとめて挿入できる）。画像はブラウザで長辺2000pxまでに縮小してWebPに変換し、元より小さくなる場合だけ変換後の画像を使う
6. 左側の編集欄と右側のMarkdownプレビューを表示する。`md` 未満の画面幅では「編集」と「プレビュー」をタブで切り替える
   - 入力内容と画像はブラウザ（IndexedDB）に自動で下書き保存し、次に開いたときに復元する。投稿に成功したら削除する
   - 未送信の内容があるときは、ページを離れる前に確認を出す
   - 本文に相対パスなど表示できない画像があるときは、エディタの上部に警告を出し、プレビューでも読み込まない
   - 本文にURLだけを書いた段落は、公開後のページと同じくプレビューでもリンクカードで表示する。ブラウザからは他のサイトのHTMLを読めない（CORS）ため、入力が0.8秒止まったら、Server Action（`fetchLinkPreviewsAction`。ログインしていなければ何も返さない）でOGPを取得する。1回に取得するURLは10件まで（Workers Freeプランは1リクエストで外部へのリクエストが50件までで、リダイレクトも1件と数えるため）。10件を超えるときは、取得が終わったら続けて残りを取得する。一度取りに行ったURLは、失敗したものも含めて取り直さない
   - XのURLだけを書いた段落・項目は、公開後のページと同じくプレビューでもXの公式ウィジェットで表示する。文字の入力では表示済みの埋め込みを読み込み直さない（URLを書き換えたときは新しい投稿を読み込む）。段落の追加、画像の挿入、リンクカードの情報の取得では、読み込み直すことがある。XのURLはカードにしないため、OGPを取得しない
7. 投稿時にMarkdownファイルと画像をGitHub APIへ送信する
8. 記事追加用ブランチとPull Requestを作成し、管理者の承認後に公開する

投稿データのslugは、日付を接頭辞にした `{date}-{slug}` 形式で生成する。入力slugは半角英小文字、数字、ハイフンのみ許可する。ベースブランチに同じパスの記事または画像があるときは、既存の記事・画像を置き換えないよう、ブランチを作る前に投稿を止める（画像のファイル名はブラウザで重ならないように付けるが、送信された値は書き換えられるため、サーバー側でも確認する）。

投稿内容はServer Actionで再検証する（`features/news/editor/publishInput.ts`）。

- 公開日は実在する `YYYY-MM-DD`、カテゴリは定義済みのもののみ
- タイトルと著者名は、改行・タブなどの制御文字を含まない1行の文字列のみ（タイトルはPRのタイトル・本文とコミットメッセージにも使うため、行を書き足せないようにする）
- 画像の保存先は `public/images/articles/<YYYY-MM-DD>/<ファイル名>` のみ。拡張子はPNG・JPEG・GIF・WebP・AVIFに限り、データの先頭バイトでも形式を確認する（SVGは不可）
- 画像は1枚10MB・30枚まで。リクエスト全体は25MBまで（`next.config.ts`）
- frontmatterの値はエスケープして出力し、タイトルなどに `"` や改行が含まれても構造が変わらないようにする
- PRのタイトル（コミットメッセージにも使う）と本文に埋め込むタイトルは、`#`・`@` を全角に置き換え、`Closes #12` によるIssueのクローズや `@name` のメンションにならないようにする（`features/news/editor/pullRequestText.ts`。記事ファイルのタイトルはそのまま）

## 5. データ仕様

### 5.1 ニュース記事frontmatter

```yaml
---
title: "記事タイトル"
date: "2026-09-23"
author: "著者名"
excerpt: "一覧表示用の概要"
category: "notice"
image: "/images/articles/2026-09-23/example.png"
---
```

必須項目は `title`、`date`、`author`、`category`、本文、slug。`excerpt`、`image`、`updated` は任意とする。`updated` は公開後に内容を直した日（`YYYY-MM-DD`）で、サイトマップの `lastmod` に使う。実装では `gray-matter` でfrontmatterを分離し、本文を `react-markdown` で描画する。frontmatterはYAMLだけを受け付け、`---js`・`---json` のように1行目の区切りの後ろに別の言語を書いた記事はビルドでエラーにする。

### 5.2 イベントデータ

イベントは `content/events.json` に配列として保持し、`features/events/schema.ts` のzodスキーマで検証する（不正な場合はビルドが失敗する）。

| フィールド | 型 | 内容 |
| --- | --- | --- |
| `date` | string | `YYYY-MM-DD`形式の日付 |
| `title` | string | イベント名 |
| `type` | string | `welcome`、`info`、`activity`、`study`、`reserve`、`event`、`etc` のいずれか |
| `time` | string | 開催時間（任意） |
| `location` | string | 開催場所（任意） |

### 5.3 静的コンテンツ

- ページ固有の年間行事、作品、沿革、役員、統計は `features/<機能>/data.ts` に保持する
- 規約本文は `content/bylaws.md` に保持する
- 記事本文は `content/news/` に保持する
- 記事画像は `public/images/articles/<公開日>/`、ページ画像は `public/images/<ページ名>/` に保持する
- 画像は長辺2000pxまで・500KB以下を目安にし、元より小さくなる場合はWebPにする（`scripts/optimize-images.mjs` で変換する。管理画面から投稿する画像は投稿時に変換される）。SNSの共有に使う画像（記事のfrontmatterの `image` と `digitart_OGP.jpg`）は、WebPに対応していないサービスがあるため、JPEG・PNGのままにする
- ロゴは `public/images/digitart_white_normal.svg` を正本とする
- サイト名、URL、SNS、ナビゲーションは `lib/constants.ts` に集約する

置き場所の詳細は [architecture.md](architecture.md) の「どこに何を置くか」を参照。

## 6. システムアーキテクチャ

### 6.1 技術スタック

| 分類 | 採用技術 |
| --- | --- |
| Framework | Next.js 16 / App Router |
| UI | React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4 / PostCSS |
| Font | Geist・Geist Mono（欧文）、Noto Sans JP（和文）。`next/font/google` で読み込み、ビルド時に取得してサイトから配信する |
| Animation | CSS（scroll-driven animations・`@starting-style`・transition）。`motion` は依存に残っているが、現在はどこからも使っていない（削除は別途判断する） |
| Icons | lucide-react |
| Markdown | gray-matter、react-markdown、remark-gfm、rehype-raw、rehype-sanitize |
| 数式 | remark-math、rehype-katex |
| Code表示 | react-syntax-highlighter |
| Image | next/image（SVG）、ImageWithFallback |
| Hosting | Cloudflare Workers / OpenNext（`@opennextjs/cloudflare`） |
| Analytics | Cloudflare Web Analytics |
| 外部連携 | GitHub REST API |
| Validation | zod |
| Test | Vitest（ユニットテスト）、Playwright（E2E のスモークテスト） |

### 6.2 レイヤー構成

```text
app/                    ルーティング専用（page.tsx / layout.tsx / sitemap.ts など）
features/<機能>/         機能ごとの部品・データ読み込み・Server Action・スキーマ（記事取得、GitHub連携を含む）
components/             機能に依存しない共通UI・レイアウト・SEO部品
lib/                    ドメイン知識を持たない汎用処理（定数、メタデータ、日付、セッション）
content/                記事Markdown、イベントJSON、規約
public/images/          画像
e2e/                    E2E のスモークテスト（Playwright）
scripts/                画像の変換・サイズの確認に使うスクリプト
docs/                   ドキュメント
```

依存の向き（`app → features → components / lib`）とコーディング規約は [architecture.md](architecture.md) を参照。

### 6.3 リクエストとデータフロー

#### 公開ページ

```text
ブラウザ
  -> Next.js App Router
  -> ページコンポーネント
  -> features/* / lib/constants.ts / content/（Markdown・JSON） / 画像
  -> HTML・静的アセット
```

#### ニュース投稿

```text
メンバー
  -> /admin/news/login
  -> Server ActionでADMIN_PASSWORD照合
  -> admin_auth Cookie
  -> /admin/news/new
  -> publishArticleAction
  -> GitHub REST API
  -> 記事Markdown・画像を含むブランチとPull Request
  -> 管理者がレビュー・マージ
  -> 次回ビルドでニュースを静的生成
```

現時点で `app/api` 配下に実装済みの公開APIエンドポイントはない。データ取得は原則としてビルド時のファイル読み込みで行う。

## 7. SEO・アクセシビリティ・表示要件

- `<html lang="ja">` を設定する
- サイト名、説明、キーワード、Open Graph、Twitterカードを設定する
- トップページのタイトルは「青学（青山学院大学）の技術系サークル｜Digitart テクノロジー愛好会」とし、狙う語を団体名より前に置く
- 公開ページには canonical（`https://www.digitart.jp` + パス）を付ける。`getCustomMetadata` の `path` から作り、トップページは `app/(site)/page.tsx` で付ける（ルートレイアウトに置くと404などのページにも引き継がれるため）
- 記事ページは記事タイトル・概要・画像・パスから個別メタデータを生成する
- Organization JSON-LDを出力する
- 記事ページはBlogPosting JSON-LDを出力する（`features/news/articleJsonLd.ts`）。著者は、frontmatterの `author` が個人ならPerson、「Digitart 幹部」か未記入なら団体にする
- FAQPage JSON-LDは `/join` にだけ出力する（`/about/supporter` にも入会の質問を表示しているが、同じ質問を複数のページでマークアップしない）
- `/llms.txt` に、団体の概要・主なページ・全記事（公開日と概要付き）・よくある質問を載せる（`app/llms.txt/route.ts`）
- Breadcrumb JSON-LDは公開サイトのレイアウト（`app/(site)/layout.tsx`）で、表示中のパスから出力する。名前は `NAV_LINKS` から作り、記事・学園祭のページの最後の項目はタイトルにする（`getPageTitles()`）。トップページでは出力しない
- サイトマップは `app/sitemap.ts` で生成する。`lastmod` は正しい値が分かるページにだけ付ける（記事は frontmatter の `updated`、なければ `date`。ニュース一覧は記事の最新。トップページ・固定ページには付けない。日本時間でビルド日より後の日付は付けない。`updated` だけが後の日付の記事も、公開日には戻さずに付けず、そのときはニュース一覧にも付けない）
- 画像には用途に応じたaltを設定する
- メニュー開閉ボタンに`aria-label`・`aria-expanded`・`aria-controls`を設定する
- 視差効果を減らす設定（`prefers-reduced-motion`）のときは、アニメーションと自動スライドを止める
- キーボードフォーカス時の表示を確保する
- 内部リンクと外部リンクを区別し、外部リンクは`noopener noreferrer`を付ける
- モバイル幅で横スクロール・カード表示・画像・長いタイトルが破綻しないこと
- 公開ページは静的生成を基本とし、ニュース一覧・記事詳細は`force-static`を使用する

## 8. セキュリティ要件

- 管理用パスワード、GitHubアクセストークン等の秘密情報をリポジトリにコミットしない
- `ADMIN_PASSWORD` はサーバー側でのみ参照する
- `GITHUB_TOKEN` はServer Actionおよびサーバー側GitHub連携からのみ参照する
- 管理画面は各ページで認証Cookieを検査し、記事投稿のServer Actionでも同じ検査を行う
- 認証Cookieの値は `ADMIN_SESSION_SECRET` と `ADMIN_PASSWORD` から作った鍵でHMAC署名し、署名と有効期限を検証する。パスワードをローテーションすると発行済みのセッションは無効になる
- 認証CookieはHTTP Only、ProductionではSecure、SameSite Strict、Path `/`、有効期限7日とする
- ログイン試行の回数制限はアプリ内（インスタンスごとのメモリ上）でも行うが、確実な制限としてCloudflareのRate Limitingルールを設定する（例：`/admin/news/login` へのPOSTを同一IPから1分間に10回まで）
- `GITHUB_TOKEN` は対象リポジトリのみを対象にしたFine-grained Personal Access Tokenとし、権限は Contents: Read and write と Pull requests: Read and write だけにする。**Workflows権限は付与しない**（付与しないことで、万一 `.github/workflows/` への書き込みが試みられてもGitHub側で拒否される）
- GitHub Actionsのワークフローは、必要な権限だけを `permissions` で指定する。秘密情報を扱うワークフローや CI で使うツールは、実行時に最新版を取得せず、`package-lock.json` や digest でバージョンと中身を固定したものを使う。アクション（`uses:`）は後から付け替えられるタグではなく、コミット SHA で指定する（バージョンは `# v7.0.1` のようにコメントで書く）。秘密情報を扱うワークフローでは、必要なツールだけを専用の lockfile から install スクリプトを実行せずに入れる
- 記事のfrontmatterはYAMLだけを読み込む（`features/news/articles.ts`）。`gray-matter` は `---js` と書くとfrontmatterをJavaScriptとして実行するため、記事だけのPRでビルド中にコードを動かせないよう、JavaScript・JSONのエンジンを無効にしている
- 記事本文のHTMLは、PRのレビューの見落としがそのままXSSにならないよう、許可リスト（`components/markdown/sanitizeSchema.ts`）にある要素・属性だけを描画する。`<script>`・`<style>`・`on*` 属性・`style` 属性・`javascript:` のURLなどは描画しない。iframeは許可したURL（現在はSpotifyとYouTubeの埋め込み）のものだけを表示し、新しいサービスを埋め込むときは許可リストに追加する。Xの投稿URLを単独で記載した場合は、記事HTMLのスクリプトを実行せず、描画側から公式ウィジェットを読み込んで埋め込む。iframeの `allow` 属性は記事側の値を使わず、`sanitizeSchema.ts` の `IFRAME_ALLOW` を固定で付ける。id・name には既定どおり `user-content-` を付け（DOM clobbering対策）、ページ内リンク（`#...`）の飛び先もそれに合わせる
- 記事のリンクカードのOGPの取得（`features/news/linkPreview.ts`）は、管理画面から任意のURLを取りに行かせられるため、`localhost`・`*.local`・`*.internal`・プライベートやループバックなどのIPv4アドレス・IPv6アドレスを直接書いたURLには接続しない。リダイレクトは自動で追わず、移動先を毎回同じ条件で確かめる（最大5回）。HTMLは `</head>` まで（最大1MB）しか読まない。名前解決の結果が内部のアドレスになるホスト名（DNSリバインディング）は防げないが、本番のWorkersからは内部のネットワークに届かない（推定）
- 全ページに `X-Content-Type-Options: nosniff`、`Referrer-Policy: strict-origin-when-cross-origin`、`Content-Security-Policy: frame-ancestors 'none'`、`X-Frame-Options: DENY` を付け、他サイトのiframeに埋め込ませない（値は `lib/securityHeaders.ts`。`next.config.ts` の `headers()` で付ける）
- 管理画面（`/admin` 配下）は `X-Robots-Tag: noindex, nofollow` とmetadataの `robots` で検索結果に載せない
- Cloudflare の API トークンは、権限の範囲を「指定された Workers」で必要な Worker だけに絞り、広げない。プレビューのデプロイ用（Environment `preview`）は `digitart-hp-worker-preview` だけ、ローテーション用（Environment `production`）は `digitart-hp-worker` と `digitart-hp-worker-preview`（プレビューのパスワードも変えるため）だけにする。トークンが漏れたときの被害を、その Worker の書き換えまでに抑えるため
- Cloudflare の API トークンなど GitHub Actions で使う秘密情報は、リポジトリのシークレットではなく、デプロイするブランチを `main` に限った Environment（ローテーション用の `production`、プレビューのデプロイ用の `preview`）のシークレットに置く。リポジトリのシークレットは、同じリポジトリのブランチで動くワークフロー（ブランチで書き換えたものを含む）にも渡るため、write 権限があればレビューを経ずに読み出せてしまう
- レビュー前のブランチのコード（Dependabot の更新を含む）を、Cloudflare の API トークンと同じジョブで実行しない。ブランチのプレビューは、トークンのない CI でビルドし、`main` の定義で動くワークフローが成果物をデプロイするだけにする。ブランチの内容をesbuildでバンドルする処理も、シークレットのないジョブで行い、トークンのあるジョブは、できたバンドルを `--no-bundle` でアップロードするだけにする（esbuildはimportをたどってファイルを読むため、`/proc/self/environ` などからトークンをバンドルに取り込まれる）。トークンのあるジョブにバンドルの処理を戻さない（「10.3 Cloudflare Workers」）
- ブランチのプレビュー（`digitart-hp-worker-preview`）は、`main` の `preview/worker.ts` がBasic認証（共有パスワード `PREVIEW_PASSWORD`。ユーザー名は問わない）を確かめてから表示する。プレビューのURLは公開リポジトリのPRに載るため、レビュー前の記事や画像を第三者に見せない。パスワードが未設定なら503にして、守らずに公開しない。静的ファイル（画像・ビルド時に作ったページのキャッシュ）も認証を通すため、`[env.preview.assets]` で `run_worker_first = true` にする。すべてのレスポンスに `X-Robots-Tag: noindex, nofollow` を付ける。認証を通ったレスポンスは、共有キャッシュに保存されないよう `Cache-Control` から `public`・`s-maxage` を外して `private` にする（RFC 9111 3.5）
- GitHub APIのエラーは利用者向けの投稿失敗として処理し、秘密情報をエラーメッセージに含めない（APIのレスポンス本文や設定の不足はサーバーのログにだけ出す）

## 9. 環境変数・外部サービス

| 変数 | 必須 | 用途 |
| --- | --- | --- |
| `ADMIN_PASSWORD` | 管理画面利用時 | メンバー確認用パスワード |
| `ADMIN_SESSION_SECRET` | 管理画面利用時 | セッションCookieの署名鍵。32文字以上のランダムな文字列（例：`openssl rand -base64 48`）。未設定の場合は誰もログインできない |
| `GITHUB_TOKEN` | 投稿機能利用時 | GitHub API認証（必要な権限は「8. セキュリティ要件」を参照） |
| `GITHUB_OWNER` | 投稿機能利用時 | GitHubリポジトリ所有者 |
| `GITHUB_REPO` | 投稿機能利用時 | 記事を追加するリポジトリ |
| `GITHUB_BRANCH` | 任意 | Pull Requestのベースブランチ。未設定時は`main` |
| `PREVIEW_PASSWORD` | プレビュー用のWorkerだけ | ブランチのプレビューのBasic認証のパスワード（`preview/worker.ts`）。未設定ならプレビューは503になる |

本番では、秘密ではない `GITHUB_OWNER`・`GITHUB_REPO` を `wrangler.toml` の `[vars]` に書き、`ADMIN_PASSWORD`・`ADMIN_SESSION_SECRET`・`GITHUB_TOKEN` は Worker の secret に設定する。プレビュー用のWorkerには、これらの代わりに `PREVIEW_PASSWORD` だけをsecretに設定する。`ADMIN_PASSWORD` と `PREVIEW_PASSWORD` は `rotate-password.yml` が毎週変える。デプロイするとダッシュボードで設定した平文の変数は `[vars]` の内容で置き換わるため、平文の変数はダッシュボードではなく `[vars]` で管理する。

外部サービスのURLは、サイト内の導線と組織情報に利用する。

- Contact: `https://auth.digitart.jp/contact`
- 仮入会: `https://auth.digitart.jp/join/form`
- X: `https://x.com/PiedPiper_AGU`
- Instagram: `https://www.instagram.com/piedpiper_aoyama`

## 10. ビルド・デプロイ要件

### 10.1 ローカル開発

```bash
npm ci
npm run dev
```

セットアップの詳細は [README](../README.md) を参照。

### 10.2 検証

```bash
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

`npm test` はユニットテスト（Vitest）、`npm run test:e2e` はビルドしたアプリを起動して主要ページの表示、管理画面のリダイレクト、記事一覧で他のページの画像を読み込まないことを確認するスモークテスト（Playwright）。PRとmainへのpushでは、GitHub Actionsが上記を順に実行する（ビルドは本番と同じく `opennextjs-cloudflare build` で行い、内部で `npm run build` も実行される）。PRでは、追加・変更された `public/` の画像のうち500KBを超えるものを警告として表示する（失敗にはしない）。

### 10.3 Cloudflare Workers

- Next.jsをOpenNext（`@opennextjs/cloudflare`）でCloudflare Workers向けに変換する（設定は `open-next.config.ts` と `wrangler.toml`）
- Worker名は`digitart-hp-worker`。`www.digitart.jp` をWorkerのCustom Domainに設定する
- Node.js互換フラグ（`nodejs_compat`）を有効にする。OpenNextはEdge Runtimeに対応していないため、`export const runtime = "edge"` は使わない
- Workers BuildsのGit連携で、`main` へのマージ時にビルド・デプロイする。デプロイコマンドは `npm run deploy`（`opennextjs-cloudflare build && opennextjs-cloudflare deploy`）
- 本番のWorkerのWorkers Buildsでは「Enable Preview Builds」を無効にし、`main` 以外のブランチをビルドしない。本番のWorkerに `versions upload` や `wrangler preview` でデプロイされていないバージョンを作ると、`wrangler secret put` がエラー（10215）で失敗し、パスワードのローテーションが止まるため（`wrangler preview` で起きるかは未確認）
- 同じリポジトリのブランチからのPR（Dependabotを含む）は、GitHub Actionsでプレビュー用の別のWorker（`digitart-hp-worker-preview`。`wrangler.toml` の `[env.preview]`）にデプロイする。プレビュー用のWorkerには本番のsecretを設定しない（管理画面には誰もログインできない）。fork からのPRはデプロイしない
  - CI（`.github/workflows/ci.yml`）は、PRのときだけ、`opennextjs-cloudflare build` のあとに `opennextjs-cloudflare populateCache local` でビルド時に作ったページのキャッシュを `.open-next/assets` に入れ、`.open-next/` を成果物（`preview-build`、保存1日）として保存する。このジョブにはCloudflareのAPIトークンを渡さない
  - `.github/workflows/preview-deploy.yml` は、CIの完了を `workflow_run` で受けて動く（定義は常に `main` のもの）。CIが成功し、PRが開いていて最新のコミットのときだけ、成果物と `main` の `wrangler.toml` ・`preview/` をリポジトリの外のディレクトリに置いてデプロイする。デプロイは2つのジョブに分ける。`bundle` ジョブ（Environmentもシークレットもなし）は、`.github/wrangler` の wrangler で `wrangler deploy --config wrangler.toml --env preview --dry-run --outdir bundle` を実行してバンドル（`worker.js` の1ファイル）だけを作る。`deploy` ジョブ（Environment `preview`）は、そのバンドルを `wrangler deploy bundle/worker.js --no-bundle` でアップロードするだけで、ブランチの内容をesbuildで処理しない。esbuildはバンドルを作るときにimportをたどってファイルを読むため、ブランチのコードに `import x from "/proc/self/environ" with { type: "text" }` と書くと、そのプロセスの環境変数（APIトークンを含む）がバンドルに入ってしまう。そのため、バンドルを作る処理はトークンのないランナーで行う。Worker名・バインディング・入口（`preview/worker.ts`）は `main` の設定で決まるため、ブランチで `wrangler.toml` を書き換えても本番にはデプロイされず、認証も外せない。入口は、wrangler.toml の `alias` で `preview-app` という名前に付け替えた `.open-next/worker.js` を呼ぶ
  - `opennextjs-cloudflare deploy` は成果物の中の設定ファイル（`.open-next/.build/open-next.config.edge.mjs`）を読み込んで実行するため、トークンのあるジョブでは使わない。また、`--config` を指定せず `next.config.*` と `open-next.config.*` のあるディレクトリで `wrangler deploy` を実行すると、wrangler が `opennextjs-cloudflare deploy` に処理を回すため、`--config` と `OPEN_NEXT_DEPLOY=true` を付ける
  - デプロイの結果（コミット・時刻・URL）は、PRごとに1つのコメントを書き換えて知らせる。コメントは別の `comment` ジョブ（`pull-requests: write` だけを持つ）が書き、バンドルの作成やデプロイに失敗したときも、その旨を知らせる。トークンのある `deploy` ジョブには、書き込みの権限を持たせない
  - Cloudflare Workers Buildsは本番の Worker だけに使い、プレビューには使わない。Workers Buildsはビルドのコンテナでアカウント全体のAPIトークンを使ってデプロイするため、レビュー前のブランチのコードからトークンを使えるおそれがある（[Builds の設定](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/)）
  - `npm run deploy:preview` は、手元から手動でプレビュー用のWorkerにデプロイするときのコマンド（通常は使わない）
- プレビュー用のWorkerは、Basic認証（「8. セキュリティ要件」）で保護する。Cloudflare Access（Zero Trust）はFreeプランでも支払い情報の登録が必要で、会として支払い手段を持たないため使わない（支払い手段ができれば、Accessに移せる）。Workersが `X-Robots-Tag: noindex` を自動で付けるのはバージョンのPreview URLだけで、別のWorkerとして `workers.dev` にデプロイしたプレビューには付かず（推定）、`public/robots.txt` もすべてのクローラーを許可しているため、保護しないと未レビューのブランチを含むサイトの複製が検索エンジンに登録されるおそれがある
- デプロイは必ず `opennextjs-cloudflare deploy` で行う。ビルド時に作ったページのキャッシュをStatic Assetsに入れるのはこのコマンドで、`wrangler deploy` を直接使うと `/`・`/bylaws` が500、記事ページが404になる（実行時に `fs` でファイルを読めないため）。例外はブランチのプレビュー（`preview-deploy.yml`）で、CIの `populateCache local` で先にキャッシュを入れてから `wrangler deploy` する
- ISR（`revalidate`）は使わないため、キャッシュはビルド時に作ったページを読むだけの `staticAssetsIncrementalCache` を使う（KV・R2は不要）
- `public/` とビルドの成果物（`/_next/static/` など）はWorkerを通さずStatic Assetsから返す。例外はブランチのプレビューで、認証のために `run_worker_first = true` にし、入口の `preview/worker.ts` が認証のあとで `env.ASSETS` から返す
- `public/images/` の画像は `Cache-Control: public, max-age=86400, stale-while-revalidate=604800` で配信し、ブラウザとエッジにキャッシュさせる（`public/_headers`。静的ファイルはWorkerを通らず、`next.config.ts` の `headers()` が効かないため）。同じファイル名のまま画像を差し替えると、最大1日は古い画像が表示されることがある
- `/_next/static/` のビルド成果物は、`public/_headers` で `Cache-Control: public, max-age=31536000, immutable` を指定する（ファイル名に内容のハッシュが入るため）。Workers の Static Assets では、指定しないと既定の `max-age=0, must-revalidate` になり、読み込みのたびに再検証が走る
- デプロイ先の環境変数に管理用秘密情報を設定する（「9. 環境変数・外部サービス」）
- GitHub APIを使う投稿機能は、デプロイ環境のServer Actionから外部通信できることを前提とする

## 11. 運用・更新規約

- 公開文言、イベント、作品、沿革、役員、統計を変更した場合は、対応するページ実装と本書の対象箇所を確認する
- ニュース追加は管理画面からPull Requestを作成し、レビュー・マージ後に公開する
- 記事のslugは既存記事と重複させない
- イベント追加・変更時は`content/events.json`を更新する
- サイト全体の名称、SNS、ナビゲーション変更時は`lib/constants.ts`と本書を更新する
- ルート追加時はナビゲーション（`NAV_LINKS`。サイトマップとパンくずにも反映される）、フッター、本書を更新する。ナビゲーションに載せないページは、サイトマップの `unlistedPages` と、パンくずの名前（`app/(site)/layout.tsx` の `getPageTitles()`）にも加える
- 環境変数追加・変更時はデプロイ設定と本書の一覧を更新する
- 外部リンク変更時は、公開ページ、定数、JSON-LD、本文中のリンクを横断して確認する
- 仕様と実装の差分を見つけた場合は、修正または「既知の制約」に記録する

## 12. 既知の制約と今後の検討事項

- ニュース、イベント、作品、統計の多くはCMSやDBではなくソースコード・ファイルで管理する
- イベントの入力値には将来日付や「未定」を含むため、表示時の年月・開催状態の扱いを運用で確認する
- 管理画面の認証は共有パスワード方式であり、個人単位のアカウント・権限管理は行わない
- 投稿の公開はPull Requestのマージと再ビルドに依存するため、即時公開ではない
- ページのHTMLはOpenNextのキャッシュから `Cache-Control: s-maxage=31536000, stale-while-revalidate=2592000` で返る。再デプロイ後に古いページが残らないかは、移行時（#247）に確認する
- Workers Freeプランで運用する。CPU時間の上限は1リクエストあたり10msで、公開ページ（キャッシュから返る）は概ね収まるが、管理画面のリクエスト（ログイン・エディタの表示・投稿）は数十〜数百msかかる。ときどき超える程度なら許容されるが、超え続けると Error 1102 で打ち切られる（[Workers Limits](https://developers.cloudflare.com/workers/platform/limits/#cpu-time)）。ダッシュボードで `exceededCpu`（Exceeded CPU Time Limits）を確認し、投稿が失敗するようならWorkers Paidへの切り替えを検討する
- ブランチのプレビューは1つのWorker（`digitart-hp-worker-preview`）を共有するため、URLは1つで、最後にデプロイしたPR（Dependabotの更新を含む）の内容で上書きされる。Pagesのように、PRごとのプレビューURLは作られない。記事のPRが同時に複数あると、別のブランチの内容を見てしまうおそれがあるため、開いたときに確認したい記事が表示されるかを確かめる。また、プレビュー用のWorkerにはsecretがないため、プレビューで管理画面からの投稿は確認できない（`npm run preview` で確認する）
- プレビュー用のWorkerの `WORKER_SELF_REFERENCE`（OpenNextが自分自身を呼ぶためのサービスバインディング）の呼び出しも、入口の `preview/worker.ts` を通るため、`Authorization` がなく401になる。OpenNextがこれを使うのはISRの再検証（`res.revalidate()`・再検証のキュー）だけで、このサイトはISRを使っていないので、今は影響がない。ISRを入れるときは、入口で自分自身からの呼び出しを通す方法を見直す
- プレビューのBasic認証のパスワードは全員で共有するため、人ごとには外せない（抜けたメンバーは、次のローテーションまで見られる）。また、`PREVIEW_PASSWORD` はブランチのコードと同じWorkerのenvにあるため、ブランチのコードからは読める（得られるのはプレビューを見る権限だけ）
- プレビューの `bundle` ジョブは、ブランチの内容をesbuildで処理するため、そのランナーの中のファイルや環境変数をバンドルに取り込まれる余地がある。このジョブにはシークレットを渡さず、`GITHUB_TOKEN` の権限も読み取りだけにしている。バンドルに `worker.js` 以外のモジュール（wasmなど）ができたときは、`--no-bundle` で扱えないのでジョブを失敗させる
- `preview-deploy.yml` の `concurrency` は、同じグループで待てる実行が1つだけなので、待っている間に別のPRの実行が来ると、待っていた方は取り消される（そのPRのプレビューのコメントは更新されない）。URLは共有で、最後にデプロイしたPRの内容になるため、実害は小さい
- `workflow_run` で起動したワークフローに、Dependabot のPRの場合もEnvironmentのシークレットが渡るかは、ドキュメントで確認できていない（推定）。渡らない場合、Dependabot のPRのプレビューはデプロイに失敗する
- `.github/wrangler` の wrangler はルートの wrangler とバージョンをそろえていない（Dependabot が毎月更新する）。ローカルの Workers ランタイムが対応する互換日付が古いため、`.github/wrangler` の wrangler で `wrangler dev` を起動できないことがあるが、デプロイはリモートのランタイムで動くので影響はない
- 本番のWorkerで `wrangler versions upload`（`opennextjs-cloudflare upload`）を使うと、パスワードのローテーションが失敗するようになる（上の10.3節）。使う場合は、すぐにそのバージョンを `wrangler versions deploy` するか、ローテーションの方法を見直す
- `lib/adminSession.ts` のコメントは、Edge Runtimeで動かすためにWeb Cryptoを使うと説明しているが、Workersへの移行後は管理画面もNode.js互換の環境で動く（Web CryptoはNode.jsでも使えるので動作に影響はない）
- 画面の幅に合わせた大きさの画像の配信（`next/image` とCloudflare Images）は行っておらず、スマートフォンにもPCと同じ画像を配信する。導入するかは、料金と効果を確認して判断する（#143）
- ニュース投稿画面は画像をBase64としてServer Actionへ渡すため、画像サイズ・リクエストサイズの上限に注意する
- 公開ページの記事のリンクカードのOGPはビルドのときにしか取得しないため、リンク先のタイトルや画像が変わっても、次にデプロイするまで古いままになる。また、管理画面のプレビューと公開後のページでは取得する環境（Workersとビルドのランナー）が違うため、リンク先によっては片方でだけカードにならないことがある
- `app/api` に公開APIはないため、外部からのイベント取得や会員情報更新が必要になった場合はAPI設計を別途定義する
- 統計値は `features/stats/data.ts` の定数であり、更新日時と集計根拠（ページ末尾の注記 `STATS_NOTES`）を合わせて更新する必要がある。見出し・リード文の「過半数が1・2年生」「理工・社情が多め」「100人を超える」などの文言は数値から作っていないため、構成比やメンバー数が大きく変わったときは文言も見直す
- 活動データの注記には、メンバー数・活動回数の集計の定義（例：どこまでをメンバーと数えるか）を書いていない。定義を決めたら注記に追記する
- `/about` の団体概要のメンバー数（と基準の年月）・定例活動は、`features/stats/data.ts`・`features/events/data.ts` と同じ値を `features/about/data.ts` にも書いている（機能をまたぐ import ができないため）。年間行事のページ上部のメンバー数・創立年（`features/events/data.ts` の `HERO_FACTS`）や、団体の歩みの見出しと末尾の文に使う設立時・現在のメンバー数（`features/history/data.ts` の `MEMBER_COUNT`）も同じ。作品紹介の相模原祭2026の展示作品（`features/works/data.ts`）も、`content/sagamihara-fes-2026.json` と同じ内容を書いている。どれかを更新するときはそろえる。複数の機能で使う値を `lib/constants.ts` に移して共有することを検討する
- 青山強化宣言のページ（`features/aoyama/data.ts`）の相模原での実績（メンバー数・対面の回数・Discord のやりとり）と相模原の活動日は `features/stats/data.ts`・`features/events/data.ts` と、紹介する作品は `features/works/data.ts` と同じ値を書いている。どれかを更新するときはそろえる
- 青山強化宣言のページの入会のボタンは、所属（`?d=`）を仮入会フォームに引き継ぐが、AuthWebApp はまだ `d` を受け取っておらず、記録も所属の入力済みもしていない。デザイン案の「所属は入力済み」は実装していない
- 青山強化宣言のページの街並みのイラスト（`campus.svg`・`campus-wide.svg`）は、PLATEAU の2025年度のデータを手元で一度だけ変換したもので、自動では更新されない。建物は輪郭と1つの高さだけの形で、段差のある建物の高さは実際と異なることがあり、土地の高低差と小さな建物は省いている。建物の建て替えや構内の区分の変更があったときは、作り直す
- 青山強化宣言のページの先輩紹介は、本人のアイコンがまだない先輩には、共通の仮の顔のイラストを表示している。まだ寄稿してもらっていない一言は「未寄稿」と仮置きしている（`features/aoyama/data.ts` の `SENPAI`）。「あなたは、どちら？」の所属ごとの先輩の一言も仮の文面なので、画面に表示していない（同じファイルの `DOOR_VOICES` の `provisional`）。確認と寄稿がそろったら差し替える。デザイン案にあった活動の写真（顔が写らないもの）、ヒーロー（スマホ幅ではヒーローの直後）のお知らせ（青山強化宣言の記事）、最終更新日は、内容がそろってから追加する
- 青山強化宣言のページの立ち上げメンバーの募集は、デザイン案では専用のページ（`/join/founding`）に申し込む想定だが、まだないので問い合わせフォームにリンクしている
- 画面に表示するパンくずリストは `/about`・`/about/events`・`/about/works`・`/about/history`・`/about/data` にだけあり、表記（「ホーム / Digitart について」）も構造化データ（`NAV_LINKS` から作る「Home / About」）と違う。表記をそろえるか、About 配下のページにも付けるかは今後検討する
- 年間行事のページの「新歓の情報を見る」は、その年度の新歓予定のお知らせ（現在は `/news/2026-03-26-welcomeschedule`）にリンクしている。新しい年度の告知を出したら `features/events/data.ts` のリンク先を差し替える。ページ上部の「年間行事 11件」は、例年の行事の一覧（`ANNUAL_EVENTS`）の件数で、活動データの「イベント 11件」（2025年度の実績）とは別に数えている。一覧に行事を足すと、2つの数値が食い違うことがある

## 13. 変更時チェックリスト

- [ ] 対応するApp Routerのページまたはコンポーネントを更新した
- [ ] 必要な画像・Markdown・JSONを追加または更新した
- [ ] ナビゲーション、フッター、サイトマップへの影響を確認した
- [ ] メタデータ、JSON-LD、外部リンクへの影響を確認した
- [ ] モバイル表示と管理画面認証への影響を確認した
- [ ] `npm run lint`・`npm run typecheck`・`npm test` を実行した
- [ ] `npm run build` を実行した
- [ ] 本書の該当箇所を更新した