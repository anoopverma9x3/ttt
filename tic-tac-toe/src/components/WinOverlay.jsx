import './WinOverlay.css'
import './shared.css'

export default function WinOverlay({ result, p1Name, p2Name, scores, onPlayAgain, onHome }) {
  const isDraw     = result.type === 'draw'
  const winnerName = result.winner === 'X' ? p1Name : p2Name
  const isX        = result.winner === 'X'

  return (
    <div className="overlay">
      {/* Confetti dots */}
      {!isDraw && Array.from({ length: 16 }).map((_, i) => (
        <div key={i} className="confetti-dot" style={{
          left: `${Math.random() * 100}%`,
          background: ['#facc15','#f472b6','#60a5fa','#a78bfa','#4ade80'][i % 5],
          animationDelay: `${Math.random() * 0.6}s`,
          animationDuration: `${Math.random() * 1 + 1}s`,
        }} />
      ))}

      <div className="result-card">
        {/* Trophy / symbol */}
        <div className={`result-symbol rs-${isDraw ? 'draw' : isX ? 'x' : 'o'}`}>
          {isDraw ? '🤝' : isX ? '✕' : '○'}
        </div>

        <div className="result-emoji">{isDraw ? '🤝' : '🏆'}</div>

        <div className="result-title">
          {isDraw ? "It's a Draw!" : `${winnerName} Wins!`}
        </div>
        <div className="result-sub">
          {isDraw ? 'Well played by both sides!' : `Congratulations, ${winnerName}! 🎊`}
        </div>

        {/* Score recap */}
        <div className="score-recap">
          <div className="recap-item recap-x">
            <span className="recap-name">{p1Name}</span>
            <span className="recap-val">{scores.X}</span>
          </div>
          <div className="recap-divider">:</div>
          <div className="recap-item recap-o">
            <span className="recap-name">{p2Name}</span>
            <span className="recap-val">{scores.O}</span>
          </div>
        </div>

        <div className="overlay-btns">
          <button className="btn btn-lg btn-yellow" onClick={onPlayAgain} style={{ flex: 1, borderRadius: 16 }}>
            ↺ Play Again
          </button>
          <button className="btn btn-lg btn-ghost" onClick={onHome} style={{ flex: 1, borderRadius: 16 }}>
            🏠 Home
          </button>
        </div>
      </div>
    </div>
  )
}
