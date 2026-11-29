import { BuildWordChecker } from './checkers/build-word.checker';
import { DictationChecker } from './checkers/dictation.checker';
import { FillBlankChecker } from './checkers/fill-blank.checker';
import { FlashcardChecker } from './checkers/flashcard.checker';
import { ListenAndChooseChecker } from './checkers/listen-and-choose.checker';
import { MatchPairsChecker } from './checkers/match-pairs.checker';
import { OrderWordsChecker } from './checkers/order-words.checker';

describe('exercise checkers', () => {
  it('listen-and-choose hides the answer and grades the choice', () => {
    const checker = new ListenAndChooseChecker();
    const payload = { speak: 'B', options: ['B', 'D', 'P'], answer: 'B' };
    expect(checker.toPublicView(payload)).not.toHaveProperty('answer');
    expect(checker.check(payload, { choice: 'B' }).score).toBe(100);
    expect(checker.check(payload, { choice: 'D' }).score).toBe(0);
    expect(checker.check(payload, 'garbage').score).toBe(0);
  });

  it('match-pairs gives a partial score and a score per item', () => {
    const checker = new MatchPairsChecker();
    const payload = {
      pairs: [
        { left: 'A', right: 'a' },
        { left: 'B', right: 'b' },
      ],
      itemKeys: ['letter:a', 'letter:b'],
    };
    const result = checker.check(payload, { matches: { A: 'a', B: 'a' } });
    expect(result.score).toBe(50);
    expect(result.itemScores).toEqual({ 'letter:a': 100, 'letter:b': 0 });
  });

  it('build-word accepts the exact word and partially grades the rest', () => {
    const checker = new BuildWordChecker();
    const payload = { word: 'cat' };
    expect(checker.check(payload, { word: 'cat' }).score).toBe(100);
    expect(checker.check(payload, { word: 'cut' }).score).toBe(40);
    expect(checker.toPublicView(payload).letters.sort()).toEqual(['a', 'c', 't']);
  });

  it('dictation ignores case and punctuation, and penalises spelling', () => {
    const checker = new DictationChecker();
    expect(checker.check({ word: 'Dog' }, { text: ' dog. ' }).score).toBe(100);
    expect(checker.check({ word: 'mother' }, { text: 'mather' }).score).toBeLessThan(80);
  });

  it('order-words requires the exact order for full score', () => {
    const checker = new OrderWordsChecker();
    const payload = { sentence: 'I am a boy.' };
    expect(checker.check(payload, { words: ['I', 'am', 'a', 'boy.'] }).score).toBe(100);
    expect(checker.check(payload, { words: ['am', 'I', 'a', 'boy.'] }).score).toBe(30);
  });

  it('fill-blank accepts the listed alternatives', () => {
    const checker = new FillBlankChecker();
    const payload = { before: 'I', after: 'happy.', answer: "am|'m" };
    expect(checker.check(payload, { text: 'AM' }).score).toBe(100);
    expect(checker.check(payload, { text: "'m" }).score).toBe(100);
    expect(checker.check(payload, { text: 'is' }).score).toBe(0);
  });

  it('flashcard maps the self-assessment to a score', () => {
    const checker = new FlashcardChecker();
    const payload = { front: 'cat', back: 'חתול' };
    expect(checker.check(payload, { rating: 'easy' }).score).toBe(100);
    expect(checker.check(payload, { rating: 'again' }).score).toBe(0);
    expect(checker.check(payload, { rating: 'nope' }).score).toBe(0);
  });
});
