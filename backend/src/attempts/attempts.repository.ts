import { Injectable } from '@nestjs/common';
import { Attempt, Exercise, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AttemptsRepository {
  constructor(private readonly prisma: PrismaService) {}

  findExercise(exerciseId: string): Promise<Exercise | null> {
    return this.prisma.exercise.findUnique({ where: { id: exerciseId } });
  }

  create(userId: string, exerciseId: string, answer: Prisma.InputJsonValue, score: number): Promise<Attempt> {
    return this.prisma.attempt.create({ data: { userId, exerciseId, answer, score } });
  }
}
