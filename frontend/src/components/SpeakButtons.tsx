import { useEffect } from 'react';
import { speechPlayer } from '../audio/SpeechPlayer';
import { he } from '../i18n/he';

interface Props {
  text: string;
  /** Plays the text once when the exercise appears. */
  autoPlay?: boolean;
  large?: boolean;
}

export function SpeakButtons({ text, autoPlay = false, large = false }: Props) {
  useEffect(() => {
    if (!autoPlay) return;
    const timer = setTimeout(() => speechPlayer.speak(text), 350);
    return () => {
      clearTimeout(timer);
      speechPlayer.stop();
    };
  }, [text, autoPlay]);

  return (
    <div className="speak-buttons">
      <button
        type="button"
        className={large ? 'btn btn-speak btn-speak-large' : 'btn btn-speak'}
        onClick={() => speechPlayer.speak(text)}
        aria-label={he.exercise.listen}
      >
        🔊 {large && <span>{he.exercise.listen}</span>}
      </button>
      <button
        type="button"
        className="btn btn-ghost"
        onClick={() => speechPlayer.speak(text, { slow: true })}
        aria-label={he.exercise.listenSlow}
      >
        🐢 {he.exercise.listenSlow}
      </button>
    </div>
  );
}
