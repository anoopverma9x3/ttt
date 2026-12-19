
import { useState, useEffect } from 'react'
import HomeScreen from './components/HomeScreen'
import GameScreen from './components/GameScreen'
import LeaderboardScreen from './components/LeaderboardScreen'
import RoomScreen from './components/RoomScreen'
import SettingsScreen from './components/SettingsScreen'
import { connectSocket } from './services/socket'
import './App.css'

export default function App() {
  const [screen, setScreen] = useState('home')
  const [gameConfig, setGameConfig] = useState(null)
  const [leaderboard, setLeaderboard] = useState([])
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    const s = connectSocket()

    const handleConnect = () => setConnected(true)
    const handleDisconnect = () => setConnected(false)
    const handleLeaderboard = (data) => setLeaderboard(data)

    s.on('connect', handleConnect)
    s.on('disconnect', handleDisconnect)
    s.on('leaderboard:update', handleLeaderboard)

    fetch('https://ttt-2-5lgb.onrender.com/leaderboard')
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch leaderboard')
        return res.json()
      })
      .then(setLeaderboard)
      .catch(err => console.error('Leaderboard error:', err))

    return () => {
      s.off('connect', handleConnect)
      s.off('disconnect', handleDisconnect)
      s.off('leaderboard:update', handleLeaderboard)
    }
  }, [])

  const startGame = (config) => {
    setGameConfig(config)
    setScreen('game')
  }

  return (
    <div className="app-bg">
      <div className={`conn-badge ${connected ? 'conn-on' : 'conn-off'}`}>
        <span className="conn-dot" />
        {connected ? 'Online' : 'Offline'}
      </div>

      <div className="phone-frame">
        {screen === 'home' && (
          <HomeScreen
            onStart={startGame}
            onLeaderboard={() => setScreen('leaderboard')}
            onRoom={() => setScreen('room')}
            onSettings={() => setScreen('settings')}
          />
        )}

        {screen === 'game' && (
          <GameScreen config={gameConfig} onHome={() => setScreen('home')} />
        )}

        {screen === 'leaderboard' && (
          <LeaderboardScreen
            leaderboard={leaderboard}
            onBack={() => setScreen('home')}
          />
        )}

        {screen === 'room' && (
          <RoomScreen onBack={() => setScreen('home')} onStart={startGame} />
        )}

        {screen === 'settings' && (
          <SettingsScreen onBack={() => setScreen('home')} />
        )}
      </div>
    </div>
  )
}
