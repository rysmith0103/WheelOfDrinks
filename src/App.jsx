import { useGame } from './context/GameContext.jsx';
import MusicToggle from './components/MusicToggle.jsx';
import Home from './screens/Home.jsx';
import PlayerSetup from './screens/PlayerSetup.jsx';
import RoundIntro from './screens/RoundIntro.jsx';
import WheelScreen from './screens/WheelScreen.jsx';
import Result from './screens/Result.jsx';
import HowToPlay from './screens/HowToPlay.jsx';
import Stats from './screens/Stats.jsx';
import Settings from './screens/Settings.jsx';

const SCREENS = {
  home: Home,
  setup: PlayerSetup,
  roundIntro: RoundIntro,
  wheel: WheelScreen,
  result: Result,
  howToPlay: HowToPlay,
  stats: Stats,
  settings: Settings,
};

export default function App() {
  const { state } = useGame();
  const Screen = SCREENS[state.screen] || Home;

  return (
    <div className="app-shell">
      <div className="app-container">
        <Screen />
      </div>
      <MusicToggle />
    </div>
  );
}
