# iOSアプリ紹介画像メーカー（Web）MVP 実装まとめ（Claude Code用）

## 0. ゴール（MVP）
ブラウザ完結（サーバなし）で、ユーザーが
- スクショ画像をアップロード
- テンプレートを選ぶ

するだけで、**App Store Connectに提出可能なPNG（1枚）**を生成・ダウンロードできる。

**MVPではテキスト編集機能は提供しない。**
画像の配置・合成に集中し、「レイアウトに写真をはめるだけ」のシンプルな体験とする。

---

## 1. 採用する開発アーキテクチャ

### 採用方針
**Clean Architecture寄り（レイヤ分離）＋ MVVM的責務分割（React Hooks）**

理由：
- 実務で非常に多い構成
- UI（React）とロジック（Canvas/IndexedDB）を明確に分離できる
- 将来の拡張（テンプレ追加・デバイス追加・テキスト機能追加）に強い
- MVCよりフロントエンドに自然

---

## 2. レイヤ構成と責務

### Domain（純粋ロジック・副作用なし）
**役割：ルール・制約・データ構造**

- Template定義（JSON構造・型）
- スクショ画像のバリデーション
  - 画像ファイルとして読み込み可能か
  - 推奨サイズと異なる場合は警告表示（アップロード自体は許可する）
- Export仕様（PNGのみ）

※ DOM / Canvas / IndexedDB には一切触らない

---

### UseCase（アプリの操作手順）
**役割：ユーザー操作を「手順」として表現**

- `loadProject()`
- `saveProject()`
- `setScreenshot(file)`
  - ImageLoader → バリデーション → State更新
- `renderPreview()`
  - Canvas描画要求
- `exportPng()`
  - Canvas描画 → Blob生成 → ダウンロード

※ Domain と Infrastructure を組み合わせる層

---

### Infrastructure（外部I/O）
**役割：ブラウザAPI・外部依存を隔離**

- IndexedDB Repository
  - Projectの保存・復元
- ImageLoader
  - `naturalWidth / naturalHeight` 取得
- CanvasRenderer
  - Canvas API (2D) による描画
- PngExporter
  - `canvas.toBlob()` → ダウンロード

※ 将来差し替え可能な実装

---

### UI（React）
**役割：見た目とユーザー入力のみ**

- フォーム（画像アップロード）
- プレビュー表示（Canvas）
- ボタン（PNGダウンロード）

ロジックは禁止：
- Canvas操作しない
- IndexedDB触らない
- 直接検証しない

---

### ViewModel（MVVM）
**役割：UIとUseCaseの橋渡し**

- `useEditorViewModel()`
  - state
  - command（setScreenshot / exportPng など）

UIは ViewModel の関数を呼ぶだけ。

---

## 3. ディレクトリ構成（推奨）

```txt
src/
  app/                         # Next.js routing
  ui/
    pages/
      EditorPage.tsx
    components/

  viewmodel/
    useEditorViewModel.ts

  domain/
    template/
      Template.ts
      templateSchema.ts
    constraints/
      screenshotValidation.ts
    model/
      EditorState.ts

  usecases/
    EditorUseCase.ts

  infra/
    storage/
      ProjectRepository.ts
      IndexedDbProjectRepository.ts
    render/
      CanvasRenderer.ts
    assets/
      ImageLoader.ts
    export/
      PngExporter.ts

  templates/
    basic_center_6_5.json
```

## 4. 権利・素材方針（端末ベゼル/モック画像）
- 端末フレーム（ベゼル）画像は、以下の方針で用意する：
  1) **商用利用OKの素材を購入/利用**（ライセンス明確なモック素材を採用）
  2) もし難しければ **オープン素材（商用可・再配布可）**のものを利用
- 端末モック画像（PNG）はアプリに同梱する（`/public/mock/` 等）。
- どの素材を採用したか、ライセンス情報はリポジトリに記録（README or LICENSE_NOTES.md）。

---

## 5. 対象範囲（最小）
### テンプレ
- **テンプレ：1種類のみ**
  - 端末モック表示 + 端末内にスクショ画像を反映
  - 端末の見た目（角度/影など）はテンプレ側で固定（ユーザー操作なし）
  - テキストエリアはMVPでは**なし**

### 出力（最初に作る対象）
- **出力サイズ：6.5inch（縦）固定**
- **キャンバスサイズ：1284 × 2778**
- 出力：PNG 1枚のみ（ZIP一括はやらない）

### 言語
- 日本語のみ（ローカライズ機能なし）

---

## 6. 入力制約（スクショ）
- アップロード可能な画像形式：PNG, JPEG
  - それ以外の形式はエラー表示して取り込まない
- 画像サイズの扱い：
  - **任意のサイズを受け入れる**（サイズ制限はしない）
  - 推奨サイズ（1284 × 2778）と異なる場合は警告を表示するが、アップロードは許可する
  - テンプレの `screenSlot` に **contain方式（アスペクト比を維持してフィット）** で描画する
- ユーザーには画像の拡大縮小、回転、トリム操作はさせない（UIを用意しない）

---

## 7. ステータスバー / ノッチ方針（テンプレと素材の整合）
### ステータスバー
- **モック端末側にはステータスバーは描かない**（端末フレーム画像に含めない/見えない前提）
- ユーザーには **ステータスバー有りのスクショを要求**する
  - ただし、ユーザーがステータスバー無しのスクショでも可（その場合はステータスバーが表示されないだけ）

### ノッチ / ダイナミックアイランド
- **テンプレの端末モック側にはノッチ/ダイナミックアイランドを表示する**（モック素材側で表現）
- ユーザーには **スクショをそのまま撮ったもの**を要求する
  - （一般的にスクショ自体にはノッチ/ダイナミックアイランド表現が載らない想定）
- MVPではトリム機能は提供しない（素材要求で解決）

---

## 8. レンダリング方式
- **Canvas API (2D) を利用**（WebGLは使わない）
- 描画順（固定）：
  1. 背景（単色）
  2. 端末モック画像（PNG）
  3. スクショ画像（`screenSlot` 位置に描画、contain方式）
- PNG書き出し：`canvas.toBlob()` を優先（メモリ/品質のため）
  - ダウンロードリンク生成して保存

---

## 9. テンプレ定義（JSON）
- テンプレはJSONで管理し、UIはテンプレ固定（1種）だが、実装は拡張しやすい形にする。

例：`/templates/basic_center_6_5.json`
- `canvasSize`: `{ "width": 1284, "height": 2778 }`
- `background`: `{ "color": "#FFFFFF" }`
- `deviceMock`: `{ "src": "/mock/iphone_6_5.png", "x": ..., "y": ..., "w": ..., "h": ... }`
- `screenSlot`: `{ "x": ..., "y": ..., "w": ..., "h": ... }`

※ `x,y,w,h` はデザインに合わせて決定。
※ `screenSlot` は `deviceMock` の画面領域に一致させる。
※ MVPでは回転（rotationDeg）は0度固定。将来対応可。

---

## 10. 保存・再編集（IndexedDB）
- 保存はローカルのみ。サーバは使わない。
- IndexedDBを採用して以下を保存し、再訪問時に復元できること：
  - `selectedTemplateId`（実質固定だが保持）
  - アップロード画像（Blobとして保存）
- UIには「保存」ボタンがなくても良い（編集の都度 autosave でもOK）

---

## 11. 画面（ページ構成）
### `/` エディタ（1画面で完結）
- 画像アップロード（D&D対応だと良い）
  - 推奨サイズと異なる場合は警告表示
- Canvasプレビュー
- 「PNGダウンロード」ボタン
- エラー表示（ファイル形式が不正など）

---

## 12. 受け入れ条件（Done定義）
- 画像をアップロードできる（PNG, JPEG）
- 推奨サイズ以外でも受け入れられ、contain方式で描画される
- 推奨サイズと異なる場合に警告が表示される
- Canvasプレビューが意図通りに表示される
- PNGを1枚ダウンロードできる（1284 × 2778）
- IndexedDBで保存され、リロード後も復元できる

---

## 13. 実装メモ（推奨）
- Next.js/Reactで実装
- Canvas描画処理は状態変更時に再描画でOK（MVPなので）
- 画像の読み込みはアップロード時に `Image()` でロードして `naturalWidth/naturalHeight` で判定
- IndexedDBは軽量ラッパー（例：idb）を使っても良い
- 画像のcontainフィット計算はユーティリティ関数として切り出す

---

## 14. 将来の拡張候補（MVPには含めない）
- テキスト入力・編集機能（見出し、サブテキスト、色/サイズ/太字）
- テンプレート複数種類対応（斜め端末、2枚跨ぎ等）
- 端末モックの回転（rotationDeg対応）
- 複数デバイスサイズ対応（6.7 / 5.5 inch等）
- 複数枚管理（5〜10枚セット作成、ZIP一括ダウンロード）
- ローカライズ（多言語テキスト差し替え）
- 背景色カスタマイズ
- ブランド機能（カラー・ロゴ保存）
