import { UNLOCK_THRESHOLD } from '../scoring/scoring.constants';

export interface LessonStructure {
  id: string;
  order: number;
}

export interface StageStructure {
  id: string;
  order: number;
  /** Order of the stage to finish first. Null = open from the start. */
  unlockAfterStage: number | null;
  lessons: LessonStructure[];
}

export interface UnlockState {
  stageIds: Set<string>;
  lessonIds: Set<string>;
}

/**
 * Decides which stages and lessons a student can open:
 * - a stage opens when the stage it depends on is finished (every lesson at 80 % or more);
 * - inside an open stage, the first lesson is open and each next lesson opens
 *   when the previous one reached 80 %.
 */
export class UnlockPolicy {
  constructor(private readonly threshold: number = UNLOCK_THRESHOLD) {}

  compute(stages: StageStructure[], bestScores: Map<string, number>): UnlockState {
    const state: UnlockState = { stageIds: new Set(), lessonIds: new Set() };
    const finishedStageOrders = new Set(
      stages.filter((stage) => this.isStageFinished(stage, bestScores)).map((stage) => stage.order),
    );
    for (const stage of stages) {
      const open = stage.unlockAfterStage === null || finishedStageOrders.has(stage.unlockAfterStage);
      if (!open) continue;
      state.stageIds.add(stage.id);
      this.openLessons(stage, bestScores).forEach((id) => state.lessonIds.add(id));
    }
    return state;
  }

  private openLessons(stage: StageStructure, bestScores: Map<string, number>): string[] {
    const lessons = [...stage.lessons].sort((a, b) => a.order - b.order);
    const open: string[] = [];
    for (const [index, lesson] of lessons.entries()) {
      const previous = lessons[index - 1];
      if (previous && !this.isPassed(previous.id, bestScores)) break;
      open.push(lesson.id);
    }
    return open;
  }

  private isStageFinished(stage: StageStructure, bestScores: Map<string, number>): boolean {
    return stage.lessons.length > 0 && stage.lessons.every((lesson) => this.isPassed(lesson.id, bestScores));
  }

  private isPassed(lessonId: string, bestScores: Map<string, number>): boolean {
    return (bestScores.get(lessonId) ?? 0) >= this.threshold;
  }
}
