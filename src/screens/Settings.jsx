import { useGame } from '../context/GameContext.jsx';

export default function Settings() {
  const { state, dispatch } = useGame();
  const { settings, round } = state;

  const update = (key, value) => dispatch({ type: 'UPDATE_SETTING', key, value });
  const backScreen = round > 0 ? 'roundIntro' : 'home';

  return (
    <div className="screen-settings anim-fade">
      <div className="screen-header">
        <button className="btn-back" onClick={() => dispatch({ type: 'NAVIGATE', screen: backScreen })}>
          ← Back
        </button>
      </div>

      <div className="settings-body">
        <div>
          <p className="label-gold">Settings</p>
          <h1 className="display-lg" style={{ marginTop: '0.4rem', color: 'var(--white)' }}>
            HOUSE<br /><span style={{ color: 'var(--gold)' }}>RULES</span>
          </h1>
        </div>

        <div>
          <p className="settings-section-title">Feedback</p>
          <div className="card settings-section">
            <Toggle
              label="Sound Effects"
              desc="Spin tick, chime, drink moan."
              checked={settings.soundEffects}
              onChange={(v) => update('soundEffects', v)}
            />
            <Toggle
              label="Vibration"
              desc="Haptic buzz on every tick. Feel the dread."
              checked={settings.vibration}
              onChange={(v) => update('vibration', v)}
            />
          </div>
        </div>

        <div>
          <p className="settings-section-title">Gameplay</p>
          <div className="card settings-section">
            <Toggle
              label="Non-Alcohol Mode"
              desc='Replaces "drinks" with "sips". Same game, different stakes.'
              checked={settings.nonAlcoholMode}
              onChange={(v) => update('nonAlcoholMode', v)}
            />
            <Toggle
              label="Alternate Penalty"
              desc="Loser picks their own dare or embarrassing truth."
              checked={settings.alternatePenalty}
              onChange={(v) => update('alternatePenalty', v)}
            />
          </div>
        </div>

        <div>
          <p className="settings-section-title">House Rules (Suggestions)</p>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {[
              'No phones during spin',
              'Loser picks the chaser',
              'Three rounds in hard mode = double drink',
              'Last person safe buys the next round',
            ].map((rule, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  gap: '0.75rem',
                  alignItems: 'flex-start',
                  paddingTop: i > 0 ? '0.6rem' : 0,
                  borderTop: i > 0 ? '1px solid var(--border)' : 'none',
                }}
              >
                <span style={{ color: 'var(--gold)', fontSize: '0.7rem', marginTop: '2px', fontFamily: 'Oswald', letterSpacing: '0.1em' }}>
                  0{i + 1}
                </span>
                <span style={{ fontSize: '0.85rem', color: 'var(--muted)', lineHeight: 1.5 }}>{rule}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Toggle({ label, desc, checked, onChange }) {
  return (
    <div className="toggle-row">
      <div className="toggle-label">
        <span className="toggle-label-text">{label}</span>
        <span className="toggle-label-desc">{desc}</span>
      </div>
      <label className="toggle">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className="toggle-slider" />
      </label>
    </div>
  );
}
