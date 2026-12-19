import { useState } from 'react'
import { sounds } from '../services/sound'
import './StartModal.css'
import './shared.css'

export default function StartModal({ mode, onConfirm, onClose }) {
  const isSingle = mode === 'single'
  const [p1, setP1]           = useState('')
  const [p2, setP2]           = useState('')
  const [difficulty, setDiff] = useState('medium')

  const handleStart = () => {
    sounds.click()
    onConfirm({
      mode,
      p1Name:     p1.trim() || 'Player 1',
      p2Name:     isSingle ? 'CPU' : (p2.trim() || 'Player 2'),
      difficulty: isSingle ? difficulty : null,
    })
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>

        <div className="modal-icon">{isSingle ? '🤖' : '👥'}</div>
        <h2 className="modal-title">{isSingle ? 'Single Player' : 'Multiplayer'}</h2>
        <p className="modal-sub">Set up your game</p>

        <div className="modal-fields">
          <div className="input-group">
            <label className="input-label">Your Name</label>
            <input className="input-field" placeholder="Enter your name..."
              value={p1} onChange={e => setP1(e.target.value)}
              maxLength={16} autoFocus
              onKeyDown={e => e.key === 'Enter' && handleStart()} />
          </div>

          {!isSingle && (
            <div className="input-group">
              <label className="input-label">Player 2 Name</label>
              <input className="input-field" placeholder="Enter Player 2 name..."
                value={p2} onChange={e => setP2(e.target.value)}
                maxLength={16}
                onKeyDown={e => e.key === 'Enter' && handleStart()} />
            </div>
          )}

          {isSingle && (
            <div className="input-group">
              <label className="input-label">CPU Difficulty</label>
              <div className="diff-row">
                {[
                  { key: 'easy',   label: 'Easy',   emoji: '😊', color: '#4ade80' },
                  { key: 'medium', label: 'Medium', emoji: '😐', color: '#facc15' },
                  { key: 'hard',   label: 'Hard',   emoji: '😈', color: '#f472b6' },
                ].map(d => (
                  <button key={d.key}
                    className={`diff-btn ${difficulty === d.key ? 'diff-active' : ''}`}
                    style={difficulty === d.key ? { borderColor: d.color, background: `${d.color}22`, color: d.color } : {}}
                    onClick={() => { sounds.click(); setDiff(d.key) }}>
                    <span>{d.emoji}</span>
                    <span>{d.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <button className="btn btn-lg btn-yellow modal-start-btn" onClick={handleStart}>
          🚀 Start Game
        </button>
      </div>
    </div>
  )
}
