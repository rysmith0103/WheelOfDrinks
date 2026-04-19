import { useGame } from '../context/GameContext.jsx';

export default function Stats() {
  const { state, dispatch } = useGame();
  const { players, round, gameHistory } = state;

  const sorted = [...players].sort((a, b) => b.drinks - a.drinks);
  const maxDrinks = sorted[0]?.drinks || 1;

  const mvp = sorted[0];

  return (
    <div className="screen-stats anim-fade">
      <div className="screen-header">
        <button className="btn-back" onClick={() => dispatch({ type: 'NAVIGATE', screen: 'home' })}>
          ← Home
        </button>
      </div>

      <div className="stats-body">
        <div>
          <p className="label-gold">Session Recap</p>
          <h1
            className="display-lg"
            style={{ marginTop: '0.4rem', color: 'var(--white)' }}
          >
            THE<br /><span style={{ color: 'var(--red)' }}>DAMAGE</span>
          </h1>
        </div>

        <div className="stats-numbers">
          <div className="stat-block">
            <span className="stat-value">{Math.max(0, round - 1)}</span>
            <span className="stat-label">Rounds</span>
          </div>
          <div className="stat-block">
            <span className="stat-value">{players.length}</span>
            <span className="stat-label">Players</span>
          </div>
          <div className="stat-block">
            <span className="stat-value">{players.reduce((s, p) => s + p.drinks, 0)}</span>
            <span className="stat-label">Total Drinks</span>
          </div>
        </div>

        <div className="divider" />

        <p className="label-sm" style={{ marginBottom: '0.25rem' }}>Damage Taken</p>

        {sorted.map((player, i) => (
          <div
            key={player.id}
            className={`stats-player-card ${i === 0 && player.drinks > 0 ? 'is-mvp' : ''}`}
            style={{ position: 'relative' }}
          >
            {i === 0 && player.drinks > 0 && (
              <span
                className="badge badge-red"
                style={{ position: 'absolute', top: -10, right: 10, fontSize: '0.6rem' }}
              >
                Biggest Drinker
              </span>
            )}
            <div className="stats-player-dot" style={{ background: player.color }} />
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span className="stats-player-name">{player.name}</span>
                <div className="stats-player-drinks">
                  <span className="stats-drinks-count">{player.drinks}</span>
                  <span className="stats-drinks-label">drink{player.drinks !== 1 ? 's' : ''}</span>
                </div>
              </div>
              <div className="stats-bar-wrap">
                <div
                  className="stats-bar"
                  style={{
                    width: `${maxDrinks > 0 ? (player.drinks / maxDrinks) * 100 : 0}%`,
                    background: player.color,
                  }}
                />
              </div>
              {player.slots > 1 && (
                <p style={{ fontSize: '0.68rem', color: 'var(--gold)', marginTop: '0.3rem', fontFamily: 'Oswald, sans-serif', letterSpacing: '0.1em' }}>
                  +{player.slots - 1} MERCY SLOTS
                </p>
              )}
            </div>
          </div>
        ))}

        {gameHistory.length > 0 && (
          <>
            <div className="divider" />
            <p className="label-sm" style={{ marginBottom: '0.25rem' }}>Round History</p>
            {gameHistory.map((entry) => {
              const loser = players.find(p => p.id === entry.loserId);
              return (
                <div
                  key={entry.round}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.6rem 0',
                    borderBottom: '1px solid var(--border)',
                  }}
                >
                  <span
                    className="label-sm"
                    style={{ color: 'var(--muted)', minWidth: 56 }}
                  >
                    RND {entry.round}
                  </span>
                  {loser && (
                    <>
                      <div
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          background: loser.color,
                        }}
                      />
                      <span style={{ fontSize: '0.9rem', flex: 1 }}>{loser.name}</span>
                      <span className="badge badge-red">drank</span>
                    </>
                  )}
                </div>
              );
            })}
          </>
        )}
      </div>

      <div className="stats-footer">
        <button
          className="btn btn-primary"
          onClick={() => dispatch({ type: 'RESTART' })}
        >
          New Game
        </button>
      </div>
    </div>
  );
}
