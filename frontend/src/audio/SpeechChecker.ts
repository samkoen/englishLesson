export interface SpeechCheckResult {
  /** What the recogniser heard, or null if nothing was understood. */
  transcript: string | null;
  /** Score between 0 and 100. */
  score: number;
}

/**
 * Checks what the student said. The browser implementation only knows whether
 * the words were recognised; a paid pronunciation service (e.g. Azure Pronunciation
 * Assessment) can later implement this same interface.
 */
export interface SpeechChecker {
  isSupported(): boolean;
  /** Listens once until the student stops talking. */
  listen(expected: string, accepted: string[]): Promise<SpeechCheckResult>;
  abort(): void;
}

// ---- Browser implementation (Chrome / Edge) ----

interface RecognitionAlternative {
  transcript: string;
}
interface RecognitionResultEvent {
  results: ArrayLike<ArrayLike<RecognitionAlternative>>;
}
interface BrowserRecognition {
  lang: string;
  maxAlternatives: number;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: RecognitionResultEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  abort(): void;
}
type RecognitionConstructor = new () => BrowserRecognition;

function recognitionConstructor(): RecognitionConstructor | undefined {
  const scope = window as unknown as Record<string, RecognitionConstructor | undefined>;
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition;
}

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}' ]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function editDistance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diagonal = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const saved = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonal = saved;
    }
  }
  return row[b.length];
}

/** Compares what was heard with the expected text: exact match = 100. */
export function scoreTranscript(heard: string, expected: string, accepted: string[] = []): number {
  const said = normalize(heard);
  const saidWords = said.split(' ');
  if ([expected, ...accepted].map(normalize).includes(said)) return 100;
  // Single letters: recognisers often return "bee" or "letter b" instead of "b".
  if (accepted.map(normalize).some((form) => form && saidWords.includes(form))) return 100;
  const target = normalize(expected);
  const letters = 1 - editDistance(said, target) / Math.max(said.length, target.length, 1);
  const expectedWords = target.split(' ');
  const heardWords = new Set(saidWords);
  const words = expectedWords.filter((word) => heardWords.has(word)).length / expectedWords.length;
  return Math.round(Math.max(0, letters, words) * 100);
}

export class BrowserSpeechChecker implements SpeechChecker {
  private recognition: BrowserRecognition | null = null;

  isSupported(): boolean {
    return recognitionConstructor() !== undefined;
  }

  listen(expected: string, accepted: string[]): Promise<SpeechCheckResult> {
    const Recognition = recognitionConstructor();
    if (!Recognition) return Promise.resolve({ transcript: null, score: 0 });
    return new Promise((resolve) => {
      const recognition = new Recognition();
      this.recognition = recognition;
      recognition.lang = 'en-US';
      recognition.maxAlternatives = 5;
      recognition.interimResults = false;
      recognition.continuous = false;
      let best: SpeechCheckResult = { transcript: null, score: 0 };
      recognition.onresult = (event) => {
        for (const alternative of Array.from(event.results[0] ?? [])) {
          const score = scoreTranscript(alternative.transcript, expected, accepted);
          if (best.transcript === null || score > best.score) best = { transcript: alternative.transcript, score };
        }
      };
      recognition.onerror = () => undefined;
      recognition.onend = () => {
        this.recognition = null;
        resolve(best);
      };
      recognition.start();
    });
  }

  abort(): void {
    this.recognition?.abort();
    this.recognition = null;
  }
}

export const speechChecker: SpeechChecker = new BrowserSpeechChecker();
