import { Injectable } from '@nestjs/common';
import { Exercise, ItemMastery, LessonProgress } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { StageStructure } from './unlock-policy';

export interface StageWithTitles extends StageStructure {
  titleHe: string;
}

@Injectable()
export class ProgressRepository {
  constructor(private readonly prisma: PrismaService) {}

  async getStructure(): Promise<StageWithTitles[]> {
    return this.prisma.stage.findMany({
      orderBy: { order: 'asc' },
      select: {
        id: true,
        order: true,
        titleHe: true,
        unlockAfterStage: true,
        lessons: { select: { id: true, order: true }, orderBy: { order: 'asc' } },
      },
    });
  }

  findLessonProgress(userId: string): Promise<LessonProgress[]> {
    return this.prisma.lessonProgress.findMany({ where: { userId } });
  }

  findOneLessonProgress(userId: string, lessonId: string): Promise<LessonProgress | null> {
    return this.prisma.lessonProgress.findUnique({ where: { userId_lessonId: { userId, lessonId } } });
  }

  saveLessonProgress(progress: LessonProgress): Promise<LessonProgress> {
    const { userId, lessonId } = progress;
    return this.prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId, lessonId } },
      create: progress,
      update: progress,
    });
  }

  findLessonExerciseIds(lessonId: string): Promise<{ id: string }[]> {
    return this.prisma.exercise.findMany({ where: { lessonId }, select: { id: true } });
  }

  findAttempts(userId: string, attemptIds: string[]) {
    return this.prisma.attempt.findMany({
      where: { userId, id: { in: attemptIds } },
      select: { exerciseId: true, score: true, createdAt: true },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findActivityDates(userId: string, since: Date): Promise<Date[]> {
    const attempts = await this.prisma.attempt.findMany({
      where: { userId, createdAt: { gte: since } },
      select: { createdAt: true },
    });
    return attempts.map((attempt) => attempt.createdAt);
  }

  findMastery(userId: string, itemKeys: string[]): Promise<ItemMastery[]> {
    return this.prisma.itemMastery.findMany({ where: { userId, itemKey: { in: itemKeys } } });
  }

  saveMastery(userId: string, itemKey: string, level: number, nextReviewAt: Date): Promise<ItemMastery> {
    return this.prisma.itemMastery.upsert({
      where: { userId_itemKey: { userId, itemKey } },
      create: { userId, itemKey, level, nextReviewAt },
      update: { level, nextReviewAt },
    });
  }

  findDueItems(userId: string, now: Date, limit: number): Promise<ItemMastery[]> {
    return this.prisma.itemMastery.findMany({
      where: { userId, nextReviewAt: { lte: now } },
      orderBy: [{ level: 'asc' }, { nextReviewAt: 'asc' }],
      take: limit,
    });
  }

  countDueItems(userId: string, now: Date): Promise<number> {
    return this.prisma.itemMastery.count({ where: { userId, nextReviewAt: { lte: now } } });
  }

  findWeakItems(userId: string, maxLevel: number, limit: number): Promise<ItemMastery[]> {
    return this.prisma.itemMastery.findMany({
      where: { userId, level: { lte: maxLevel } },
      orderBy: [{ level: 'asc' }, { updatedAt: 'desc' }],
      take: limit,
    });
  }

  findExercisesForItems(itemKeys: string[]): Promise<Exercise[]> {
    return this.prisma.exercise.findMany({ where: { itemKey: { in: itemKeys } } });
  }
}
