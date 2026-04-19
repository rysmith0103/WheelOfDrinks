import { useGame } from '../context/GameContext.jsx';

const CASUALTY_QUOTES = [
  "The algorithm is not your friend.",
  "Statistics don't care about your feelings.",
  "Fate has a twisted sense of humour.",
  "Mathematically inevitable.",
  "The wheel remembers.",
  "No mercy from the numbers.",
  "Luck is just probability you haven't accepted yet.",
  "The house always wins. Tonight, the house is the wheel.",
];

export default function RoundIntro() {
  const { state, dispatch } = useGame();
  const { round, lastLoser, players } = state;

  const loser = lastLoser ? players.find(p => p.id === lastLoser) : null;
  const quote = CASUALTY_QUOTES[(round + lastLoser) % CASUALTY_QUOTES.length];

  return (
    <div className="screen-roundintro anim-fade">
      <div
        style={{
          position: 'absolute',
          top: '1rem',
          right: '1.25rem',
          display: 'flex',
          gap: '0.75rem',
        }}
      >
        <button
          className="btn-back"
          style={{ fontSize: '0.7rem' }}
          onClick={() => dispatch({ type: 'NAVIGATE', screen: 'settings' })}
        >
          Rules
        </button>
        <button
          className="btn-back"
          style={{ fontSize: '0.7rem' }}
          onClick={() => dispatch({ type: 'END_GAME' })}
        >
          End Game
        </button>
      </div>

      <div>
        <p className="round-label">Round</p>
        <div className="round-number">{round}</div>
      </div>

      {loser ? (
        <div className="round-casualty-card">
          <p className="label-sm">Last Round's Casualty</p>
          <div
            className="casualty-name"
            style={{ color: loser.color }}
          >
            {loser.name.toUpperCase()}
          </div>
          <span className="badge badge-green">
            +{loser.slots - 1} extra {loser.slots - 1 === 1 ? 'slot' : 'slots'} on the wheel
          </span>
          <p className="casualty-quote">"{quote}"</p>
        </div>
      ) : (
        <div className="round-casualty-card">
          <p className="label-sm">First round</p>
          <p className="casualty-quote" style={{ textAlign: 'center' }}>
            "{round === 1 ? 'Nobody is safe tonight.' : 'May the odds be never in your favour.'}"
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', justifyContent: 'center', marginTop: '0.25rem' }}>
            {players.map(p => (
              <span
                key={p.id}
                className="badge"
                style={{
                  background: p.color + '22',
                  color: p.color,
                  border: `1px solid ${p.color}44`,
                }}
              >
                {p.name}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="round-btn-wrap">
        <button
          className="btn btn-primary"
          onClick={() => dispatch({ type: 'GO_TO_WHEEL' })}
        >
          Go to Wheel
        </button>
      </div>
    </div>
  );
}
