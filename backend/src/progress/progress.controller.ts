import { Body, Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import { ArrayMaxSize, IsArray, IsString } from 'class-validator';
import type { Dashboard, LessonCompletion, ReviewSession } from '@shared';
import { AuthenticatedUser, CurrentUser } from '../common/current-user.decorator';
import { DashboardService } from './dashboard.service';
import { LessonCompletionService } from './lesson-completion.service';
import { ReviewService } from './review.service';

const MAX_TZ_OFFSET_MINUTES = 14 * 60;

export class CompleteLessonDto {
  @IsArray()
  @ArrayMaxSize(200)
  @IsString({ each: true })
  attemptIds: string[];
}

@Controller()
export class ProgressController {
  constructor(
    private readonly dashboard: DashboardService,
    private readonly review: ReviewService,
    private readonly completion: LessonCompletionService,
  ) {}

  /** `tz` = minutes ahead of UTC in the student's time zone, used for the day streak. */
  @Get('progress')
  getDashboard(@CurrentUser() user: AuthenticatedUser, @Query('tz') tz?: string): Promise<Dashboard> {
    const offset = Number(tz);
    const safeOffset = Number.isFinite(offset) && Math.abs(offset) <= MAX_TZ_OFFSET_MINUTES ? offset : 0;
    return this.dashboard.get(user.userId, safeOffset);
  }

  @Get('review')
  getReview(@CurrentUser() user: AuthenticatedUser): Promise<ReviewSession> {
    return this.review.getSession(user.userId);
  }

  @Post('lessons/:id/complete')
  @HttpCode(200)
  complete(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') lessonId: string,
    @Body() dto: CompleteLessonDto,
  ): Promise<LessonCompletion> {
    return this.completion.complete(user.userId, lessonId, dto.attemptIds);
  }
}
