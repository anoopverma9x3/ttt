import { useState } from 'react'
import './LeaderboardScreen.css'
import './shared.css'

const MEDALS = ['🥇', '🥈', '🥉']

export default function LeaderboardScreen({ leaderboard: rawLb, onBack }) {
  const [filter, setFilter] = useState('')
  const leaderboard = rawLb.filter(p =>
    p.name.toLowerCase().includes(filter.toLowerCase())
  )
  const winRate = (p) => p.games > 0 ? Math.round((p.wins / p.games) * 100) : 0

  return (
    <div className="screen-base lb-screen">
      <div className="blob blob-1" />
      <div className="blob blob-2" />

      {/* Nav */}
      <div className="top-nav">
        <button className="nav-icon-btn" onClick={onBack}>‹</button>
        <div className="nav-title">🏆 Leaderboard</div>
        <div style={{ width: 44 }} />
      </div>

      {/* Search */}
      <div className="lb-search-wrap">
        <input
          className="input-field lb-search"
          placeholder="🔍  Search players..."
          value={filter}
          onChange={e => setFilter(e.target.value)}
        />
      </div>

      {/* Top 3 podium */}
      {!filter && leaderboard.length >= 2 && (
        <div className="podium">
          <div className="podium-item podium-2">
            <div className="podium-avatar av-2">{leaderboard[1]?.name[0]?.toUpperCase()}</div>
            <div className="podium-name">{leaderboard[1]?.name}</div>
            <div className="podium-wins">{leaderboard[1]?.wins} W</div>
            <div className="podium-bar bar-2">🥈</div>
          </div>
          <div className="podium-item podium-1">
            <div className="crown">👑</div>
            <div className="podium-avatar av-1">{leaderboard[0]?.name[0]?.toUpperCase()}</div>
            <div className="podium-name">{leaderboard[0]?.name}</div>
            <div className="podium-wins">{leaderboard[0]?.wins} W</div>
            <div className="podium-bar bar-1">🥇</div>
          </div>
          {leaderboard.length >= 3 ? (
            <div className="podium-item podium-3">
              <div className="podium-avatar av-3">{leaderboard[2]?.name[0]?.toUpperCase()}</div>
              <div className="podium-name">{leaderboard[2]?.name}</div>
              <div className="podium-wins">{leaderboard[2]?.wins} W</div>
              <div className="podium-bar bar-3">🥉</div>
            </div>
          ) : <div style={{ flex: 1 }} />}
        </div>
      )}

      {/* Stats summary */}
      {!filter && rawLb.length > 0 && (
        <div className="lb-stats-row">
          <div className="lb-stat-pill">
            <span className="lsp-val">{rawLb.length}</span>
            <span className="lsp-label">Players</span>
          </div>
          <div className="lb-stat-pill">
            <span className="lsp-val">{rawLb.reduce((a,p)=>a+p.games,0)}</span>
            <span className="lsp-label">Games</span>
          </div>
          <div className="lb-stat-pill">
            <span className="lsp-val">{rawLb[0]?.name || '—'}</span>
            <span className="lsp-label">Top Player</span>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="lb-list-wrap">
        {leaderboard.length === 0 ? (
          <div className="lb-empty">
            <div className="lb-empty-icon">🏆</div>
            <div className="lb-empty-text">{filter ? 'No results' : 'No games played yet'}</div>
            <div className="lb-empty-sub">{filter ? 'Try a different name' : 'Play a game to see rankings here!'}</div>
          </div>
        ) : (
          <>
            <div className="lb-header-row">
              <span className="lh-rank">#</span>
              <span className="lh-name">Player</span>
              <span className="lh-stat">W</span>
              <span className="lh-stat">L</span>
              <span className="lh-stat">Win%</span>
            </div>
            {leaderboard.map((player, i) => (
              <div key={player.name} className={`lb-row ${i < 3 && !filter ? `lb-top-${i+1}` : ''}`}
                style={{ animationDelay: `${i * 0.04}s` }}>
                <span className="lb-rank">
                  {i < 3 && !filter ? MEDALS[i] : `${i+1}`}
                </span>
                <div className="lb-player">
                  <div className="lb-avatar" style={{ background: `hsl(${(i*73+200)%360}, 65%, 55%)` }}>
                    {player.name[0]?.toUpperCase()}
                  </div>
                  <div className="lb-player-info">
                    <span className="lb-pname">{player.name}</span>
                    <span className="lb-games">{player.games} games</span>
                  </div>
                </div>
                <span className="lb-stat win-stat">{player.wins}</span>
                <span className="lb-stat loss-stat">{player.losses}</span>
                <div className="lb-winrate-wrap">
                  <span className="lb-stat">{winRate(player)}%</span>
                  <div className="lb-bar-bg">
                    <div className="lb-bar-fill" style={{ width: `${winRate(player)}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  )
}
