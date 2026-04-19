import { useState } from 'react';
import { useGame } from '../context/GameContext.jsx';

export default function PlayerSetup() {
  const { state, dispatch } = useGame();
  const { players } = state;
  const [name, setName] = useState('');

  const addPlayer = () => {
    const trimmed = name.trim();
    if (!trimmed || players.length >= 12) return;
    dispatch({ type: 'ADD_PLAYER', name: trimmed });
    setName('');
  };

  const handleKey = (e) => {
    if (e.key === 'Enter') addPlayer();
  };

  const canStart = players.length >= 2;

  return (
    <div className="screen-setup anim-fade">
      <div className="screen-header">
        <button className="btn-back" onClick={() => dispatch({ type: 'NAVIGATE', screen: 'home' })}>
          ← Back
        </button>
        <span className="setup-count">{players.length}/12 PLAYERS</span>
      </div>

      <div className="setup-body">
        <div>
          <p className="label-sm" style={{ marginBottom: '0.5rem' }}>WHO'S DRINKING TONIGHT?</p>
          <h2 className="display-md setup-title">
            Add your<br />
            <span className="gold">victims.</span>
          </h2>
          <p className="text-muted" style={{ fontSize: '0.8rem', marginTop: '0.4rem' }}>
            Minimum 2. Maximum 12. No mercy.
          </p>
        </div>

        <div className="input-row">
          <input
            className="input-field"
            type="text"
            placeholder="Enter a name…"
            value={name}
            maxLength={20}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={handleKey}
          />
          <button
            className="btn-add"
            onClick={addPlayer}
            disabled={!name.trim() || players.length >= 12}
          >
            +
          </button>
        </div>

        {players.length > 0 && (
          <ul className="player-list">
            {players.map((p) => (
              <li key={p.id} className="player-item">
                <div className="player-dot" style={{ background: p.color }} />
                <span className="player-item-name">{p.name}</span>
                <button
                  className="btn-remove"
                  onClick={() => dispatch({ type: 'REMOVE_PLAYER', id: p.id })}
                  aria-label={`Remove ${p.name}`}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}

        {players.length === 0 && (
          <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--muted)' }}>
            <p style={{ fontSize: '0.85rem' }}>No victims yet.<br />Add at least 2 to start.</p>
          </div>
        )}
      </div>

      <div className="setup-footer">
        <button
          className="btn btn-primary"
          disabled={!canStart}
          onClick={() => dispatch({ type: 'START_GAME' })}
        >
          Spin the Wheel →
        </button>
      </div>
    </div>
  );
}
