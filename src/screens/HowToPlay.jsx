import { useGame } from '../context/GameContext.jsx';

const RULES = [
  {
    title: 'Add Your Players',
    text: 'Everyone who wants to play throws their name in. Minimum two. Maximum twelve. No fake names. No mercy.',
  },
  {
    title: 'Spin the Wheel',
    text: 'One player hits spin. The wheel lands on someone — that person is SAFE and leaves the wheel for the round. Keep spinning until only one player remains.',
  },
  {
    title: 'Last One Standing Drinks',
    text: 'The final player left on the wheel takes the hit. Drink of your choice, duration of the group\'s choosing.',
  },
  {
    title: 'The Mercy Rule',
    text: 'The loser gets their name added to the wheel again — giving them more slots next round. More slots means a higher chance of going safe early. Lose three rounds in a row? You own four slots. The wheel protects its victims.',
  },
  {
    title: 'The 2 Rule',
    text: 'House rules say you can set custom penalties. Toggle "Alternate Penalty" in settings to swap drinking for dares, truths, or whatever your group decides.',
  },
  {
    title: 'Keep Playing',
    text: 'A game runs as many rounds as your group wants. Check Stats at the end to see who took the most damage this session.',
  },
];

export default function HowToPlay() {
  const { dispatch, state } = useGame();

  const backScreen = state.round > 0 ? 'roundIntro' : 'home';

  return (
    <div className="screen-howtoplay anim-fade">
      <div className="screen-header">
        <button className="btn-back" onClick={() => dispatch({ type: 'NAVIGATE', screen: backScreen })}>
          ← Back
        </button>
      </div>

      <div className="howtoplay-body">
        <div>
          <p className="label-gold">The Rules</p>
          <h1 className="display-lg howtoplay-title" style={{ marginTop: '0.4rem' }}>
            HOW TO<br /><span className="gold">PLAY</span>
          </h1>
        </div>

        {RULES.map((rule, i) => (
          <div className="rule-item" key={i}>
            <span className="rule-number">0{i + 1}</span>
            <div>
              <p className="rule-title">{rule.title}</p>
              <p className="rule-text">{rule.text}</p>
            </div>
          </div>
        ))}

        <div
          className="card"
          style={{
            borderColor: 'rgba(204,41,54,0.3)',
            background: 'rgba(204,41,54,0.05)',
            marginTop: '0.5rem',
          }}
        >
          <p className="label-sm" style={{ marginBottom: '0.4rem', color: 'var(--red)' }}>
            Disclaimer
          </p>
          <p style={{ fontSize: '0.8rem', color: 'var(--muted)', lineHeight: 1.6 }}>
            Wheel of Drinks is intended for adults of legal drinking age. Play responsibly.
            Know your limits. Look after your crew.
          </p>
        </div>
      </div>
    </div>
  );
}
