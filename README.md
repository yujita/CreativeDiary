# CreativeDiary

AIチャット（ChatGPT GPTs等）から学習内容をNotionに自動記録するWebhookシステム。

## 概要

```
AIチャット → GAS Webhook → Notion
                              ├── CreativeDiaryDetails (ページ): 記事本文
                              └── CreativeDiary (データベース): 管理レコード
```

## 機能

- Markdown → Notionブロック変換（見出し、リスト、コードブロック、太字、斜体、インラインコード）
- コード言語の自動エイリアス変換（`ts`→`typescript`等）
- 重要度の★表示変換（1-5 → ★★★☆☆）
- タイトルへの記事リンク埋め込み
- GPTs Actions対応

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. Notion設定

#### 2.1 Integrationの作成
1. [Notion Integrations](https://www.notion.so/my-integrations) にアクセス
2. 「New integration」をクリック
3. 名前を入力し、「Submit」
4. 「Internal Integration Secret」をコピー（`ntn_`で始まる）

#### 2.2 Notionページ/データベースの準備

以下の構造を作成:

```
親ページ
├── CreativeDiaryDetails (ページ) ← 記事本文を子ページとして格納
└── CreativeDiary (データベース) ← 管理レコード
```

**CreativeDiary データベースのプロパティ:**

| プロパティ名 | 種類 | 備考 |
|-------------|------|------|
| タイトル | タイトル | リンク埋め込み |
| 要約 | テキスト | 50文字程度 |
| 重要度 | テキスト | ★表示 |
| タグ | マルチセレクト | 自動生成 |
| 記事リンク | URL | バックアップ用 |

#### 2.3 Integrationを接続
1. CreativeDiaryDetails（ページ）を開く
2. 右上「...」→「コネクト」→ 作成したIntegrationを選択
3. CreativeDiary（データベース）も同様に接続

#### 2.4 IDの取得
各ページ/データベースのURLからIDを取得:
```
https://www.notion.so/CreativeDiaryDetails-2e260d67c71580508d14c9265ddb7332
                                          ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
                                          これがID
```

### 3. clasp設定

#### 3.1 claspログイン
```bash
npx clasp login
```

#### 3.2 GASプロジェクト作成
```bash
npx clasp create --title "CreativeDiary"
```

### 4. ビルド & デプロイ

```bash
# ビルド
npm run build

# GASにプッシュ
npx clasp push

# Webアプリとしてデプロイ
npx clasp deploy
```

### 5. GAS Script Properties設定

1. `npx clasp open` でGASエディタを開く
2. 「プロジェクトの設定」→「スクリプト プロパティ」
3. 以下を追加:

| プロパティ | 値 |
|-----------|-----|
| `NOTION_TOKEN` | Notion Integration Token（`ntn_...`） |
| `CREATIVE_DIARY_PAGE_ID` | CreativeDiaryDetailsのID |
| `CREATIVE_DIARY_DETAILS_DB_ID` | CreativeDiaryのID |
| `WEBHOOK_SECRET` | 任意のシークレット文字列 |

### 6. Webアプリの公開設定

1. GASエディタで「デプロイ」→「新しいデプロイ」
2. 種類：「ウェブアプリ」
3. 実行者：「自分」
4. アクセス権限：「全員」
5. デプロイURLをコピー

## 使い方

### curlでテスト

```bash
curl -X POST "https://script.google.com/macros/s/DEPLOY_ID/exec?secret=YOUR_SECRET" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "TypeScript入門",
    "body": "# TypeScript入門\n\nTypeScriptはJavaScriptに型を追加した言語です。\n\n## メリット\n\n- 型安全性\n- IDEサポート",
    "summary": "TypeScriptの基本と型システムのメリット",
    "importance": 4,
    "tags": ["TypeScript", "プログラミング"]
  }'
```

### GPTs Actionsとして使用

1. GPTsの設定画面で「Create new action」
2. `gpts-action-schema.json` の内容をスキーマとして貼り付け
3. GPTのInstructionsに以下を追加:

```
## CreativeDiary記録機能

ユーザーとの会話で学習内容や有用な情報が出てきた場合、CreativeDiary APIを使って記録できます。

記録する際は以下の形式で送信してください：
- title: 内容を端的に表すタイトル
- body: Markdown形式の本文（見出し、リスト、コードブロック使用可）
- summary: 50文字程度の要約
- importance: 重要度1-5（5が最重要）
- tags: 関連するタグの配列

secretパラメータには「YOUR_WEBHOOK_SECRET」を使用してください。

ユーザーが「記録して」「保存して」「ダイアリーに追加」などと言った場合に実行します。
```

## API仕様

### エンドポイント

```
POST /exec?secret=<WEBHOOK_SECRET>
```

### リクエスト

```json
{
  "title": "記事タイトル",
  "body": "# Markdown本文\n\n内容...",
  "summary": "50文字程度の要約",
  "importance": 3,
  "tags": ["タグ1", "タグ2"]
}
```

| フィールド | 型 | 必須 | 説明 |
|-----------|-----|------|------|
| title | string | Yes | 記事タイトル（日付は自動付与） |
| body | string | Yes | Markdown形式の本文 |
| summary | string | Yes | 要約（50文字推奨） |
| importance | number | Yes | 重要度 1-5 |
| tags | string[] | Yes | タグ配列 |

### レスポンス

**成功時:**
```json
{
  "ok": true,
  "result": {
    "articlePageId": "xxx-xxx-xxx",
    "articlePageUrl": "https://www.notion.so/xxx",
    "databaseRecordId": "yyy-yyy-yyy"
  }
}
```

**失敗時:**
```json
{
  "ok": false,
  "error": "エラーメッセージ"
}
```

## 対応Markdown記法

| 記法 | Notionブロック |
|------|---------------|
| `# 見出し` | Heading 1 |
| `## 見出し` | Heading 2 |
| `### 見出し` | Heading 3 |
| `- リスト` | Bulleted list |
| `1. リスト` | Numbered list |
| ` ```lang ``` ` | Code block |
| `**太字**` | Bold |
| `*斜体*` | Italic |
| `` `コード` `` | Inline code |

### 言語エイリアス

コードブロックの言語指定は自動変換されます:

| 入力 | 変換後 |
|------|--------|
| ts | typescript |
| js | javascript |
| py | python |
| rb | ruby |
| sh, bash | shell |
| yml | yaml |
| md | markdown |

## プロジェクト構成

```
CreativeDiary/
├── src/
│   ├── main.ts                    # Webhookエントリポイント
│   ├── types/
│   │   ├── webhook.ts             # リクエスト/レスポンス型
│   │   ├── notion.ts              # Notion API型
│   │   └── index.ts
│   ├── services/
│   │   ├── notion-client.ts       # Notion API呼び出し
│   │   ├── page-creator.ts        # 記事ページ作成
│   │   ├── database-record.ts     # DBレコード作成
│   │   ├── markdown-converter.ts  # Markdown変換
│   │   └── index.ts
│   ├── utils/
│   │   ├── date-utils.ts          # 日付処理
│   │   ├── importance-converter.ts # ★変換
│   │   ├── text-splitter.ts       # テキスト分割
│   │   └── index.ts
│   └── config/
│       └── environment.ts         # 環境変数
├── dist/                          # ビルド出力
├── gpts-action-schema.json        # GPTs Actions設定
├── package.json
├── tsconfig.json
├── esbuild.config.js
└── .clasp.json
```

## 開発

```bash
# ビルド
npm run build

# ウォッチモード
npm run watch

# 型チェック
npm run typecheck

# GASにプッシュ
npx clasp push

# GASエディタを開く
npx clasp open
```

## ライセンス

MIT
