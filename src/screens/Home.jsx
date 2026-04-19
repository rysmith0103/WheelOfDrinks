import { useGame } from '../context/GameContext.jsx';

function WheelIcon() {
  return (
    <svg viewBox="0 0 120 120" width="96" height="96" aria-hidden="true">
      <circle cx="60" cy="60" r="56" fill="none" stroke="#C9A535" strokeWidth="2.5" />
      <circle cx="60" cy="60" r="48" fill="none" stroke="#2a2a2a" strokeWidth="1" />
      {[0, 60, 120, 180, 240, 300].map((deg, i) => {
        const rad = (deg * Math.PI) / 180;
        return (
          <line
            key={i}
            x1="60" y1="60"
            x2={60 + 48 * Math.cos(rad)}
            y2={60 + 48 * Math.sin(rad)}
            stroke="#C9A535"
            strokeWidth="1.5"
            opacity="0.5"
          />
        );
      })}
      {[0, 120, 240].map((deg, i) => {
        const start = (deg * Math.PI) / 180;
        const end = ((deg + 60) * Math.PI) / 180;
        const r = 46;
        const x1 = 60 + r * Math.cos(start);
        const y1 = 60 + r * Math.sin(start);
        const x2 = 60 + r * Math.cos(end);
        const y2 = 60 + r * Math.sin(end);
        return (
          <path
            key={i}
            d={`M 60 60 L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`}
            fill="#CC2936"
            opacity="0.85"
          />
        );
      })}
      <circle cx="60" cy="60" r="11" fill="#C9A535" />
      <circle cx="60" cy="60" r="6" fill="#0a0a0a" />
      <circle cx="60" cy="60" r="3" fill="#C9A535" />
    </svg>
  );
}

export default function Home() {
  const { dispatch } = useGame();

  return (
    <div className="screen-home anim-fade">
      <div className="home-logo">
        <WheelIcon />
      </div>

      <div>
        <h1 className="home-title">
          <span>WHEEL</span>
          <span>OF</span>
          <span className="gold">DRINKS</span>
        </h1>
        <p className="home-tagline" style={{ marginTop: '0.75rem' }}>
          • ONE SPIN. ONE SIPS •
        </p>
      </div>

      <div className="home-buttons">
        <button
          className="btn btn-primary"
          onClick={() => dispatch({ type: 'NAVIGATE', screen: 'setup' })}
        >
          Start Game
        </button>
        <button
          className="btn btn-ghost"
          onClick={() => dispatch({ type: 'NAVIGATE', screen: 'howToPlay' })}
        >
          How to Play
        </button>
        <button
          className="btn btn-ghost"
          onClick={() => dispatch({ type: 'NAVIGATE', screen: 'settings' })}
          style={{ fontSize: '0.85rem' }}
        >
          House Rules
        </button>
      </div>

      <p className="home-footer">DRINK RESPONSIBLY &nbsp;•&nbsp; 21+</p>
    </div>
  );
}
