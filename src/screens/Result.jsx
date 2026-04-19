import { useGame } from '../context/GameContext.jsx';

const LOSER_LINES = [
  "Statistical inevitability.",
  "The wheel has spoken.",
  "No appeals. No mercy.",
  "Fate is blind. And thirsty.",
  "The algorithm never lies.",
  "Mathematics is cruel.",
  "Destiny, delivered cold.",
  "The house wins again.",
];

export default function Result() {
  const { state, dispatch } = useGame();
  const { round, roundState, players, lastLoser, settings } = state;

  const { safe } = roundState;
  const loser = players.find(p => p.id === lastLoser);

  const line = LOSER_LINES[round % LOSER_LINES.length];
  const drinkWord = settings.nonAlcoholMode ? 'SIPS' : 'DRINKS';
  const penalty = settings.alternatePenalty ? 'does the dare' : drinkWord;

  const safeInOrder = safe.map(id => players.find(p => p.id === id)).filter(Boolean);

  return (
    <div className="screen-result anim-fade">
      <div className="result-body">
        <p className="label-sm">Round {round} · Verdict</p>

        <div className="result-verdict">
          <div className="result-name">
            {loser ? loser.name.toUpperCase() : '???'}
          </div>
          <div className="result-action">{penalty}.</div>
          <p className="result-tagline" style={{ marginTop: '0.5rem' }}>{line}</p>
        </div>

        {safeInOrder.length > 0 && (
          <div className="result-safe-list">
            <p className="result-safe-title">Safe order</p>

            {safeInOrder.map((p, i) => (
              <div key={p.id} className="result-safe-item">
                <span className="safe-rank">#{i + 1}</span>
                <div
                  className="player-dot"
                  style={{ background: p.color, minWidth: 10, width: 10, height: 10, borderRadius: '50%' }}
                />
                <span className="safe-name">{p.name}</span>
                <span className="safe-badge" style={{ color: 'var(--green)' }}>SAFE</span>
              </div>
            ))}

            {loser && (
              <div className="result-safe-item loser">
                <span className="safe-rank">
                  #{safeInOrder.length + 1}
                </span>
                <div
                  className="player-dot"
                  style={{ background: loser.color, minWidth: 10, width: 10, height: 10, borderRadius: '50%' }}
                />
                <span className="safe-name">{loser.name}</span>
                <span className="safe-badge" style={{ color: 'var(--red)' }}>DRINKS</span>
              </div>
            )}
          </div>
        )}

        {loser && loser.slots > 1 && (
          <div
            className="card"
            style={{
              textAlign: 'center',
              borderColor: 'var(--border-gold)',
              maxWidth: 320,
              width: '100%',
            }}
          >
            <p className="label-gold" style={{ marginBottom: '0.3rem' }}>Mercy Rule</p>
            <p style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
              <span style={{ color: loser.color, fontWeight: 600 }}>{loser.name}</span> now has{' '}
              <span style={{ color: 'var(--gold)' }}>{loser.slots} slots</span> on the wheel.
              <br />Lower chance of losing next round.
            </p>
          </div>
        )}
      </div>

      <div className="result-footer">
        <button
          className="btn btn-primary"
          onClick={() => dispatch({ type: 'NEXT_ROUND' })}
        >
          Next Round →
        </button>
        <button
          className="btn btn-danger"
          onClick={() => dispatch({ type: 'END_GAME' })}
        >
          End Game
        </button>
      </div>
    </div>
  );
}
