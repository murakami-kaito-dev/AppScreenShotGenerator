# iOSアプリ紹介画像メーカー（Web）MVP 実装まとめ（Claude Code用）

## 0. ゴール（MVP）
ブラウザ完結（サーバなし）で、ユーザーが
- 指定ピクセルのスクショ画像をアップロード
- 指定箇所にテキスト入力（最小編集）
するだけで、**App Store Connectに提出可能なPNG（1枚）**を生成・ダウンロードできる。

---

## 1. 採用する開発アーキテクチャ

### 採用方針
**Clean Architecture寄り（レイヤ分離）＋ MVVM的責務分割（React Hooks）**

理由：
- 実務で非常に多い構成
- UI（React）とロジック（Canvas/IndexedDB）を明確に分離できる
- 将来の拡張（テンプレ追加・デバイス追加・保存先変更）に強い
- MVCよりフロントエンドに自然

---

## 2. レイヤ構成と責務

### Domain（純粋ロジック・副作用なし）
**役割：ルール・制約・データ構造**

- Template定義（JSON構造・型）
- スクショ画像サイズ検証  
  - 1284 × 2778 px のみ許可
- テキスト制約  
  - 最大30文字
- Export仕様（PNGのみ）

※ DOM / Canvas / IndexedDB には一切触らない

---

### UseCase（アプリの操作手順）
**役割：ユーザー操作を「手順」として表現**

- `loadProject()`
- `saveProject()`
- `setScreenshot(file)`
  - ImageLoader → サイズ検証 → State更新
- `setText(text)`
- `setTextStyle(color, bold, size)`
- `renderPreview()`
  - フォントロード完了待ち → Canvas描画要求
- `exportPng()`
  - Canvas描画 → Blob生成 → ダウンロード

※ Domain と Infrastructure を組み合わせる層

---

### Infrastructure（外部I/O）
**役割：ブラウザAPI・外部依存を隔離**

- IndexedDB Repository
  - Projectの保存・復元
- FontLoader
  - `document.fonts.ready`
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

- フォーム（画像アップロード・テキスト入力）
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
  - command（setText / setScreenshot / exportPng など）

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
      screenshotSize.ts
      textLimit.ts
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
      FontLoader.ts
      ImageLoader.ts
    export/
      PngExporter.ts

  templates/
    basic_30_70_6_5.json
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
  - 上部30%：テキストエリア
  - 下部70%：端末モック表示 + 端末内にスクショ画像を反映
  - 端末は「斜め」等の見た目（回転/影など）はテンプレ側で固定（ユーザー操作なし）

### 出力（最初に作る対象）
- **出力サイズ：6.5inch（縦）固定**
- **キャンバスサイズ：1284 × 2778**
- 出力：PNG 1枚のみ（ZIP一括はやらない）

### 言語
- 日本語のみ（ローカライズ機能なし）

---

## 6. 入力制約（スクショ）
- アップロード可能なスクショ画像は **1284 × 2778（px）固定**のみ許可
  - それ以外はNG（UIで明確にエラー表示し、取り込まない）
- ユーザーには画像の拡大縮小、回転、トリム操作はさせない（UIを用意しない）
- 画像は「そのまま」テンプレの `screenSlot` に描画する（必要なら contain/cover どちらか固定で実装。ただし基本はサイズ一致前提）。

---

## 7. テキスト仕様（最小編集）
- テキストは最大 **30文字**（超えたら入力制限）
- 編集機能（最小）：
  - 文字色：単色（固定パレット：例 黒/白/グレー 等）
  - 太字切替：指定1箇所のみ（例：見出しのみ bold ON/OFF）
  - 文字サイズ：全テキスト共通で1つ（スライダー or セレクト）
- 装飾（影/縁取り/複数フォント/個別サイズ）はMVPではなし（余力があれば追加しても良いが、必須ではない）

---

## 8. フォント方針（Webフォント固定）
- **Webフォントを埋め込み**、ユーザー環境依存で見た目が変わらないようにする。
  - 例：Noto Sans JP 等（採用フォントは実装で決定）
- PNG生成時にフォントが未ロードだと別フォントで描画される問題があるため、
  - **フォント読み込み完了を待ってからCanvasに描画**する（必須）
  - 例：`document.fonts.ready` 等で同期する

---

## 9. ステータスバー / ノッチ方針（テンプレと素材の整合）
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

## 10. レンダリング方式
- **Canvas API (2D) を利用**（WebGLは使わない）
- 描画順（固定）：
  1. 背景（単色）
  2. 端末モック画像（PNG）
  3. スクショ画像（`screenSlot` 位置に描画）
  4. テキスト（上部テキスト領域に描画）
- PNG書き出し：`canvas.toBlob()` を優先（メモリ/品質のため）
  - ダウンロードリンク生成して保存

---

## 11. テンプレ定義（JSON）
- テンプレはJSONで管理し、UIはテンプレ固定（1種）だが、実装は拡張しやすい形にする。

例：`/templates/basic_30_70_6_5.json`
- `canvasSize`: `{ "width": 1284, "height": 2778 }`
- `background`: `{ "color": "#FFFFFF" }`
- `deviceMock`: `{ "src": "/mock/iphone_6_5.png", "x": ..., "y": ..., "w": ..., "h": ..., "rotationDeg": ... }`
- `screenSlot`: `{ "x": ..., "y": ..., "w": ..., "h": ..., "rotationDeg": ... }`
- `textArea`: `{ "x": ..., "y": ..., "w": ..., "h": ..., "align": "center", "lineHeight": ..., "maxChars": 30 }`
- `font`: `{ "family": "Noto Sans JP", "weightNormal": 400, "weightBold": 700, "baseSize": 56 }`

※ `x,y,w,h,rotationDeg` はデザインに合わせて決定。  
※ `screenSlot` と `deviceMock` の回転は一致させる（画面がフレームに収まるように）。

---

## 12. 保存・再編集（IndexedDB）
- 保存はローカルのみ。サーバは使わない。
- IndexedDBを採用して以下を保存し、再訪問時に復元できること：
  - `selectedTemplateId`（実質固定だが保持）
  - テキスト（見出し/サブ 等）
  - テキスト設定（color, bold, size）
  - アップロード画像（Blobとして保存 or DataURLではなくBlob推奨）
- UIには「保存」ボタンがなくても良い（編集の都度 autosave でもOK）

---

## 13. 画面（ページ構成）
### `/` エディタ（1画面で完結）
- 画像アップロード（D&D対応だと良い）
- テキスト入力（最大30文字、見た目で残り文字数表示）
- テキスト設定（色/太字/サイズ）
- Canvasプレビュー
- 「PNGダウンロード」ボタン
- エラー表示（画像サイズ不一致、未入力など）

（任意）`/howto`
- 入力画像は 1284×2778 のみ、などの注意事項を記載

---

## 14. 受け入れ条件（Done定義）
- 1284×2778の画像だけアップロードできる（それ以外はNG表示）
- テキスト入力と最小編集（色/太字/サイズ）ができる
- Canvasプレビューが意図通りに表示される
- PNGを1枚ダウンロードできる
- IndexedDBで保存され、リロード後も復元できる
- フォントが環境依存で崩れない（フォントロード完了後に描画していること）

---

## 15. 実装メモ（推奨）
- Next.js/Reactで実装
- Canvas描画処理は `useEffect` + `requestAnimationFrame` ではなく、状態変更時に再描画でOK（MVPなので）
- フォントロードは `await document.fonts.ready` などで担保
- 画像の寸法チェックはアップロード時に `Image()` でロードして `naturalWidth/naturalHeight` で判定
- IndexedDBは軽量ラッパー（例：idb）を使っても良い
