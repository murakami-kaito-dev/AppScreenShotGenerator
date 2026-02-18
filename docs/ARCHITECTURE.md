# アーキテクチャドキュメント

## 1. アーキテクチャ概要

本プロジェクトは **Clean Architecture + MVVM** パターンを採用している。

- **Clean Architecture**: レイヤ分離によりUIとビジネスロジック・外部I/Oを明確に分離
- **MVVM**: React HooksをViewModelとして活用し、UIコンポーネントをステートレスに保つ

### レイヤ依存の方向
```
UI → ViewModel → UseCase → Infrastructure
                    ↓
                  Domain
```

- 上位レイヤは下位レイヤに依存する（逆は不可）
- Domain層はどのレイヤにも依存しない（純粋）
- Infrastructure層はDomain層の型を利用する

---

## 2. レイヤ詳細

### Domain層（`src/domain/`）
純粋なビジネスルール。副作用なし、外部依存なし。

| ディレクトリ | ファイル | 責務 |
|------------|---------|------|
| `model/` | `EditorState.ts` | アプリケーション状態の型定義（template, screenshot, mockImage, warnings, errors, isLoading） |
| `template/` | `Template.ts` | テンプレート構造の型定義（canvasSize, background, deviceMock, screenSlot） |
| `template/` | `templateSchema.ts` | テンプレートJSONのパース・バリデーション |
| `constraints/` | `screenshotValidation.ts` | 画像バリデーションルール（PNG/JPEG判定、推奨サイズチェック） |

### UseCase層（`src/usecases/`）
ビジネスワークフローを表現する関数群。DomainとInfrastructureを組み合わせる。

| ファイル | 責務 |
|---------|------|
| `EditorUseCase.ts` | `setScreenshot(file)` — ファイル検証+画像読み込み |
|  | `saveProject(repo, state)` — IndexedDBへの保存 |
|  | `loadProject(repo, template)` — IndexedDBからの復元 |

### Infrastructure層（`src/infra/`）
ブラウザAPIへのアクセスを隔離。将来差し替え可能な実装。

| ディレクトリ | ファイル | 責務 |
|------------|---------|------|
| `assets/` | `ImageLoader.ts` | 画像ファイル/URLの読み込み、naturalWidth/Height取得 |
| `render/` | `CanvasRenderer.ts` | Canvas 2Dによる描画（背景→スクショ→デバイスフレーム） |
| `render/` | `containFit.ts` | アスペクト比を維持したcontainフィット計算 |
| `export/` | `PngExporter.ts` | canvas.toBlob()によるPNGダウンロード |
| `storage/` | `ProjectRepository.ts` | リポジトリインターフェース |
| `storage/` | `IndexedDbProjectRepository.ts` | IndexedDB実装（idbライブラリ使用） |

### ViewModel層（`src/viewmodel/`）
React HooksによるMVVMパターンの橋渡し。

| ファイル | 責務 |
|---------|------|
| `useEditorViewModel.ts` | 状態初期化、canvasRef管理、イベントハンドラ提供、副作用（初期化・再描画）管理 |

**公開インターフェース:**
- `state: EditorState` — 現在の状態（読み取り専用）
- `canvasRef` — Canvas要素への参照
- `handleSetScreenshot(file: File)` — スクショアップロード処理
- `handleExportPng()` — PNGダウンロード処理

### UI層（`src/ui/`）
Reactコンポーネント。表示とユーザー入力のみ。ビジネスロジック禁止。

| ディレクトリ | ファイル | 責務 |
|------------|---------|------|
| `pages/` | `EditorPage.tsx` | メインページレイアウト。全コンポーネントを統合 |
| `components/` | `ImageUploader.tsx` | ドラッグ&ドロップ対応の画像アップロード |
| `components/` | `CanvasPreview.tsx` | Canvas描画結果の表示 |
| `components/` | `DownloadButton.tsx` | PNGエクスポートボタン |
| `components/` | `WarningBanner.tsx` | 警告・エラーメッセージ表示 |

---

## 3. コンポーネント階層

```
RootLayout (src/app/layout.tsx)
└── HomePage (src/app/page.tsx)
    └── EditorPage (src/ui/pages/EditorPage.tsx) ← "use client"
        ├── ImageUploader
        ├── WarningBanner (error)
        ├── WarningBanner (warning)
        ├── CanvasPreview
        └── DownloadButton
```

すべてのコンポーネントは `useEditorViewModel()` フックから状態とハンドラを受け取る。

---

## 4. データフロー

### 初期化フロー
```
1. useEditorViewModel 初期化
2. テンプレートJSON読み込み（fetch）
3. デバイスモック画像プリロード（ImageLoader）
4. IndexedDBから前回データ復元（loadProject）
5. 状態更新 → Canvas描画
```

### スクショアップロードフロー
```
1. ImageUploader → handleSetScreenshot(file)
2. EditorUseCase.setScreenshot()
   ├── ファイル形式バリデーション（PNG/JPEG）
   ├── ImageLoader で画像読み込み
   └── サイズバリデーション（推奨サイズチェック）
3. 状態更新（screenshot, warnings/errors）
4. useEffect → Canvas再描画
5. IndexedDBへ自動保存
```

### PNG出力フロー
```
1. DownloadButton → handleExportPng()
2. PngExporter.exportPng(canvas)
   ├── canvas.toBlob() でBlob生成
   └── ブラウザダウンロード実行
3. ファイル名: appstore_screenshot.png
```

### Canvas描画順序
```
1. 背景色塗りつぶし（template.background.color）
2. スクショ画像（screenSlot位置にcontainフィット）
3. デバイスフレーム画像（最前面にオーバーレイ）
```

---

## 5. データ永続化

### IndexedDB構成
| 項目 | 値 |
|-----|-----|
| DB名 | `app-screenshot-generator` |
| バージョン | 1 |
| ストア名 | `projects` |
| キー | `default` |

### 保存データ
```typescript
{
  id: string;           // プロジェクトキー（"default"）
  templateId: string;   // 選択テンプレートID
  screenshotBlob: Blob; // アップロード画像
}
```

### 保存タイミング
- スクショアップロード時に自動保存（autosave）

---

## 6. テンプレートシステム

### テンプレートJSON構造（`src/templates/`）
```json
{
  "id": "basic_center_6_5",
  "name": "ベーシック（中央・6.5インチ）",
  "canvasSize": { "width": 1284, "height": 2778 },
  "background": { "color": "#1E3A5F" },
  "deviceMock": {
    "src": "/mock/iphone_frame.svg",
    "x": 92, "y": 189,
    "w": 1100, "h": 2400
  },
  "screenSlot": {
    "x": 138, "y": 238,
    "w": 1008, "h": 2302
  }
}
```

### MVP制約
- テンプレート: 1種類（iPhone 6.5インチ縦）
- 出力サイズ: 1284 x 2778 px 固定
- テキスト編集: なし
- 回転: 0度固定

---

## 7. 技術的な設計判断

| 判断 | 理由 |
|-----|------|
| Canvas 2D（WebGLではなく） | MVPの描画要件にはシンプルな2Dで十分 |
| IndexedDB（localStorageではなく） | Blobを直接保存可能。容量制限も緩い |
| idbライブラリ | IndexedDBのPromiseラッパー。軽量で使いやすい |
| containフィット | アスペクト比を崩さず、任意サイズの入力に対応 |
| autosave | ユーザー操作を減らし、UXを向上 |
| JSON テンプレート | 将来の複数テンプレート対応を容易にする |

---

## 8. 将来の拡張ポイント

以下はMVPには含まれないが、アーキテクチャ上拡張可能な機能：

- テキスト入力・編集機能
- テンプレート複数種類対応
- 端末モック回転（rotationDeg）
- 複数デバイスサイズ（6.7 / 5.5 inch等）
- 複数枚管理・ZIP一括ダウンロード
- ローカライズ（多言語対応）
- 背景色カスタマイズ
- ブランド機能（カラー・ロゴ保存）
