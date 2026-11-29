/**
 * Records the student's voice in memory only.
 * The recording is never uploaded: it is used for listening back, then released.
 */
export class VoiceRecorder {
  private stream: MediaStream | null = null;
  private recorder: MediaRecorder | null = null;
  private chunks: Blob[] = [];
  private url: string | null = null;

  static isSupported(): boolean {
    return typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;
  }

  async start(): Promise<void> {
    this.release();
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    this.chunks = [];
    this.recorder = new MediaRecorder(this.stream);
    this.recorder.addEventListener('dataavailable', (event) => this.chunks.push(event.data));
    this.recorder.start();
  }

  /** Stops recording and returns a temporary in-memory URL for playback. */
  stop(): Promise<string | null> {
    const recorder = this.recorder;
    if (!recorder || recorder.state === 'inactive') return Promise.resolve(this.url);
    return new Promise((resolve) => {
      recorder.addEventListener(
        'stop',
        () => {
          this.stopMicrophone();
          this.url = URL.createObjectURL(new Blob(this.chunks, { type: recorder.mimeType }));
          resolve(this.url);
        },
        { once: true },
      );
      recorder.stop();
    });
  }

  /** Deletes the recording from memory and turns the microphone off. */
  release(): void {
    if (this.recorder && this.recorder.state !== 'inactive') this.recorder.stop();
    this.stopMicrophone();
    if (this.url) URL.revokeObjectURL(this.url);
    this.url = null;
    this.chunks = [];
    this.recorder = null;
  }

  private stopMicrophone(): void {
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = null;
  }
}
