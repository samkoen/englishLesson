import { Injectable } from '@nestjs/common';
import { LessonProgress } from '@prisma/client';
import { ProgressRepository, StageWithTitles } from './progress.repository';
import { UnlockPolicy, UnlockState } from './unlock-policy';

export interface StudentUnlockState extends UnlockState {
  structure: StageWithTitles[];
  progressByLesson: Map<string, LessonProgress>;
}

@Injectable()
export class UnlockService {
  private readonly policy = new UnlockPolicy();

  constructor(private readonly repository: ProgressRepository) {}

  async getState(userId: string): Promise<StudentUnlockState> {
    const [structure, progress] = await Promise.all([
      this.repository.getStructure(),
      this.repository.findLessonProgress(userId),
    ]);
    const progressByLesson = new Map(progress.map((entry) => [entry.lessonId, entry]));
    const bestScores = new Map(progress.map((entry) => [entry.lessonId, entry.bestScore]));
    return { ...this.policy.compute(structure, bestScores), structure, progressByLesson };
  }

  async isLessonUnlocked(userId: string, lessonId: string): Promise<boolean> {
    return (await this.getState(userId)).lessonIds.has(lessonId);
  }
}
