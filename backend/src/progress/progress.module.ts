import { Module } from '@nestjs/common';
import { ExercisesModule } from '../exercises/exercises.module';
import { ScoringModule } from '../scoring/scoring.module';
import { UsersModule } from '../users/users.module';
import { DashboardService } from './dashboard.service';
import { LessonCompletionService } from './lesson-completion.service';
import { MasteryService } from './mastery.service';
import { ProgressController } from './progress.controller';
import { ProgressRepository } from './progress.repository';
import { ReviewService } from './review.service';
import { UnlockService } from './unlock.service';

@Module({
  imports: [ExercisesModule, ScoringModule, UsersModule],
  controllers: [ProgressController],
  providers: [
    ProgressRepository,
    UnlockService,
    MasteryService,
    LessonCompletionService,
    DashboardService,
    ReviewService,
  ],
  exports: [UnlockService, MasteryService],
})
export class ProgressModule {}
