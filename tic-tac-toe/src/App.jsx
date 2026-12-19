import { useState, useEffect } from 'react'
import HomeScreen        from './components/HomeScreen'
import GameScreen        from './components/GameScreen'
import LeaderboardScreen from './components/LeaderboardScreen'
import RoomScreen        from './components/RoomScreen'
import SettingsScreen    from './components/SettingsScreen'
import { connectSocket, getSocket } from './services/socket'
import './App.css'

export default function App() {
  const [screen,      setScreen]      = useState('home')
  const [gameConfig,  setGameConfig]  = useState(null)
  const [leaderboard, setLeaderboard] = useState([])
  const [connected,   setConnected]   = useState(false)

  useEffect(() => {
    const s = connectSocket()
    s.on('connect',    () => setConnected(true))
    s.on('disconnect', () => setConnected(false))
    s.on('leaderboard:update', setLeaderboard)

    fetch('http://localhost:3001/leaderboard')
      .then(r => r.json()).then(setLeaderboard).catch(() => {})

    return () => {
      s.off('connect')
      s.off('disconnect')
      s.off('leaderboard:update')
    }
  }, [])

  const startGame = (config) => { setGameConfig(config); setScreen('game') }

  return (
    <div className="app-bg">
      <div className={`conn-badge ${connected ? 'conn-on' : 'conn-off'}`}>
        <span className="conn-dot" />
        {connected ? 'Online' : 'Offline'}
      </div>

      <div className="phone-frame">
        {screen === 'home'        && <HomeScreen onStart={startGame} onLeaderboard={() => setScreen('leaderboard')} onRoom={() => setScreen('room')} onSettings={() => setScreen('settings')} />}
        {screen === 'game'        && <GameScreen config={gameConfig} onHome={() => setScreen('home')} />}
        {screen === 'leaderboard' && <LeaderboardScreen leaderboard={leaderboard} onBack={() => setScreen('home')} />}
        {screen === 'room'        && <RoomScreen onBack={() => setScreen('home')} onStart={startGame} />}
        {screen === 'settings'    && <SettingsScreen onBack={() => setScreen('home')} />}
      </div>
    </div>
  )
}
