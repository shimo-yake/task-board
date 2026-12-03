// =============================================================
// Vite（開発サーバー・ビルドツール）の設定ファイル
// =============================================================

// defineConfig：設定を書くための関数（エディタで入力補完が効くようになる）
import { defineConfig } from 'vite'
// React 用プラグイン：JSX の変換や、保存時の画面の即時更新を行う
import react from '@vitejs/plugin-react'

// command には、開発サーバー起動時は 'serve'、ビルド時は 'build' が入る
export default defineConfig(({ command }) => ({
  // 使うプラグインの一覧
  plugins: [react()],
  // 公開時の URL の土台となるパス
  // GitHub Pages では https://shimo-yake.github.io/task-board/ で公開されるため、
  // ビルド時は '/task-board/' にする（開発サーバーではこれまでどおり '/'）
  base: command === 'build' ? '/task-board/' : '/',
}))
