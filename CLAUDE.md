# CLAUDE.md - App Screenshot Generator

## プロジェクト概要
ブラウザ完結（サーバなし）のiOSアプリ紹介画像メーカー。
ユーザーがスクショをアップロードし、App Store Connect提出用のPNG（1284x2778）を生成・ダウンロードする。

## 技術スタック
- **フレームワーク**: Next.js 16 (App Router) + React 19 + TypeScript 5
- **スタイリング**: Tailwind CSS 4
- **ストレージ**: IndexedDB（idb ライブラリ）
- **描画**: Canvas 2D API
- **パッケージマネージャ**: npm

## コマンド
```bash
npm run dev      # 開発サーバー起動（localhost:3000）
npm run build    # プロダクションビルド
npm start        # プロダクションサーバー起動
npm run lint     # ESLint実行
```

## アーキテクチャ（Clean Architecture + MVVM）
```
UI (React Components)  ← 表示とユーザー入力のみ
  ↓
ViewModel (React Hooks) ← UIとUseCaseの橋渡し
  ↓
UseCase                 ← ビジネスワークフロー
  ↓
Infrastructure          ← ブラウザAPI（Canvas, IndexedDB, File API）
  ↓
Domain                  ← 純粋なビジネスルール・型定義（副作用なし）
```

## ディレクトリ構成
```
src/
  app/            # Next.js App Router（ルーティング・レイアウト）
  ui/             # Reactコンポーネント（pages/, components/）
  viewmodel/      # カスタムHooks（useEditorViewModel）
  usecases/       # ユースケース関数（EditorUseCase）
  infra/          # 外部I/O（storage/, render/, assets/, export/）
  domain/         # ドメインモデル・バリデーション（model/, template/, constraints/）
  templates/      # テンプレートJSON定義
public/
  mock/           # デバイスフレーム画像
docs/             # 要件ドキュメント
```

## 開発ルール

### レイヤ間の依存ルール
- **UI層**: ビジネスロジック禁止。Canvas操作・IndexedDB直接アクセスしない
- **ViewModel層**: UIとUseCaseの橋渡しのみ。React Hooksで状態管理
- **UseCase層**: DomainとInfrastructureを組み合わせる。React非依存
- **Infrastructure層**: ブラウザAPIへのアクセスを隔離。将来差し替え可能に
- **Domain層**: 純粋関数のみ。外部依存・副作用なし

### コーディング規約
- TypeScript strict mode有効
- パスエイリアス: `@/*` → `./src/*`
- コンポーネントは関数コンポーネント + Hooks
- 状態管理はuseState/useEffect（外部ライブラリ不使用）
- UIは日本語

### ファイル命名
- コンポーネント: PascalCase（例: `EditorPage.tsx`）
- Hooks: camelCase + `use`プレフィックス（例: `useEditorViewModel.ts`）
- ドメイン/ユースケース: PascalCase（例: `EditorUseCase.ts`）
- テンプレートJSON: snake_case（例: `basic_center_6_5.json`）

## 主要ファイル
| ファイル | 役割 |
|---------|------|
| `src/app/page.tsx` | エントリーポイント |
| `src/ui/pages/EditorPage.tsx` | メインエディタページ |
| `src/viewmodel/useEditorViewModel.ts` | 状態管理・イベントハンドラ |
| `src/usecases/EditorUseCase.ts` | ビジネスロジック |
| `src/domain/model/EditorState.ts` | アプリ状態の型定義 |
| `src/infra/render/CanvasRenderer.ts` | Canvas描画処理 |
| `src/infra/storage/IndexedDbProjectRepository.ts` | IndexedDB永続化 |

## ドキュメント更新ルール
機能追加・修正時は以下のドキュメントも更新すること：
- `CLAUDE.md` — 新しいコマンド、ディレクトリ、主要ファイルの追加時
- `docs/ARCHITECTURE.md` — アーキテクチャ変更、新レイヤ・モジュール追加時
- `README.md` — セットアップ手順や依存関係の変更時
