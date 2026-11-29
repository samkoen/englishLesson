import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CurriculumRepository {
  constructor(private readonly prisma: PrismaService) {}

  findStagesWithLessons() {
    return this.prisma.stage.findMany({
      orderBy: { order: 'asc' },
      include: { lessons: { orderBy: { order: 'asc' } } },
    });
  }

  findLessonWithExercises(lessonId: string) {
    return this.prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { stage: true, exercises: { orderBy: { order: 'asc' } } },
    });
  }
}
