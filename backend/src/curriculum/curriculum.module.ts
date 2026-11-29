import { Module } from '@nestjs/common';
import { ExercisesModule } from '../exercises/exercises.module';
import { ProgressModule } from '../progress/progress.module';
import { CurriculumController } from './curriculum.controller';
import { CurriculumRepository } from './curriculum.repository';
import { CurriculumService } from './curriculum.service';

@Module({
  imports: [ExercisesModule, ProgressModule],
  controllers: [CurriculumController],
  providers: [CurriculumRepository, CurriculumService],
})
export class CurriculumModule {}
