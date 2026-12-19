import { useState, useEffect, useCallback, useRef } from 'react'
import Board      from './Board'
import WinOverlay from './WinOverlay'
import Chat       from './Chat'
import { getSocket }  from '../services/socket'
import { sounds }     from '../services/sound'
import './GameScreen.css'
import './shared.css'

// ── Win check ────────────────────────────────────────────────────────
const WIN_LINES = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
]
function checkWinner(b) {
  for (const [a,c,d] of WIN_LINES)
    if (b[a] && b[a]===b[c] && b[a]===b[d]) return { winner: b[a], line: [a,c,d] }
  return null
}

// ── AI by difficulty ─────────────────────────────────────────────────
function minimax(board, isMax, depth) {
  const w = checkWinner(board)
  if (w?.winner === 'O') return 10 - depth
  if (w?.winner === 'X') return depth - 10
  if (board.every(Boolean)) return 0

  const moves = board.map((v,i) => v===null ? i : null).filter(v=>v!==null)
  if (isMax) {
    let best = -Infinity
    for (const i of moves) {
      const b = [...board]; b[i] = 'O'
      best = Math.max(best, minimax(b, false, depth+1))
    }
    return best
  } else {
    let best = Infinity
    for (const i of moves) {
      const b = [...board]; b[i] = 'X'
      best = Math.min(best, minimax(b, true, depth+1))
    }
    return best
  }
}

function getAIMove(sq, difficulty) {
  const empty = sq.map((v,i) => v===null ? i : null).filter(v=>v!==null)
  if (!empty.length) return undefined

  if (difficulty === 'easy') {
    // 70% random, 30% smart
    if (Math.random() < 0.7) return empty[Math.floor(Math.random()*empty.length)]
  }
  if (difficulty === 'medium') {
    // Win or block, otherwise random
    for (const [a,b,c] of WIN_LINES) {
      const v=[sq[a],sq[b],sq[c]]
      if (v.filter(x=>x==='O').length===2&&v.includes(null)) return [a,b,c][v.indexOf(null)]
    }
    for (const [a,b,c] of WIN_LINES) {
      const v=[sq[a],sq[b],sq[c]]
      if (v.filter(x=>x==='X').length===2&&v.includes(null)) return [a,b,c][v.indexOf(null)]
    }
    if (!sq[4]) return 4
    return empty[Math.floor(Math.random()*empty.length)]
  }
  // hard — full minimax
  let best = -Infinity, bestMove = empty[0]
  for (const i of empty) {
    const b = [...sq]; b[i] = 'O'
    const score = minimax(b, false, 0)
    if (score > best) { best = score; bestMove = i }
  }
  return bestMove
}

export default function GameScreen({ config, onHome }) {
  const { mode, p1Name='Player 1', p2Name='CPU', roomCode, symbol, difficulty='medium' } = config || {}
  const isOnline = mode === 'online'
  const socket   = getSocket()

  const [board,        setBoard]       = useState(Array(9).fill(null))
  const [isXTurn,      setIsXTurn]     = useState(true)
  const [scores,       setScores]      = useState({ X:0, O:0, draws:0 })
  const [result,       setResult]      = useState(null)
  const [winLine,      setWinLine]     = useState([])
  const [aiThinking,   setAiThinking]  = useState(false)
  const [moveCount,    setMoveCount]   = useState(0)
  const [chatOpen,     setChatOpen]    = useState(false)
  const [unread,       setUnread]      = useState(0)
  const [chatMsgs,     setChatMsgs]    = useState([])
  const [opponentLeft, setOpponentLeft]= useState(false)
  const [moveHistory,  setMoveHistory] = useState([]) // [{symbol,index,label}]
  const [historyOpen,  setHistoryOpen] = useState(false)

  const boardRef = useRef(board)
  useEffect(() => { boardRef.current = board }, [board])

  // ── Online sync ───────────────────────────────────────────────────
  useEffect(() => {
    if (!isOnline) return
    const onUpdate = (room) => {
      setBoard(room.board)
      setIsXTurn(room.isXTurn)
      setScores(room.scores)
      setWinLine(room.winLine || [])
      if (room.gameResult) setTimeout(() => setResult(room.gameResult), 400)
      else setResult(null)
      setMoveCount(room.board.filter(Boolean).length)
    }
    const onRematch    = () => { setResult(null); setWinLine([]); setMoveCount(0); setMoveHistory([]) }
    const onPlayerLeft = ({ name }) => setOpponentLeft(name)
    const onChat = (entry) => {
      setChatMsgs(prev => [...prev, entry])
      if (!chatOpen) setUnread(n => n+1)
    }
    socket.on('room:update', onUpdate)
    socket.on('game:rematchStarted', onRematch)
    socket.on('room:playerLeft', onPlayerLeft)
    socket.on('chat:message', onChat)
    socket.emit('room:get', { roomCode }, (res) => { if (res?.room) onUpdate(res.room) })
    return () => {
      socket.off('room:update', onUpdate)
      socket.off('game:rematchStarted', onRematch)
      socket.off('room:playerLeft', onPlayerLeft)
      socket.off('chat:message', onChat)
    }
  }, [isOnline, roomCode, chatOpen])

  // ── Offline AI ────────────────────────────────────────────────────
  useEffect(() => {
    if (isOnline || mode !== 'single' || isXTurn || result) return
    setAiThinking(true)
    const delay = difficulty === 'hard' ? 900 : difficulty === 'medium' ? 700 : 500
    const t = setTimeout(() => {
      const current = boardRef.current
      const move = getAIMove(current, difficulty)
      if (move !== undefined) {
        sounds.aiMove()
        applyMove(current, false, move)
      }
      setAiThinking(false)
    }, delay)
    return () => clearTimeout(t)
  }, [isXTurn, result, isOnline, mode, difficulty])

  const applyMove = useCallback((currentBoard, currentXTurn, index) => {
    const next = [...currentBoard]
    const sym  = currentXTurn ? 'X' : 'O'
    next[index] = sym

    // Sound
    if (sym === 'X') sounds.placeX(); else sounds.placeO()

    const row = Math.floor(index / 3) + 1
    const col = ['A','B','C'][index % 3]
    setMoveHistory(prev => [...prev, { symbol: sym, index, label: `${col}${row}`, by: currentXTurn ? p1Name : p2Name }])
    setMoveCount(c => c+1)

    const win = checkWinner(next)
    if (win) {
      setBoard(next); setWinLine(win.line)
      setScores(prev => ({ ...prev, [win.winner]: prev[win.winner]+1 }))
      setTimeout(() => { sounds.win(); setResult({ type:'win', winner: win.winner }) }, 400)
    } else if (next.every(v => v !== null)) {
      setBoard(next)
      setScores(prev => ({ ...prev, draws: prev.draws+1 }))
      setTimeout(() => { sounds.draw(); setResult({ type:'draw' }) }, 400)
    } else {
      setBoard(next)
      setIsXTurn(!currentXTurn)
    }
  }, [p1Name, p2Name])

  // ── Cell click ────────────────────────────────────────────────────
  const handleCellClick = (index) => {
    if (board[index] || result || opponentLeft) return
    if (isOnline) {
      const myTurn = (symbol==='X' && isXTurn) || (symbol==='O' && !isXTurn)
      if (!myTurn) return
      sounds.placeX()
      socket.emit('game:move', { roomCode, index })
    } else {
      if (aiThinking) return
      if (mode === 'single' && !isXTurn) return
      applyMove(board, isXTurn, index)
    }
  }

  // ── Rematch ───────────────────────────────────────────────────────
  const handleRematch = () => {
    sounds.click()
    if (isOnline) {
      socket.emit('game:rematch', { roomCode })
    } else {
      const fresh = Array(9).fill(null)
      setBoard(fresh); boardRef.current = fresh
      setIsXTurn(true); setResult(null); setWinLine([])
      setMoveCount(0); setAiThinking(false); setMoveHistory([])
    }
  }

  const handleHome = () => {
    sounds.click()
    if (isOnline) socket.emit('room:leave', { roomCode })
    onHome()
  }

  const sendChat = (msg) => {
    if (isOnline) socket.emit('chat:message', { roomCode, message: msg })
    else setChatMsgs(prev => [...prev, { id:'local', name: p1Name, msg, time: Date.now() }])
  }

  // ── Status ───────────────────────────────────────────────────────
  const myTurnNow = isOnline
    ? (symbol==='X' && isXTurn) || (symbol==='O' && !isXTurn)
    : true

  const statusText = opponentLeft
    ? `${opponentLeft} left`
    : aiThinking
      ? `🤖 CPU thinking...`
      : result
        ? result.type==='draw' ? "Draw! 🤝" : `${result.winner==='X'?p1Name:p2Name} Wins! 🎉`
        : isOnline
          ? myTurnNow ? 'Your Turn ✨' : `${isXTurn?p1Name:p2Name}'s Turn`
          : `${isXTurn?p1Name:p2Name}'s Turn`

  const diffLabel = { easy:'😊 Easy', medium:'😐 Medium', hard:'😈 Hard' }

  return (
    <div className="screen-base game-screen">
      <div className="blob blob-1" /><div className="blob blob-2" />

      {/* Nav */}
      <div className="top-nav">
        <button className="nav-icon-btn" onClick={handleHome}>‹</button>
        <div className="game-nav-title">
          <span className="gnt-1">TIC</span>
          <span className="gnt-2"> TAC</span>
          <span className="gnt-3"> TOE</span>
          {roomCode && <span className="room-badge">#{roomCode}</span>}
          {mode==='single' && <span className="diff-badge">{diffLabel[difficulty]}</span>}
        </div>
        <div style={{ display:'flex', gap:6 }}>
          {(isOnline || mode==='multi') && (
            <button className="nav-icon-btn chat-btn" onClick={() => { setChatOpen(true); setUnread(0) }}>
              💬{unread > 0 && <span className="unread-badge">{unread}</span>}
            </button>
          )}
          <button className="nav-icon-btn" onClick={() => setHistoryOpen(h => !h)} title="Move history">📋</button>
          <button className="nav-icon-btn" onClick={handleRematch} title="New game">↺</button>
        </div>
      </div>

      {/* Scoreboard */}
      <div className="scoreboard">
        <ScoreCard name={p1Name} symbol="X" score={scores.X}
          isActive={!result && isXTurn && !aiThinking} color="pink"
          isYou={isOnline && symbol==='X'} />
        <div className="score-mid">
          <div className="score-draws">{scores.draws}</div>
          <div className="score-draws-label">DRAWS</div>
        </div>
        <ScoreCard name={p2Name} symbol="O" score={scores.O}
          isActive={!result && !isXTurn && !aiThinking} color="blue"
          isYou={isOnline && symbol==='O'} />
      </div>

      {/* Status */}
      <div className={`game-status ${result?'gs-result':aiThinking?'gs-thinking':opponentLeft?'gs-left':''}`}>
        {aiThinking && <span className="thinking-dots"><span/><span/><span/></span>}
        {statusText}
      </div>

      {/* Board */}
      <Board squares={board} winLine={winLine} onCellClick={handleCellClick}
        disabled={!!result || aiThinking || !!opponentLeft} />

      {/* Move dots */}
      <div className="move-counter">
        {Array(9).fill(0).map((_,i) => (
          <div key={i} className={`move-dot ${i < moveCount ? 'filled' : ''}`} />
        ))}
      </div>

      {/* Footer */}
      <div className="game-footer">
        <button className="btn btn-md btn-ghost" onClick={handleHome}>🏠 Home</button>
        <button className="btn btn-md btn-yellow" onClick={handleRematch}>↺ New Game</button>
      </div>

      {/* Win overlay */}
      {result && (
        <WinOverlay result={result} p1Name={p1Name} p2Name={p2Name}
          scores={scores} onPlayAgain={handleRematch} onHome={handleHome} />
      )}

      {/* Chat */}
      {chatOpen && (
        <Chat messages={chatMsgs} myId={socket.id}
          myName={isOnline ? (symbol==='X' ? p1Name : p2Name) : p1Name}
          onSend={sendChat} onClose={() => setChatOpen(false)} />
      )}

      {/* Move history drawer */}
      {historyOpen && (
        <MoveHistory moves={moveHistory} onClose={() => setHistoryOpen(false)} />
      )}
    </div>
  )
}

function ScoreCard({ name, symbol, score, isActive, color, isYou }) {
  return (
    <div className={`score-card ${isActive?'sc-active':''} sc-${color}`}>
      {isYou && <div className="you-tag">YOU</div>}
      <div className={`sc-avatar av-${color}`}>{symbol}</div>
      <div className="sc-name">{name}</div>
      <div className="sc-score">{score}</div>
      {isActive && <div className="sc-turn-pill">Your Turn</div>}
    </div>
  )
}

function MoveHistory({ moves, onClose }) {
  return (
    <div className="history-panel">
      <div className="history-header">
        <span>📋 Move History</span>
        <button className="chat-close" onClick={onClose}>✕</button>
      </div>
      <div className="history-list">
        {moves.length === 0 && <div className="chat-empty">No moves yet</div>}
        {moves.map((m, i) => (
          <div key={i} className={`history-item ${m.symbol==='X'?'hx':'ho'}`}>
            <div className={`history-sym ${m.symbol==='X'?'hsym-x':'hsym-o'}`}>{m.symbol==='X'?'✕':'○'}</div>
            <div className="history-info">
              <span className="history-player">{m.by}</span>
              <span className="history-cell">Cell {m.label}</span>
            </div>
            <div className="history-num">#{i+1}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
