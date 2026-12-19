import { useState } from 'react'
import StartModal from './StartModal'
import { sounds } from '../services/sound'
import './HomeScreen.css'
import './shared.css'

const PARTICLES = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  size: Math.random() * 6 + 3,
  left: Math.random() * 100,
  delay: Math.random() * 8,
  duration: Math.random() * 6 + 8,
  color: ['#f472b6','#60a5fa','#a78bfa','#facc15'][i % 4],
}))

export default function HomeScreen({ onStart, onLeaderboard, onRoom, onSettings }) {
  const [modal, setModal] = useState(null)  // null | 'single' | 'multi'

  const openModal = (mode) => { sounds.click(); setModal(mode) }
  const closeModal = () => setModal(null)

  const handleConfirm = (config) => {
    setModal(null)
    onStart(config)
  }

  return (
    <div className="screen-base home-screen">
      {/* Particles */}
      <div className="particles">
        {PARTICLES.map(p => (
          <div key={p.id} className="particle" style={{
            width: p.size, height: p.size,
            left: `${p.left}%`,
            background: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }} />
        ))}
      </div>

      <div className="blob blob-1" />
      <div className="blob blob-2" />

      <span className="fsym fsym-1">✕</span>
      <span className="fsym fsym-2">○</span>
      <span className="fsym fsym-3">✦</span>
      <span className="fsym fsym-4">✦</span>

      {/* Title */}
      <div className="home-title-wrap">
        <div className="home-title">
          <span className="ht ht-1">TIC</span>
          <span className="ht ht-2">TAC</span>
          <span className="ht ht-3">TOE</span>
        </div>
        <p className="home-sub">The Classic Strategy Game</p>
      </div>

      {/* Buttons */}
      <div className="home-btn-group">
        <button className="btn btn-lg btn-yellow home-main-btn" onClick={() => openModal('single')}>
          <span>🤖</span> Single Player
        </button>
        <button className="btn btn-lg btn-pink home-main-btn" onClick={() => openModal('multi')}>
          <span>👥</span> Multiplayer
        </button>
        <button className="btn btn-lg btn-purple home-main-btn" onClick={() => { sounds.click(); onRoom() }}>
          <span>🌐</span> Online Rooms
        </button>
      </div>

      {/* Footer nav */}
      <div className="home-footer-nav">
        <button className="footer-nav-btn" onClick={() => { sounds.click(); onLeaderboard() }}>
          <span className="fnb-icon">🏆</span>
          <span className="fnb-label">Leaderboard</span>
        </button>
        <div className="fnb-divider" />
        <button className="footer-nav-btn" onClick={() => { sounds.click(); onRoom() }}>
          <span className="fnb-icon">🎮</span>
          <span className="fnb-label">Rooms</span>
        </button>
        <div className="fnb-divider" />
        <button className="footer-nav-btn" onClick={() => { sounds.click(); onSettings() }}>
          <span className="fnb-icon">⚙️</span>
          <span className="fnb-label">Settings</span>
        </button>
      </div>

      {/* Start modal */}
      {modal && <StartModal mode={modal} onConfirm={handleConfirm} onClose={closeModal} />}
    </div>
  )
}
