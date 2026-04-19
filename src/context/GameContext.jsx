import { createContext, useContext, useReducer } from 'react';

const PLAYER_COLORS = [
  '#E63946', '#F4A261', '#2A9D8F', '#8338EC',
  '#06D6A0', '#F4D35E', '#3A86FF', '#FF006E',
  '#FB5607', '#FFBE0B', '#8B2FC9', '#43AA8B',
];

export const initialState = {
  screen: 'home',
  players: [],
  round: 0,
  roundState: { remaining: [], safe: [] },
  lastLoser: null,
  gameHistory: [],
  settings: {
    soundEffects: true,
    vibration: true,
    nonAlcoholMode: false,
    alternatePenalty: false,
  },
};

function reducer(state, action) {
  switch (action.type) {
    case 'NAVIGATE':
      return { ...state, screen: action.screen };

    case 'ADD_PLAYER': {
      if (state.players.length >= 12) return state;
      const trimmed = action.name.trim();
      if (!trimmed) return state;
      const newPlayer = {
        id: Date.now() + Math.random(),
        name: trimmed,
        color: PLAYER_COLORS[state.players.length % PLAYER_COLORS.length],
        slots: 1,
        drinks: 0,
      };
      return { ...state, players: [...state.players, newPlayer] };
    }

    case 'REMOVE_PLAYER':
      return { ...state, players: state.players.filter(p => p.id !== action.id) };

    case 'START_GAME': {
      const remaining = state.players.map(p => p.id);
      return {
        ...state,
        screen: 'roundIntro',
        round: 1,
        lastLoser: null,
        roundState: { remaining, safe: [] },
        gameHistory: [],
      };
    }

    case 'GO_TO_WHEEL':
      return { ...state, screen: 'wheel' };

    case 'SPIN_RESULT': {
      const { playerId } = action;
      const newSafe = [...state.roundState.safe, playerId];
      const newRemaining = state.roundState.remaining.filter(id => id !== playerId);

      if (newRemaining.length === 1) {
        const loserId = newRemaining[0];
        const updatedPlayers = state.players.map(p =>
          p.id === loserId ? { ...p, drinks: p.drinks + 1, slots: p.slots + 1 } : p
        );
        const historyEntry = { round: state.round, loserId, safeOrder: newSafe };
        return {
          ...state,
          screen: 'result',
          players: updatedPlayers,
          lastLoser: loserId,
          roundState: { remaining: [loserId], safe: newSafe },
          gameHistory: [...state.gameHistory, historyEntry],
        };
      }

      return { ...state, roundState: { remaining: newRemaining, safe: newSafe } };
    }

    case 'NEXT_ROUND': {
      const remaining = state.players.map(p => p.id);
      return {
        ...state,
        screen: 'roundIntro',
        round: state.round + 1,
        roundState: { remaining, safe: [] },
      };
    }

    case 'END_GAME':
      return { ...state, screen: 'stats' };

    case 'RESTART':
      return { ...initialState, settings: state.settings };

    case 'UPDATE_SETTING':
      return { ...state, settings: { ...state.settings, [action.key]: action.value } };

    default:
      return state;
  }
}

const GameContext = createContext(null);

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  return (
    <GameContext.Provider value={{ state, dispatch }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  return useContext(GameContext);
}
