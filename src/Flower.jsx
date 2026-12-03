// =============================================================
// タスクの前に表示する花（Flower コンポーネント）
// ・未完了 → つぼみ
// ・完了   → 開花した花（花びらが 1 枚ずつ開く）
// ・削除時 → 花びらが散る
// 見た目と動きはすべて App.css の .flower 以下で定義している
// =============================================================

// 5 枚の花びらの向き（360° ÷ 5 = 72° ずつ回転させて並べる）
const PETAL_ANGLES = [0, 72, 144, 216, 288]

export default function Flower({ bloomed, scattering }) {
  // 状態に応じてクラス名を切り替える → CSS のアニメーションが動く
  const className = [
    'flower',
    bloomed ? 'is-bloom' : 'is-bud',
    scattering ? 'is-scatter' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    // 飾りなので読み上げソフトには読ませない（aria-hidden）
    <span className={className} aria-hidden="true">
      {/* がく（つぼみの下の緑の部分） */}
      <span className="sepal" />
      {/* つぼみ */}
      <span className="bud" />
      {/* 花びら：--r が向き、--i が開く・散る順番（少しずつ時間をずらす） */}
      {PETAL_ANGLES.map((deg, i) => (
        <span
          key={deg}
          className="petal"
          style={{ '--r': `${deg}deg`, '--i': i }}
        />
      ))}
      {/* 花の中心（黄色い部分） */}
      <span className="center" />
    </span>
  )
}
