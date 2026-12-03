// =============================================================
// アプリの入口（最初に実行されるファイル）
// index.html の <div id="root"> の中に App コンポーネントを表示する
// =============================================================

// StrictMode：開発中に問題のある書き方を見つけて警告してくれる React の機能
import { StrictMode } from 'react'
// createRoot：React の画面を HTML の中に描画するための関数
import { createRoot } from 'react-dom/client'
// タスクボードの画面本体
import App from './App.jsx'
// 画面の見た目（スタイル）
import './App.css'

// index.html の id="root" の要素を探し、その中に App を表示する
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
