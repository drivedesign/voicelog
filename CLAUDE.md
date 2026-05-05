# Voicelog for Notion

## プロジェクト概要
iPhoneの背面タップで音声録音を開始し、
Whisper文字起こし → Claude AI要約 → Notion DBへ自動保存するアドオンアプリ。

## 技術スタック
- Framework: React Native + Expo (TypeScript)
- 録音: expo-av
- バックグラウンド処理: expo-task-manager
- 文字起こし: OpenAI Whisper API
- 要約: Anthropic Claude API (claude-haiku-4-5-20251001)
- 保存先: Notion API (2022-06-28)
- 認証: Notion OAuth
- 課金: RevenueCat
- ストレージ: Expo SecureStore (トークン保管)

## 主要コマンド
- 起動: npx expo start
- iOS: npx expo run:ios
- テスト: npm test
- 型チェック: npx tsc --noEmit

## 設計方針
- UIはNotion darkモードに準拠（#191919背景、Inter フォント）
- 音声ファイルはサーバー送信後即削除（プライバシー最優先）
- エラー時はローカルキューに保存し、接続回復時に自動送信
- コンポーネントは /components に集約
- API処理は /services に集約
- 型定義は /types に集約

## 禁止事項
- access_tokenをコードにハードコードしない
- 音声ファイルをローカルに永続保存しない
- 明示的な指示なしにリファクタリングしない
