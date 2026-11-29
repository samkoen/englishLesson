import { Body, Controller, Post } from '@nestjs/common';
import { IsDefined, IsString } from 'class-validator';
import type { AttemptResult } from '@shared';
import { AuthenticatedUser, CurrentUser } from '../common/current-user.decorator';
import { AttemptsService } from './attempts.service';

export class SubmitAttemptDto {
  @IsString()
  exerciseId: string;

  /** Shape depends on the exercise type; each AnswerChecker reads it defensively. */
  @IsDefined()
  answer: unknown;
}

@Controller('attempts')
export class AttemptsController {
  constructor(private readonly attempts: AttemptsService) {}

  @Post()
  submit(@CurrentUser() user: AuthenticatedUser, @Body() dto: SubmitAttemptDto): Promise<AttemptResult> {
    return this.attempts.submit(user.userId, dto.exerciseId, dto.answer);
  }
}
