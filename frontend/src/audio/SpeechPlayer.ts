/** Reads English text aloud with the browser speech synthesis (nothing is pre-recorded). */
export class SpeechPlayer {
  private voice: SpeechSynthesisVoice | null = null;

  constructor(private readonly lang = 'en-US') {
    if (!this.isSupported()) return;
    this.pickVoice();
    speechSynthesis.addEventListener('voiceschanged', () => this.pickVoice());
  }

  isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  speak(text: string, { slow = false } = {}): void {
    if (!this.isSupported()) return;
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = this.lang;
    utterance.rate = slow ? 0.6 : 0.9;
    if (this.voice) utterance.voice = this.voice;
    speechSynthesis.speak(utterance);
  }

  stop(): void {
    if (this.isSupported()) speechSynthesis.cancel();
  }

  private pickVoice(): void {
    const voices = speechSynthesis.getVoices().filter((voice) => voice.lang.replace('_', '-').startsWith(this.lang));
    this.voice = voices.find((voice) => /google|natural|online/i.test(voice.name)) ?? voices[0] ?? null;
  }
}

export const speechPlayer = new SpeechPlayer();
