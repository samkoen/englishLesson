import { Injectable } from '@nestjs/common';
import { ProgressRepository } from './progress.repository';
import { SpacedRepetitionPolicy } from './spaced-repetition.policy';

@Injectable()
export class MasteryService {
  private readonly policy = new SpacedRepetitionPolicy();

  constructor(private readonly repository: ProgressRepository) {}

  /** Updates the mastery level of every item trained by an answer. */
  async record(userId: string, scoreByItem: Record<string, number>, now = new Date()): Promise<void> {
    const itemKeys = Object.keys(scoreByItem);
    if (itemKeys.length === 0) return;
    const existing = await this.repository.findMastery(userId, itemKeys);
    const levelByItem = new Map(existing.map((entry) => [entry.itemKey, entry.level]));
    await Promise.all(
      itemKeys.map((itemKey) => {
        const next = this.policy.next(levelByItem.get(itemKey) ?? 0, scoreByItem[itemKey], now);
        return this.repository.saveMastery(userId, itemKey, next.level, next.nextReviewAt);
      }),
    );
  }
}
