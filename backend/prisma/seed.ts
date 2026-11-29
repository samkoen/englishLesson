/**
 * Loads the lessons from ../content/*.json into the database.
 * Safe to run again: existing rows are updated, removed lessons/exercises are deleted.
 * Run with: npm run db:seed
 */
import { PrismaClient, Prisma } from '@prisma/client';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { EXERCISE_CHECKERS } from '../src/exercises/exercise-checkers';

interface ExerciseContent {
  type: string;
  payload: Record<string, unknown>;
}

interface LessonContent {
  id: string;
  titleHe: string;
  exercises: ExerciseContent[];
}

interface StageContent {
  id: string;
  order: number;
  titleHe: string;
  descriptionHe?: string;
  unlockAfterStage?: number | null;
  lessons: LessonContent[];
}

const CONTENT_DIR = join(__dirname, '..', '..', 'content');
const checkers = new Map(EXERCISE_CHECKERS.map((checker) => [checker.type as string, checker]));
const prisma = new PrismaClient();

function readStages(): StageContent[] {
  return readdirSync(CONTENT_DIR)
    .filter((file) => file.endsWith('.json'))
    .sort()
    .map((file) => JSON.parse(readFileSync(join(CONTENT_DIR, file), 'utf8')) as StageContent);
}

function exerciseId(lessonId: string, index: number): string {
  return `${lessonId}-${String(index + 1).padStart(2, '0')}`;
}

function validate(stages: StageContent[]): string[] {
  const errors: string[] = [];
  for (const stage of stages) {
    for (const lesson of stage.lessons) {
      lesson.exercises.forEach((exercise, index) => {
        const where = `${exerciseId(lesson.id, index)} (${exercise.type})`;
        const checker = checkers.get(exercise.type);
        if (!checker) return errors.push(`${where}: unknown exercise type`);
        checker.validate(exercise.payload).forEach((error) => errors.push(`${where}: ${error}`));
      });
    }
  }
  return errors;
}

/** The single item key stored in its own column for the review query. */
function mainItemKey(exercise: ExerciseContent): string | null {
  const keys = checkers.get(exercise.type)!.itemKeys(exercise.payload);
  return keys.length === 1 ? keys[0] : null;
}

async function saveStage(stage: StageContent): Promise<void> {
  const stageData = {
    order: stage.order,
    titleHe: stage.titleHe,
    descriptionHe: stage.descriptionHe ?? '',
    unlockAfterStage: stage.unlockAfterStage ?? null,
  };
  await prisma.stage.upsert({ where: { id: stage.id }, create: { id: stage.id, ...stageData }, update: stageData });
  // Free the (stageId, order) slots before rewriting the lessons in their new order.
  await prisma.lesson.updateMany({ where: { stageId: stage.id }, data: { order: { increment: 1000 } } });
  for (const [index, lesson] of stage.lessons.entries()) {
    const lessonData = { stageId: stage.id, order: index + 1, titleHe: lesson.titleHe };
    await prisma.lesson.upsert({ where: { id: lesson.id }, create: { id: lesson.id, ...lessonData }, update: lessonData });
    await saveExercises(lesson);
  }
  const lessonIds = stage.lessons.map((lesson) => lesson.id);
  await prisma.lesson.deleteMany({ where: { stageId: stage.id, id: { notIn: lessonIds } } });
}

async function saveExercises(lesson: LessonContent): Promise<void> {
  const ids = lesson.exercises.map((_, index) => exerciseId(lesson.id, index));
  for (const [index, exercise] of lesson.exercises.entries()) {
    const data = {
      lessonId: lesson.id,
      order: index + 1,
      type: exercise.type,
      payload: exercise.payload as Prisma.InputJsonValue,
      itemKey: mainItemKey(exercise),
    };
    await prisma.exercise.upsert({ where: { id: ids[index] }, create: { id: ids[index], ...data }, update: data });
  }
  await prisma.exercise.deleteMany({ where: { lessonId: lesson.id, id: { notIn: ids } } });
}

async function main(): Promise<void> {
  const stages = readStages();
  const errors = validate(stages);
  if (errors.length > 0) {
    console.error(`Content has ${errors.length} problem(s):\n${errors.join('\n')}`);
    process.exit(1);
  }
  if (process.argv.includes('--check')) {
    console.log(`Content OK: ${stages.length} stages.`);
    return;
  }
  // Move stage orders out of the way so they can be reassigned freely.
  await prisma.stage.updateMany({ data: { order: { increment: 1000 } } });
  for (const stage of stages) await saveStage(stage);
  await prisma.stage.deleteMany({ where: { id: { notIn: stages.map((stage) => stage.id) } } });
  const exerciseCount = stages.flatMap((stage) => stage.lessons).reduce((n, l) => n + l.exercises.length, 0);
  console.log(`Loaded ${stages.length} stages, ${stages.flatMap((s) => s.lessons).length} lessons, ${exerciseCount} exercises.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
