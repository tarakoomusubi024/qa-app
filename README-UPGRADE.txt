qa-app 発展機能一括版
===================
既存の qa-app の app.js / routes / views / public/stylesheets/style.css / prisma/schema.prisma を差し替えます。
.env、package.json、package-lock.json、bin/www、prisma/migrations、prisma.config.js は同梱・上書きしません。
先にプロジェクトのバックアップを取ってください。

1. npm install express-session bcryptjs connect-pg-simple express-rate-limit pg dotenv
2. .env に SESSION_SECRET を追加（例ではなく、node の crypto で生成）
3. npx prisma migrate dev --name advanced_features
   reset や既存データ削除の確認が出たら NO。既存環境の差異を確認してください。
4. npx prisma generate
5. PORT=3001 npm start
6. http://localhost:3001

旧投稿の userId は null (本人を確定できないため、閲覧のみ)。
新規登録後にログインし、新しいテスト質問と回答を投稿してください。
既存投稿を誰かに自動的に割り当てることはありません。
投稿者名・回答者名はログイン中のユーザー名を表示・保存します。基本採点の登録対象はその名前です。

A 新規登録、ログイン、ログアウト、bcryptハッシュ、DBセッション
B サーバー側の所有者確認: update/delete/deleteAnswer
C 質問者が bestAnswerId を一つ保存、再クリックで解除
D Like 複合主キーで重複禁止、upsert/deleteMany
E search.js の where と orderBy answers _count
F answer.js で回答・通知を transaction で保存、notifications で既読未読
G resolve.js で resolved true/false を切替、一覧と詳細に表示

動作確認は必ず2アカウントで:
Aが質問、Bが回答 → Aの通知、既読/未読、Aがベスト回答を選択、Aが解決・再開、
Bが質問編集/削除できないこと、AがBの回答を削除できないこと、
いいね重複なし・取消、検索絞込・回答数順、質問削除時に回答も消えること。
本番は HTTPS と SESSION_SECRET、DATABASE_URL、必要に応じて TRUST_PROXY=1 (直前に信頼できるプロキシが1つの場合) を環境変数で設定。
NODE_ENV=production のときは HTTPS Cookie が必須。Prisma migration は本番で npx prisma migrate deploy。
.env は Git に登録しない。実名や本物のパスワードはテストに使わない。
今回の実装は課題用途の構成で、本番公開前には依存パッケージの監査と実環境での検証が必要です。
