# App Screenshot Generator

iOSアプリのApp Store Connect提出用スクリーンショット画像を、ブラウザだけで生成できるWebアプリです。

## 機能

- スクリーンショット画像のアップロード（ドラッグ&ドロップ対応）
- デバイスフレーム付きの紹介画像をリアルタイムプレビュー
- App Store Connect対応サイズ（1284 x 2778 px）のPNGダウンロード
- ブラウザ内に自動保存（IndexedDB）、再訪問時に復元

## 技術スタック

- [Next.js](https://nextjs.org/) 16 (App Router)
- [React](https://react.dev/) 19
- [TypeScript](https://www.typescriptlang.org/) 5
- [Tailwind CSS](https://tailwindcss.com/) 4
- Canvas 2D API
- IndexedDB（[idb](https://github.com/nicehash/idb)）

## セットアップ

### 前提条件

- Node.js 18以上
- npm

### インストール

```bash
git clone <repository-url>
cd AppScreenShotGenerator
npm install
```

### 開発サーバー起動

```bash
npm run dev
```

ブラウザで http://localhost:3000 を開く。

### その他のコマンド

```bash
npm run build    # プロダクションビルド
npm start        # プロダクションサーバー起動
npm run lint     # ESLint実行
```

## プロジェクト構成

```
src/
  app/            # Next.js App Router（ルーティング・レイアウト）
  ui/             # Reactコンポーネント
    pages/        #   ページコンポーネント
    components/   #   UIパーツ
  viewmodel/      # カスタムHooks（状態管理）
  usecases/       # ビジネスロジック
  infra/          # 外部I/O（Canvas, IndexedDB, ファイル操作）
  domain/         # ドメインモデル・バリデーション
  templates/      # テンプレートJSON定義
public/
  mock/           # デバイスフレーム画像
docs/             # ドキュメント
```

アーキテクチャの詳細は [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) を参照。

## 使い方

1. ブラウザで http://localhost:3000 を開く
2. スクリーンショット画像をアップロード（PNG/JPEG）
3. プレビューを確認
4. 「PNGダウンロード」ボタンで画像を保存

## 対応フォーマット

- **入力**: PNG, JPEG（任意サイズ、推奨 1284 x 2778）
- **出力**: PNG（1284 x 2778 px）

## ライセンス

Private
