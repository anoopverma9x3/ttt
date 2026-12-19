import { useState, useEffect } from 'react'
import { getSocket } from '../services/socket'
import './RoomScreen.css'
import './shared.css'

export default function RoomScreen({ onBack, onStart }) {
  const [tab, setTab]           = useState('create')
  const [name, setName]         = useState('')
  const [joinCode, setJoinCode] = useState('')
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')
  const [created, setCreated]   = useState(null)   // { code, symbol, room }
  const [copied, setCopied]     = useState(false)
  const [waiting, setWaiting]   = useState(false)

  const socket = getSocket()

  useEffect(() => {
    // Guest joined → host gets notified and can start
    socket.on('room:guestJoined', ({ guestName }) => {
      setWaiting(false)
      setCreated(prev => prev ? { ...prev, guestName } : prev)
    })
    return () => { socket.off('room:guestJoined') }
  }, [])

  // ── Create ──────────────────────────────────────────────────────
  const handleCreate = () => {
    if (!name.trim()) { setError('Enter your name'); return }
    setLoading(true); setError('')
    socket.emit('room:create', { playerName: name.trim() }, (res) => {
      setLoading(false)
      if (res.error) { setError(res.error); return }
      setCreated(res)
      setWaiting(true)
    })
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(created.code).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleHostStart = () => {
    if (!created) return
    const room = created.room
    onStart({
      mode:      'online',
      roomCode:  created.code,
      symbol:    created.symbol,       // 'X'
      p1Name:    room.host.name,
      p2Name:    created.guestName || room.guest?.name || 'Waiting...',
    })
  }

  // ── Join ─────────────────────────────────────────────────────────
  const handleJoin = () => {
    const code = joinCode.trim().toUpperCase()
    if (!name.trim()) { setError('Enter your name'); return }
    if (!code)        { setError('Enter room code'); return }
    setLoading(true); setError('')

    socket.emit('room:join', { roomCode: code, playerName: name.trim() }, (res) => {
      setLoading(false)
      if (res.error) { setError(res.error); return }
      onStart({
        mode:     'online',
        roomCode: res.code,
        symbol:   res.symbol,          // 'O'
        p1Name:   res.room.host.name,
        p2Name:   name.trim(),
      })
    })
  }

  const switchTab = (t) => { setTab(t); setError(''); setCreated(null); setWaiting(false) }

  return (
    <div className="screen-base room-screen">
      <div className="blob blob-1" />
      <div className="blob blob-2" />

      <div className="top-nav">
        <button className="nav-icon-btn" onClick={onBack}>‹</button>
        <div className="nav-title">🏠 Game Rooms</div>
        <div style={{ width: 44 }} />
      </div>

      <div className="room-tabs">
        <button className={`room-tab ${tab==='create'?'active':''}`} onClick={() => switchTab('create')}>✨ Create Room</button>
        <button className={`room-tab ${tab==='join'  ?'active':''}`} onClick={() => switchTab('join')}>🔗 Join Room</button>
      </div>

      <div className="room-content">
        {/* ── CREATE ── */}
        {tab === 'create' && !created && (
          <div className="room-form">
            <div className="room-form-icon">🎮</div>
            <h2 className="room-form-title">Create a Room</h2>
            <p className="room-form-sub">Share the code with a friend to play in real-time</p>

            <div className="input-group">
              <label className="input-label">Your Name</label>
              <input className="input-field" placeholder="Enter your name..." value={name}
                onChange={e => setName(e.target.value)} maxLength={16}
                onKeyDown={e => e.key === 'Enter' && handleCreate()} />
            </div>

            {error && <div className="room-error">⚠ {error}</div>}

            <button className="btn btn-lg btn-purple room-action-btn" onClick={handleCreate} disabled={loading}>
              {loading ? '⏳ Creating...' : '✨ Generate Room Code'}
            </button>
          </div>
        )}

        {/* ── ROOM CREATED / WAITING ── */}
        {tab === 'create' && created && (
          <div className="room-created">
            <div className="room-created-icon">{created.guestName ? '🎉' : '⏳'}</div>
            <h2 className="room-form-title">{created.guestName ? 'Friend Joined!' : 'Room Ready!'}</h2>
            <p className="room-form-sub">
              {created.guestName
                ? `${created.guestName} has joined. Start the game!`
                : 'Share this code with your friend'}
            </p>

            <div className="room-code-box">
              <span className="room-code-text">{created.code}</span>
              <button className="copy-btn" onClick={handleCopy}>{copied ? '✓ Copied!' : '📋 Copy'}</button>
            </div>

            <div className="room-info-row">
              <div className="room-info-pill">👤 You: <strong>{name}</strong></div>
              <div className={`room-info-pill ${created.guestName ? 'joined' : 'waiting'}`}>
                {created.guestName
                  ? <><span className="joined-dot" />  {created.guestName}</>
                  : <><span className="waiting-dot" /> Waiting...</>}
              </div>
            </div>

            {created.guestName && (
              <button className="btn btn-lg btn-yellow room-action-btn" onClick={handleHostStart}>
                🚀 Start Game
              </button>
            )}
            <button className="btn btn-sm btn-ghost" onClick={() => { setCreated(null); setWaiting(false) }}
              style={{ marginTop: 4 }}>
              ← New Room
            </button>
          </div>
        )}

        {/* ── JOIN ── */}
        {tab === 'join' && (
          <div className="room-form">
            <div className="room-form-icon">🔗</div>
            <h2 className="room-form-title">Join a Room</h2>
            <p className="room-form-sub">Enter the 6-character code from your friend</p>

            <div className="input-group">
              <label className="input-label">Room Code</label>
              <input className="input-field room-code-input" placeholder="AB3X7K"
                value={joinCode} onChange={e => setJoinCode(e.target.value.toUpperCase())}
                maxLength={6} />
            </div>
            <div className="input-group">
              <label className="input-label">Your Name</label>
              <input className="input-field" placeholder="Enter your name..." value={name}
                onChange={e => setName(e.target.value)} maxLength={16}
                onKeyDown={e => e.key === 'Enter' && handleJoin()} />
            </div>

            {error && <div className="room-error">⚠ {error}</div>}

            <button className="btn btn-lg btn-pink room-action-btn" onClick={handleJoin} disabled={loading}>
              {loading ? '⏳ Joining...' : '🎮 Join & Play'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
