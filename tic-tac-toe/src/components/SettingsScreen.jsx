import { useState } from 'react'
import { setSoundEnabled, isSoundEnabled, sounds } from '../services/sound'
import './SettingsScreen.css'
import './shared.css'

export default function SettingsScreen({ onBack }) {
  const [soundOn, setSoundOn] = useState(isSoundEnabled())

  const toggleSound = () => {
    const next = !soundOn
    setSoundOn(next)
    setSoundEnabled(next)
    if (next) sounds.click()
  }

  return (
    <div className="screen-base settings-screen">
      <div className="blob blob-1" />
      <div className="blob blob-2" />

      <div className="top-nav">
        <button className="nav-icon-btn" onClick={onBack}>‹</button>
        <div className="nav-title">⚙️ Settings</div>
        <div style={{ width: 44 }} />
      </div>

      <div className="settings-content">

        <div className="settings-section">
          <div className="settings-section-title">Audio</div>

          <div className="settings-row">
            <div className="settings-row-info">
              <span className="settings-row-icon">🔊</span>
              <div>
                <div className="settings-row-label">Sound Effects</div>
                <div className="settings-row-sub">Clicks, moves and win sounds</div>
              </div>
            </div>
            <button className={`toggle-btn ${soundOn ? 'toggle-on' : ''}`} onClick={toggleSound}>
              <div className="toggle-thumb" />
            </button>
          </div>
        </div>

        <div className="settings-section">
          <div className="settings-section-title">Game</div>

          <div className="settings-row">
            <div className="settings-row-info">
              <span className="settings-row-icon">🤖</span>
              <div>
                <div className="settings-row-label">CPU Difficulty</div>
                <div className="settings-row-sub">Set when starting a new game</div>
              </div>
            </div>
            <span className="settings-row-badge">Per Game</span>
          </div>

          <div className="settings-row">
            <div className="settings-row-info">
              <span className="settings-row-icon">🏆</span>
              <div>
                <div className="settings-row-label">Leaderboard</div>
                <div className="settings-row-sub">Tracks online wins from server</div>
              </div>
            </div>
            <span className="settings-row-badge">Live</span>
          </div>
        </div>

        <div className="settings-section">
          <div className="settings-section-title">About</div>
          <div className="about-card">
            <div className="about-logo">
              <span style={{color:'#facc15'}}>TIC</span>
              <span style={{color:'#f472b6'}}>TAC</span>
              <span style={{color:'#60a5fa'}}>TOE</span>
            </div>
            <div className="about-desc">Real-time multiplayer Tic Tac Toe with rooms, leaderboard and live chat.</div>
            <div className="about-stack">
              <span className="stack-pill">⚛️ React</span>
              <span className="stack-pill">⚡ Vite</span>
              <span className="stack-pill">🔌 Socket.io</span>
              <span className="stack-pill">🟢 Node.js</span>
            </div>
            <div className="about-version">v1.0.0</div>
          </div>
        </div>

      </div>
    </div>
  )
}
