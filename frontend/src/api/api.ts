import type {
  AttemptResult,
  AuthResponse,
  Dashboard,
  LessonCompletion,
  LessonDetail,
  ReviewSession,
  StageSummary,
  UserProfile,
} from '@shared';
import { request } from './client';

export const api = {
  register: (username: string, password: string, displayName: string) =>
    request<AuthResponse>('POST', '/auth/register', { username, password, displayName }),

  login: (username: string, password: string) =>
    request<AuthResponse>('POST', '/auth/login', { username, password }),

  me: () => request<UserProfile>('GET', '/me'),

  curriculum: () => request<StageSummary[]>('GET', '/curriculum'),

  lesson: (lessonId: string) => request<LessonDetail>('GET', `/lessons/${encodeURIComponent(lessonId)}`),

  submitAttempt: (exerciseId: string, answer: unknown) =>
    request<AttemptResult>('POST', '/attempts', { exerciseId, answer }),

  completeLesson: (lessonId: string, attemptIds: string[]) =>
    request<LessonCompletion>('POST', `/lessons/${encodeURIComponent(lessonId)}/complete`, { attemptIds }),

  dashboard: () => request<Dashboard>('GET', `/progress?tz=${-new Date().getTimezoneOffset()}`),

  review: () => request<ReviewSession>('GET', '/review'),
};
