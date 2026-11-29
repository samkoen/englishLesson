import { Controller, Get, Param } from '@nestjs/common';
import type { LessonDetail, StageSummary } from '@shared';
import { AuthenticatedUser, CurrentUser } from '../common/current-user.decorator';
import { CurriculumService } from './curriculum.service';

@Controller()
export class CurriculumController {
  constructor(private readonly curriculum: CurriculumService) {}

  @Get('curriculum')
  getCurriculum(@CurrentUser() user: AuthenticatedUser): Promise<StageSummary[]> {
    return this.curriculum.getCurriculum(user.userId);
  }

  @Get('lessons/:id')
  getLesson(@CurrentUser() user: AuthenticatedUser, @Param('id') lessonId: string): Promise<LessonDetail> {
    return this.curriculum.getLesson(user.userId, lessonId);
  }
}
