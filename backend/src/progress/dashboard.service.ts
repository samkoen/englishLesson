import { Injectable } from '@nestjs/common';
import type { Dashboard, StageProgress } from '@shared';
import { UsersService } from '../users/users.service';
import { UNLOCK_THRESHOLD } from '../scoring/scoring.constants';
import { ProgressRepository } from './progress.repository';
import { computeStreak } from './streak';
import { StudentUnlockState, UnlockService } from './unlock.service';

const STREAK_LOOKBACK_DAYS = 400;
const WEAK_ITEM_MAX_LEVEL = 1;
const WEAK_ITEM_LIMIT = 8;
const MAX_STARS_PER_LESSON = 3;

@Injectable()
export class DashboardService {
  constructor(
    private readonly repository: ProgressRepository,
    private readonly unlock: UnlockService,
    private readonly users: UsersService,
  ) {}

  async get(userId: string, tzOffsetMinutes: number): Promise<Dashboard> {
    const now = new Date();
    const since = new Date(now.getTime() - STREAK_LOOKBACK_DAYS * 24 * 60 * 60 * 1000);
    const [profile, state, activity, weakItems, reviewDueCount] = await Promise.all([
      this.users.getProfile(userId),
      this.unlock.getState(userId),
      this.repository.findActivityDates(userId, since),
      this.repository.findWeakItems(userId, WEAK_ITEM_MAX_LEVEL, WEAK_ITEM_LIMIT),
      this.repository.countDueItems(userId, now),
    ]);
    const stages = this.stageProgress(state);
    return {
      displayName: profile.displayName,
      streakDays: computeStreak(activity, now, tzOffsetMinutes),
      totalStars: stages.reduce((sum, stage) => sum + stage.stars, 0),
      stages,
      weakItems: weakItems.map((item) => ({ itemKey: item.itemKey, level: item.level })),
      reviewDueCount,
    };
  }

  private stageProgress(state: StudentUnlockState): StageProgress[] {
    return state.structure.map((stage) => {
      const progress = stage.lessons.map((lesson) => state.progressByLesson.get(lesson.id));
      return {
        stageId: stage.id,
        titleHe: stage.titleHe,
        completedLessons: progress.filter((entry) => (entry?.bestScore ?? 0) >= UNLOCK_THRESHOLD).length,
        totalLessons: stage.lessons.length,
        stars: progress.reduce((sum, entry) => sum + (entry?.stars ?? 0), 0),
        maxStars: stage.lessons.length * MAX_STARS_PER_LESSON,
      };
    });
  }
}
