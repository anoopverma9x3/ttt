import express from 'express'
import { createServer } from 'http'
import { Server } from 'socket.io'
import cors from 'cors'

const ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'http://localhost:4173',
  'https://ttt-3-jvow.onrender.com/',
  // Add your Vercel URL here after deploying, e.g.:
  // 'https://tic-tac-toe-xyz.vercel.app',
  /https:\/\/.*\.vercel\.app$/,   // allow all vercel preview URLs
]

const app = express()
app.use(cors({ origin: ALLOWED_ORIGINS, credentials: true }))
app.use(express.json())

const httpServer = createServer(app)
const io = new Server(httpServer, {
  cors: { origin: ALLOWED_ORIGINS, methods: ['GET', 'POST'], credentials: true }
})

// ─── In-memory stores ───────────────────────────────────────────────
/** @type {Map<string, Room>} */
const rooms = new Map()

/** @type {Map<string, {name:string, roomCode:string|null}>} */
const players = new Map()

/** Global leaderboard: [{ name, wins, losses, games }] */
let leaderboard = []

// ─── Helpers ────────────────────────────────────────────────────────
function makeRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  do { code = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('') }
  while (rooms.has(code))
  return code
}

const WIN_LINES = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
]

function checkWinner(board) {
  for (const [a,b,c] of WIN_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c])
      return { winner: board[a], line: [a,b,c] }
  }
  return null
}

function roomSummary(room) {
  return {
    code:        room.code,
    host:        room.host,
    guest:       room.guest,
    status:      room.status,
    board:       room.board,
    isXTurn:     room.isXTurn,
    scores:      room.scores,
    winLine:     room.winLine,
    gameResult:  room.gameResult,
    chat:        room.chat,
  }
}

function updateLeaderboard(winnerName, loserName) {
  const upsert = (name, isWin) => {
    const idx = leaderboard.findIndex(e => e.name === name)
    if (idx >= 0) {
      leaderboard[idx].wins   += isWin ? 1 : 0
      leaderboard[idx].losses += isWin ? 0 : 1
      leaderboard[idx].games  += 1
    } else {
      leaderboard.push({ name, wins: isWin ? 1 : 0, losses: isWin ? 0 : 1, games: 1 })
    }
  }
  upsert(winnerName, true)
  upsert(loserName, false)
  leaderboard.sort((a, b) => b.wins - a.wins || a.losses - b.losses)
}

// ─── REST endpoints ──────────────────────────────────────────────────
app.get('/health', (_, res) => res.json({ ok: true, rooms: rooms.size, players: players.size }))
app.get('/leaderboard', (_, res) => res.json(leaderboard))

// ─── Socket.io ──────────────────────────────────────────────────────
io.on('connection', (socket) => {
  console.log(`[+] ${socket.id} connected`)
  players.set(socket.id, { name: null, roomCode: null })

  // ── CREATE ROOM ──────────────────────────────────────────────────
  socket.on('room:create', ({ playerName }, cb) => {
    if (!playerName?.trim()) return cb({ error: 'Name required' })

    const code = makeRoomCode()
    const room = {
      code,
      host:       { id: socket.id, name: playerName.trim(), symbol: 'X' },
      guest:      null,
      status:     'waiting',   // waiting | playing | finished
      board:      Array(9).fill(null),
      isXTurn:    true,
      scores:     { X: 0, O: 0, draws: 0 },
      winLine:    [],
      gameResult: null,
      chat:       [],
    }
    rooms.set(code, room)
    players.set(socket.id, { name: playerName.trim(), roomCode: code })
    socket.join(code)

    console.log(`[room] ${code} created by ${playerName}`)
    cb({ ok: true, code, symbol: 'X', room: roomSummary(room) })
  })

  // ── JOIN ROOM ────────────────────────────────────────────────────
  socket.on('room:join', ({ roomCode, playerName }, cb) => {
    const code = roomCode?.trim().toUpperCase()
    if (!playerName?.trim()) return cb({ error: 'Name required' })
    if (!code)               return cb({ error: 'Room code required' })

    const room = rooms.get(code)
    if (!room)                      return cb({ error: 'Room not found' })
    if (room.status !== 'waiting')  return cb({ error: 'Room is full or game already started' })

    room.guest  = { id: socket.id, name: playerName.trim(), symbol: 'O' }
    room.status = 'playing'

    players.set(socket.id, { name: playerName.trim(), roomCode: code })
    socket.join(code)

    // Notify both players
    io.to(code).emit('room:update', roomSummary(room))
    io.to(room.host.id).emit('room:guestJoined', { guestName: room.guest.name })

    console.log(`[room] ${code} — ${playerName} joined`)
    cb({ ok: true, code, symbol: 'O', room: roomSummary(room) })
  })

  // ── GET ROOM ─────────────────────────────────────────────────────
  socket.on('room:get', ({ roomCode }, cb) => {
    const room = rooms.get(roomCode)
    if (!room) return cb({ error: 'Room not found' })
    cb({ ok: true, room: roomSummary(room) })
  })

  // ── MAKE MOVE ────────────────────────────────────────────────────
  socket.on('game:move', ({ roomCode, index }, cb) => {
    const room = rooms.get(roomCode)
    if (!room)                    return cb?.({ error: 'Room not found' })
    if (room.status !== 'playing') return cb?.({ error: 'Game not active' })

    // Validate it's this player's turn
    const isHost  = room.host.id  === socket.id
    const isGuest = room.guest?.id === socket.id
    if (!isHost && !isGuest) return cb?.({ error: 'Not in this room' })

    const mySymbol = isHost ? 'X' : 'O'
    if ((room.isXTurn && mySymbol !== 'X') || (!room.isXTurn && mySymbol !== 'O'))
      return cb?.({ error: 'Not your turn' })

    if (room.board[index] !== null) return cb?.({ error: 'Cell taken' })

    // Apply move
    room.board[index] = mySymbol
    const result = checkWinner(room.board)

    if (result) {
      room.winLine    = result.line
      room.gameResult = { type: 'win', winner: result.winner }
      room.status     = 'finished'
      const winnerName = result.winner === 'X' ? room.host.name : room.guest.name
      const loserName  = result.winner === 'X' ? room.guest.name : room.host.name
      room.scores[result.winner]++
      updateLeaderboard(winnerName, loserName)
      io.to(roomCode).emit('leaderboard:update', leaderboard)
    } else if (room.board.every(v => v !== null)) {
      room.gameResult = { type: 'draw' }
      room.status     = 'finished'
      room.scores.draws++
    } else {
      room.isXTurn = !room.isXTurn
    }

    io.to(roomCode).emit('room:update', roomSummary(room))
    cb?.({ ok: true })
  })

  // ── REMATCH ──────────────────────────────────────────────────────
  socket.on('game:rematch', ({ roomCode }) => {
    const room = rooms.get(roomCode)
    if (!room) return

    room.board      = Array(9).fill(null)
    room.isXTurn    = true
    room.winLine    = []
    room.gameResult = null
    room.status     = 'playing'

    io.to(roomCode).emit('room:update', roomSummary(room))
    io.to(roomCode).emit('game:rematchStarted')
  })

  // ── CHAT ─────────────────────────────────────────────────────────
  socket.on('chat:message', ({ roomCode, message }) => {
    const room = rooms.get(roomCode)
    if (!room || !message?.trim()) return

    const p = players.get(socket.id)
    const entry = {
      id:   socket.id,
      name: p?.name || 'Unknown',
      msg:  message.trim().slice(0, 120),
      time: Date.now(),
    }
    room.chat.push(entry)
    if (room.chat.length > 50) room.chat.shift()   // keep last 50 messages

    io.to(roomCode).emit('chat:message', entry)
  })

  // ── LEAVE ROOM ───────────────────────────────────────────────────
  socket.on('room:leave', ({ roomCode }) => {
    handleLeave(socket, roomCode)
  })

  // ── DISCONNECT ───────────────────────────────────────────────────
  socket.on('disconnect', () => {
    console.log(`[-] ${socket.id} disconnected`)
    const p = players.get(socket.id)
    if (p?.roomCode) handleLeave(socket, p.roomCode)
    players.delete(socket.id)
  })

  function handleLeave(socket, roomCode) {
    const room = rooms.get(roomCode)
    if (!room) return

    const wasHost  = room.host?.id  === socket.id
    const wasGuest = room.guest?.id === socket.id

    if (!wasHost && !wasGuest) return

    // Notify the other player
    socket.to(roomCode).emit('room:playerLeft', {
      name: wasHost ? room.host.name : room.guest?.name,
    })
    socket.leave(roomCode)

    // If host left and guest exists → guest becomes host
    if (wasHost && room.guest) {
      room.host   = { ...room.guest, symbol: 'X' }
      room.guest  = null
      room.status = 'waiting'
      room.board  = Array(9).fill(null)
      room.isXTurn = true
      room.gameResult = null
      room.winLine = []
      io.to(roomCode).emit('room:update', roomSummary(room))
    } else if (wasGuest) {
      room.guest  = null
      room.status = 'waiting'
      room.board  = Array(9).fill(null)
      room.isXTurn = true
      room.gameResult = null
      room.winLine = []
      io.to(roomCode).emit('room:update', roomSummary(room))
    } else {
      // Nobody left → delete room
      rooms.delete(roomCode)
    }

    players.set(socket.id, { name: null, roomCode: null })
    console.log(`[room] ${socket.id} left ${roomCode}`)
  }
})

// ─── Start ───────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3001
httpServer.listen(PORT, () => {
  console.log(`\n🚀  Tic Tac Toe server running on port ${PORT}\n`)
})
