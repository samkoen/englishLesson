import { useEffect, useRef, useState } from 'react';
import { speechChecker, type SpeechCheckResult } from '../audio/SpeechChecker';
import { speechPlayer } from '../audio/SpeechPlayer';
import { VoiceRecorder } from '../audio/VoiceRecorder';
import { En } from '../components/En';
import { Instruction } from '../components/Instruction';
import { he } from '../i18n/he';
import type { ExerciseProps } from './types';

type Phase = 'idle' | 'recording' | 'done';

/** Self-assessment scores, used only when the browser cannot recognise speech. */
const SELF_GOOD = 80;
const SELF_UNSURE = 40;

export function ReadAloud({ payload, disabled, onSubmit }: ExerciseProps<'read-aloud'>) {
  const recorder = useRef(new VoiceRecorder());
  const [phase, setPhase] = useState<Phase>('idle');
  const [recordingUrl, setRecordingUrl] = useState<string | null>(null);
  const [result, setResult] = useState<SpeechCheckResult | null>(null);
  const [micError, setMicError] = useState(false);
  const canRecognise = speechChecker.isSupported();
  const canRecord = VoiceRecorder.isSupported();

  // The recording only lives in memory and is deleted when the exercise is left.
  useEffect(() => {
    const current = recorder.current;
    return () => {
      speechChecker.abort();
      current.release();
    };
  }, []);

  const startRecording = async () => {
    setMicError(false);
    setResult(null);
    setRecordingUrl(null);
    speechPlayer.stop();
    try {
      if (canRecord) await recorder.current.start();
    } catch {
      setMicError(true);
      return;
    }
    setPhase('recording');
    if (canRecognise) {
      const heard = await speechChecker.listen(payload.text, payload.accept);
      await finishRecording();
      setResult(heard);
    }
  };

  const finishRecording = async () => {
    const url = canRecord ? await recorder.current.stop() : null;
    setRecordingUrl(url);
    setPhase('done');
  };

  const send = (score: number, transcript: string | null) => {
    recorder.current.release();
    setRecordingUrl(null);
    onSubmit({ transcript, score });
  };

  return (
    <div className="exercise">
      <Instruction text={payload.instructionHe} />
      <p className="read-text" dir="ltr" lang="en">
        {payload.text}
      </p>
      {payload.hintHe && <p className="hint">💡 {payload.hintHe}</p>}

      <div className="actions">
        <button type="button" className="btn btn-ghost" onClick={() => speechPlayer.speak(payload.text)}>
          🔊 {he.exercise.playModel}
        </button>
        {phase === 'recording' ? (
          <button type="button" className="btn btn-record recording" onClick={finishRecording} disabled={canRecognise}>
            ⏺ {canRecognise ? he.exercise.recording : he.exercise.stop}
          </button>
        ) : (
          <button type="button" className="btn btn-record" disabled={disabled} onClick={startRecording}>
            🎤 {phase === 'done' ? he.exercise.tryAgain : he.exercise.record}
          </button>
        )}
      </div>

      {micError && <p className="error">{he.exercise.micDenied}</p>}
      {recordingUrl && (
        <div className="playback">
          <span>{he.exercise.playMine}</span>
          <audio src={recordingUrl} controls />
        </div>
      )}

      {phase === 'done' && canRecognise && result && (
        <div className="speech-result">
          {result.transcript ? (
            <p>
              {he.exercise.heard} <En className="heard">{result.transcript}</En> · <strong>{result.score}</strong>
            </p>
          ) : (
            <p className="hint">{he.exercise.notHeard}</p>
          )}
          <button type="button" className="btn btn-primary" disabled={disabled} onClick={() => send(result.score, result.transcript)}>
            {he.exercise.send}
          </button>
        </div>
      )}

      {phase === 'done' && !canRecognise && (
        <div className="speech-result">
          <p className="hint">{he.exercise.selfCheckQuestion}</p>
          <div className="actions">
            <button type="button" className="btn btn-ghost" disabled={disabled} onClick={() => send(SELF_UNSURE, null)}>
              {he.exercise.selfUnsure}
            </button>
            <button type="button" className="btn btn-primary" disabled={disabled} onClick={() => send(SELF_GOOD, null)}>
              {he.exercise.selfGood}
            </button>
          </div>
        </div>
      )}

      <p className="privacy">🔒 {he.exercise.privacy}</p>
      {!canRecognise && <p className="hint small">{he.exercise.speechUnsupported}</p>}
    </div>
  );
}
