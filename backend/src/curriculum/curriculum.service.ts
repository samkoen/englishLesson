import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import type { LessonDetail, StageSummary } from '@shared';
import { PublicExerciseMapper } from '../exercises/public-exercise.mapper';
import { UnlockService } from '../progress/unlock.service';
import { CurriculumRepository } from './curriculum.repository';

@Injectable()
export class CurriculumService {
  constructor(
    private readonly repository: CurriculumRepository,
    private readonly unlock: UnlockService,
    private readonly mapper: PublicExerciseMapper,
  ) {}

  async getCurriculum(userId: string): Promise<StageSummary[]> {
    const [stages, state] = await Promise.all([
      this.repository.findStagesWithLessons(),
      this.unlock.getState(userId),
    ]);
    return stages.map((stage) => ({
      id: stage.id,
      order: stage.order,
      titleHe: stage.titleHe,
      descriptionHe: stage.descriptionHe,
      unlocked: state.stageIds.has(stage.id),
      lessons: stage.lessons.map((lesson) => {
        const progress = state.progressByLesson.get(lesson.id);
        return {
          id: lesson.id,
          order: lesson.order,
          titleHe: lesson.titleHe,
          unlocked: state.lessonIds.has(lesson.id),
          bestScore: progress?.bestScore ?? null,
          stars: progress?.stars ?? 0,
        };
      }),
    }));
  }

  async getLesson(userId: string, lessonId: string): Promise<LessonDetail> {
    const lesson = await this.repository.findLessonWithExercises(lessonId);
    if (!lesson) throw new NotFoundException('LESSON_NOT_FOUND');
    if (!(await this.unlock.isLessonUnlocked(userId, lessonId))) {
      throw new ForbiddenException('LESSON_LOCKED');
    }
    return {
      id: lesson.id,
      titleHe: lesson.titleHe,
      stageTitleHe: lesson.stage.titleHe,
      exercises: lesson.exercises.map((exercise) => this.mapper.toPublic(exercise)),
    };
  }
}
