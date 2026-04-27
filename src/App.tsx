export default function App() {
  return (
    <main className="app-shell">
      <section className="hero-card">
        <p className="eyebrow">Dialect Probability Demo</p>
        <h1>方言口音大致区域比对</h1>
        <p className="hero-copy">上传一段方言片段，获得概率化地域候选</p>
        <p className="hero-note">
          仅供演示，不构成严谨语言学结论或地域精准判定。
        </p>
        <div className="hero-actions">
          <button className="primary-button" type="button" disabled>
            开始分析
          </button>
        </div>
      </section>
    </main>
  );
}
