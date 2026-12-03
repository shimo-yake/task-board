// =============================================================
// タスクボードの画面本体（App コンポーネント）
// 機能：タスクの追加・完了/未完了の切り替え・削除・
//       localStorage への保存（リロードしても消えない）
//       タスクの前に花を表示（未完了＝つぼみ／完了＝開花／削除＝散る）
// =============================================================

// useState  ：画面に表示する値（状態）を持つための React の仕組み
// useEffect ：状態が変わった「後」に何か処理をするための仕組み
import { useEffect, useState } from 'react'
// タスクの前に表示する花
import Flower from './Flower.jsx'

// localStorage に保存するときの名前（キー）
// 他のアプリのデータと混ざらないよう、アプリ名を頭に付けている
const STORAGE_KEY = 'task-board.tasks'

// 花が散るアニメーションの長さ（ミリ秒）
// この時間が過ぎてから、タスクを一覧から本当に削除する（App.css の時間と合わせている）
const SCATTER_MS = 900

// localStorage から保存済みのタスクを読み込む（データが壊れていても空で始める）
function loadTasks() {
  try {
    // localStorage には文字列しか保存できないので、JSON 文字列から配列に戻す
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    // 正しく配列になっていればそれを使い、そうでなければ空の配列で始める
    return Array.isArray(saved) ? saved : []
  } catch {
    // JSON として読めない（壊れている）場合も空の配列で始める
    return []
  }
}

// 「動きを減らす」設定がパソコン・スマホでオンになっているか
// オンの人にはアニメーションを見せず、すぐに削除する
function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export default function App() {
  // tasks：タスクの一覧。1件は { id: 識別番号, title: タスク名, done: 完了したか } の形
  // 初期値に関数 loadTasks を渡すと、最初の表示時に 1 回だけ読み込みが実行される
  const [tasks, setTasks] = useState(loadTasks)
  // text：入力欄に今入力されている文字
  const [text, setText] = useState('')
  // removingIds：花が散っている最中（削除アニメーション中）のタスクの id 一覧
  // 一時的な表示用の状態なので localStorage には保存しない
  const [removingIds, setRemovingIds] = useState([])

  // タスクが変わるたびに localStorage へ保存する
  // （[tasks] と書くことで「tasks が変わったときだけ」実行される）
  useEffect(() => {
    try {
      // 配列はそのまま保存できないので、JSON 文字列に変換して保存する
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
    } catch {
      // 容量超過やプライベートモードなどで保存できない場合は無視する
    }
  }, [tasks])

  // タスクを追加する（空白のみの入力は無視）
  const addTask = (e) => {
    // フォーム送信時にページが再読み込みされるのを止める
    e.preventDefault()
    // 前後の空白を取り除く
    const title = text.trim()
    // 何も入力されていなければ何もしない
    if (!title) return
    // 今までのタスクの後ろに新しいタスクを追加する
    // crypto.randomUUID() は重ならない ID を自動で作るブラウザの機能
    // （prev は「その時点の最新のタスク一覧」。削除アニメーションと重なっても正しく動くように使う）
    setTasks((prev) => [...prev, { id: crypto.randomUUID(), title, done: false }])
    // 追加したら入力欄を空にする
    setText('')
  }

  // 完了・未完了を切り替える
  // 指定した id のタスクだけ done を反転し、他のタスクはそのまま残す
  const toggleTask = (id) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))
  }

  // 一覧から本当にタスクを消す
  // 指定した id 以外のタスクだけを残す ＝ 指定したタスクが消える
  const removeTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id))
  }

  // 削除ボタンが押されたとき：花を散らしてから削除する
  const deleteTask = (id) => {
    // すでに散っている最中なら何もしない（二重に押された場合の対策）
    if (removingIds.includes(id)) return
    // 「動きを減らす」設定の人には、アニメーションなしですぐ削除する
    if (prefersReducedMotion()) {
      removeTask(id)
      return
    }
    // まず「散っている最中」に登録する → 花びらが散るアニメーションが始まる
    setRemovingIds((prev) => [...prev, id])
    // アニメーションが終わったころに、一覧から削除して登録も外す
    setTimeout(() => {
      removeTask(id)
      setRemovingIds((prev) => prev.filter((x) => x !== id))
    }, SCATTER_MS)
  }

  // 未完了のタスクの件数（画面上部の「未完了 ○ 件」に使う）
  const remaining = tasks.filter((t) => !t.done).length

  // ---------- ここから下が画面の見た目（JSX） ----------
  return (
    <main className="board">
      <h1>タスクボード</h1>

      {/* タスク入力フォーム：Enter キーまたは「追加」ボタンで addTask が呼ばれる */}
      <form className="add-form" onSubmit={addTask}>
        <input
          type="text"
          value={text}
          // 1 文字入力するたびに text を更新する
          onChange={(e) => setText(e.target.value)}
          placeholder="新しいタスクを入力"
          aria-label="新しいタスク"
        />
        {/* 入力が空のときはボタンを押せないようにする */}
        <button type="submit" disabled={!text.trim()}>
          追加
        </button>
      </form>

      {/* タスクが 0 件ならメッセージを、1 件以上なら一覧を表示する */}
      {tasks.length === 0 ? (
        <p className="empty">タスクはまだありません</p>
      ) : (
        <>
          <p className="summary">
            未完了 {remaining} 件 / 全 {tasks.length} 件
          </p>
          <ul className="task-list">
            {/* タスクを 1 件ずつ行として表示する（key は React が行を見分けるための目印） */}
            {tasks.map((task) => {
              // このタスクの花が散っている最中か
              const removing = removingIds.includes(task.id)
              // 完了済みなら "done"、削除中なら "removing" クラスを付ける
              // → CSS でグレー表示・行が消えていく動きになる
              const className = ['task', task.done && 'done', removing && 'removing']
                .filter(Boolean)
                .join(' ')

              return (
                <li key={task.id} className={className}>
                  <label>
                    {/* チェックボックス：押すと完了・未完了が切り替わる（削除中は押せない） */}
                    <input
                      type="checkbox"
                      checked={task.done}
                      disabled={removing}
                      onChange={() => toggleTask(task.id)}
                    />
                    {/* 花：未完了ならつぼみ、完了なら開花、削除中なら散る */}
                    <Flower bloomed={task.done} scattering={removing} />
                    <span className="title">{task.title}</span>
                  </label>
                  {/* 削除ボタン：押すと花が散ってから、このタスクが一覧から消える */}
                  <button
                    className="delete"
                    disabled={removing}
                    onClick={() => deleteTask(task.id)}
                    aria-label={`「${task.title}」を削除`}
                  >
                    削除
                  </button>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </main>
  )
}
