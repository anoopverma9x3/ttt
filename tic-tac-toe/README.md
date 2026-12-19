# 🎮 Tic Tac Toe

Real-time multiplayer Tic Tac Toe built with **React + Vite** (frontend) and **Node.js + Socket.io** (backend).

## Features
- 🤖 Single Player vs CPU (Easy / Medium / Hard)
- 👥 Local Multiplayer
- 🌐 Online Rooms with real-time sync
- 🏆 Live Leaderboard
- 💬 In-game Chat
- 📋 Move History
- 🔊 Sound Effects
- ⚙️ Settings (sound toggle)

## Tech Stack
| Layer | Tech |
|---|---|
| Frontend | React 19, Vite 8, CSS |
| Backend | Node.js, Express, Socket.io |
| Deploy (FE) | Vercel |
| Deploy (BE) | Render |

## Local Development

### Backend
```bash
cd server
npm install
npm run dev        # runs on http://localhost:3001
```

### Frontend
```bash
cd tic-tac-toe
npm install
npm run dev        # runs on http://localhost:5173
```

## Deployment

### Backend → Render
1. Push `server/` folder to a GitHub repo
2. Create a **Web Service** on [render.com](https://render.com)
3. Build command: `npm install`
4. Start command: `node index.js`
5. Add env var: `NODE_ENV=production`
6. Copy your Render URL

### Frontend → Vercel
1. Push `tic-tac-toe/` folder to a GitHub repo
2. Import on [vercel.com](https://vercel.com)
3. Add env var: `VITE_SERVER_URL=https://your-server.onrender.com`
4. Deploy

## Environment Variables

### Frontend (`.env.production`)
```
VITE_SERVER_URL=https://your-server.onrender.com
```

### Backend
```
NODE_ENV=production
PORT=10000        (Render sets this automatically)
```
