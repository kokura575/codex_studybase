# LLM Context Predict Extension

ローカルLLM（Gemini Nano via window.ai）を活用した文脈追従型予測変換Chrome拡張機能

## 概要

ブラウザ上のテキスト入力において、入力中のテキストの前後の文脈をローカルLLMが理解し、次に続く言葉をリアルタイムで予測・提案することで、執筆スピードと質の向上を図ります。

**プライバシー重視**: すべての処理はデバイス内で完結し、外部APIに依存しません。

## 動作要件

- **ブラウザ**: Chrome 122以降（Chromium系ブラウザ）
- **API**: window.ai (Gemini Nano) が利用可能であること
- **OS**: Windows, macOS, Linux

### window.aiの有効化方法

Chrome 122以降でも、window.aiはデフォルトで無効になっている場合があります。

1. Chrome Canary/Dev版を使用している場合:
   - `chrome://flags/#prompt-api-for-gemini-nano` を有効化
   - `chrome://flags/#optimization-guide-on-device-model` を有効化
   - ブラウザを再起動

2. モデルのダウンロード:
   - `chrome://components/` でOptimization Guideを確認
   - 必要に応じてダウンロード

## インストール方法

1. このリポジトリをダウンロード
2. Chromeで `chrome://extensions/` を開く
3. 「デベロッパーモード」を有効化
4. 「パッケージ化されていない拡張機能を読み込む」をクリック
5. `12_Chrome拡張_LLM文脈予測` フォルダを選択

## 使い方

### Phase 1（現在の実装）

1. 拡張機能をインストール
2. 任意のWebページのテキスト入力欄（textarea、input）に文字を入力
3. ブラウザのコンソール（F12）を開いて予測結果を確認

**例**:
```
入力: "今日の天気は"
コンソール出力: 📝 Prediction: "晴れです"
```

### Phase 2（予定）

- ゴーストテキスト（薄いグレーの予測テキスト）がカーソル位置に表示
- `Tab`キーで予測を確定
- `Esc`キーで予測をキャンセル

### Phase 3（予定）

- 前後の文脈を考慮した高精度な予測
- セッションメモリによる話題継続性の認識
- ドメイン適応（検索/文章執筆の自動判別）

## プロジェクト構成

```
12_Chrome拡張_LLM文脈予測/
├── manifest.json           # 拡張機能の設定
├── src/
│   ├── background.js       # Background Service Worker
│   ├── content.js          # Content Script（メイン機能）
│   └── styles/
│       └── ghost-text.css  # （Phase 2で実装予定）
├── icons/                  # アイコン画像
└── popup.html              # ポップアップUI
```

## 開発ロードマップ

- [x] **Phase 1**: プロトタイプ（window.ai連携、コンソール出力）
- [ ] **Phase 2**: UI実装（ゴーストテキスト、キーボード操作）
- [ ] **Phase 3**: メモリ最適化（文脈理解、パフォーマンス向上）

## トラブルシューティング

### window.aiが利用できない

**症状**: コンソールに "window.ai is not available" と表示される

**解決方法**:
1. Chrome 122以降を使用していることを確認
2. `chrome://flags/` で必要なフラグを有効化
3. `chrome://components/` でOptimization Guideがダウンロードされているか確認

### 予測が生成されない

**症状**: テキストを入力しても予測が表示されない

**確認事項**:
1. 3文字以上入力しているか
2. コンソールにエラーが出ていないか
3. aiSessionが正常に作成されているか（コンソールログを確認）

## ライセンス

MIT License

## プライバシーポリシー

本拡張機能は、ユーザーの入力データを一切外部サーバーに送信しません。すべての処理はローカルデバイス上で完結します。
