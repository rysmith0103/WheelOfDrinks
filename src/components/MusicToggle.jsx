import { useMusic } from '../hooks/useMusic.js';

export default function MusicToggle() {
  const { isPlaying, toggle } = useMusic();

  return (
    <button
      className={`music-toggle${isPlaying ? ' playing' : ''}`}
      onClick={toggle}
      title={isPlaying ? 'Mute music' : 'Play music'}
      aria-label={isPlaying ? 'Mute music' : 'Play music'}
    >
      <span className="music-toggle-icon">♪</span>
      {isPlaying && (
        <>
          <span className="music-bar bar-1" />
          <span className="music-bar bar-2" />
          <span className="music-bar bar-3" />
        </>
      )}
    </button>
  );
}
