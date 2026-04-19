import { useState, useCallback, useRef } from 'react';
import { useGame } from '../context/GameContext.jsx';
import SpinningWheel from '../components/SpinningWheel.jsx';

const SAFE_QUIPS = [
  "Lucky bastard.",
  "Not today.",
  "Fate smiles. For now.",
  "Spared by the wheel.",
  "The algorithm shows mercy.",
  "Walks free. For now.",
  "Dodged. Barely.",
  "The wheel is kind. Tonight.",
  "Statistically protected.",
  "Escapes again.",
];

let quipIdx = 0;

export default function WheelScreen() {
  const { state, dispatch } = useGame();
  const { round, roundState, players, settings, lastLoser } = state;
  const { remaining, safe } = roundState;

  const [safePlayer, setSafePlayer] = useState(null);
  const [spinning, setSpinning] = useState(false);
  const wheelRef = useRef(null);

  const remainingPlayers = players.filter(p => remaining.includes(p.id));
  const lastLoserPlayer = lastLoser ? players.find(p => p.id === lastLoser) : null;

  const handleSpinResult = useCallback((winner) => {
    setSpinning(false);
    setSafePlayer(winner);
  }, []);

  const handleSpin = () => {
    if (spinning || safePlayer) return;
    setSpinning(true);
    wheelRef.current?.startSpin();
  };

  const confirmSafe = () => {
    if (!safePlayer) return;
    const playerId = safePlayer.id;
    setSafePlayer(null);
    dispatch({ type: 'SPIN_RESULT', playerId });
  };

  const totalSlots = remainingPlayers.reduce((sum, p) => sum + p.slots, 0);
  const quip = SAFE_QUIPS[(quipIdx++) % SAFE_QUIPS.length];

  return (
    <div className="screen-wheel anim-fade">
      <div className="wheel-topbar">
        <button
          className="btn-back"
          onClick={() => dispatch({ type: 'END_GAME' })}
        >
          ✕ End
        </button>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <span className="wheel-topbar-info">RND {round}</span>
          <span className="wheel-topbar-info" style={{ color: 'var(--gold)' }}>
            {remaining.length} LEFT
          </span>
        </div>
      </div>

      <div className="wheel-body">
        {lastLoserPlayer && lastLoserPlayer.slots > 1 && (
          <p className="wheel-slots-text">
            {lastLoserPlayer.name.toUpperCase()} HAS +{lastLoserPlayer.slots - 1}{' '}
            {lastLoserPlayer.slots - 1 === 1 ? 'SLOT' : 'SLOTS'}
          </p>
        )}

        <SpinningWheel
          ref={wheelRef}
          players={remainingPlayers}
          onSpinResult={handleSpinResult}
          soundEnabled={settings.soundEffects}
        />

        <p className="label-sm" style={{ marginTop: '0.5rem' }}>
          {remaining.length} on the wheel · {totalSlots} total slots
        </p>

        <div className="wheel-spin-btn">
          <button
            className="btn btn-primary"
            style={{
              fontSize: '1.3rem',
              letterSpacing: '0.25em',
              paddingTop: '1.1rem',
              paddingBottom: '1.1rem',
            }}
            disabled={spinning || !!safePlayer}
            onClick={handleSpin}
          >
            {spinning ? 'SPINNING…' : 'SPIN'}
          </button>
        </div>
      </div>

      {/* Safe result overlay */}
      {safePlayer && (
        <div className="safe-overlay">
          <p className="label-gold">Safe this round</p>

          <h2
            className="display-xl"
            style={{ color: safePlayer.color, textShadow: `0 0 40px ${safePlayer.color}55` }}
          >
            {safePlayer.name.toUpperCase()}
          </h2>

          <p className="serif-italic" style={{ color: 'var(--muted)', fontSize: '0.95rem' }}>
            {quip}
          </p>

          {safe.length > 0 && (
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.4rem',
                justifyContent: 'center',
                marginTop: '0.25rem',
                maxWidth: '320px',
              }}
            >
              {safe.map(id => {
                const p = players.find(pl => pl.id === id);
                return p ? (
                  <span
                    key={id}
                    className="badge"
                    style={{
                      background: p.color + '22',
                      color: p.color,
                      border: `1px solid ${p.color}44`,
                    }}
                  >
                    ✓ {p.name}
                  </span>
                ) : null;
              })}
            </div>
          )}

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem',
              width: '100%',
              maxWidth: '280px',
              marginTop: '1rem',
            }}
          >
            <button className="btn btn-primary" onClick={confirmSafe}>
              {remaining.length > 1 ? 'Next Spin →' : 'See Who Drinks →'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
