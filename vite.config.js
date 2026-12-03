// =============================================================
// Vite（開発サーバー・ビルドツール）の設定ファイル
// =============================================================

// defineConfig：設定を書くための関数（エディタで入力補完が効くようになる）
import { defineConfig } from 'vite'
// React 用プラグイン：JSX の変換や、保存時の画面の即時更新を行う
import react from '@vitejs/plugin-react'

export default defineConfig({
  // 使うプラグインの一覧
  plugins: [react()],
})
