# Tic Tac Toe — Backend

Node.js + Express + Socket.io real-time server.

## Endpoints
- `GET /health` — server status
- `GET /leaderboard` — global leaderboard JSON

## Socket Events
| Event | Direction | Description |
|---|---|---|
| `room:create` | Client→Server | Create a new room |
| `room:join` | Client→Server | Join existing room |
| `room:get` | Client→Server | Fetch room state |
| `room:leave` | Client→Server | Leave room |
| `game:move` | Client→Server | Make a move |
| `game:rematch` | Client→Server | Request rematch |
| `chat:message` | Both | Send/receive chat |
| `room:update` | Server→Client | Broadcast room state |
| `room:guestJoined` | Server→Client | Guest joined notification |
| `room:playerLeft` | Server→Client | Player left notification |
| `leaderboard:update` | Server→Client | Live leaderboard push |

## Deploy on Render
- Build: `npm install`
- Start: `node index.js`
- Env: `NODE_ENV=production`
