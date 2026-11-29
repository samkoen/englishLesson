import { Link } from 'react-router-dom';
import type { LessonSummary, StageSummary } from '@shared';
import { api } from '../api/api';
import { Stars } from '../components/Stars';
import { useApi } from '../hooks/useApi';
import { he } from '../i18n/he';

const STAGE_ICONS = ['🔤', '📖', '🗂️', '💬', '🧩'];

export function MapPage() {
  const { data: stages, error, loading } = useApi(() => api.curriculum());

  if (loading) return <p className="center muted">{he.lesson.loading}</p>;
  if (error || !stages) return <p className="error center">{error}</p>;

  return (
    <div className="page">
      <h1>{he.map.title}</h1>
      <div className="stages">
        {stages.map((stage) => (
          <StageCard key={stage.id} stage={stage} />
        ))}
      </div>
    </div>
  );
}

function StageCard({ stage }: { stage: StageSummary }) {
  return (
    <section className={`card stage ${stage.unlocked ? '' : 'locked'}`}>
      <header className="stage-header">
        <span className="stage-icon">{STAGE_ICONS[stage.order - 1] ?? '⭐'}</span>
        <div>
          <h2>
            {stage.order}. {stage.titleHe}
          </h2>
          <p className="muted">{stage.unlocked ? stage.descriptionHe : `🔒 ${he.map.lockedStage}`}</p>
        </div>
      </header>
      {stage.unlocked && (
        <div className="lessons">
          {stage.lessons.map((lesson) => (
            <LessonTile key={lesson.id} lesson={lesson} />
          ))}
        </div>
      )}
    </section>
  );
}

function LessonTile({ lesson }: { lesson: LessonSummary }) {
  if (!lesson.unlocked) {
    return (
      <div className="lesson-tile locked" title={he.map.lessonLockedHint}>
        <span className="lesson-number">🔒</span>
        <span className="lesson-title">{lesson.titleHe}</span>
      </div>
    );
  }
  const done = lesson.bestScore !== null;
  return (
    <Link to={`/lessons/${lesson.id}`} className={`lesson-tile ${done ? 'done' : 'current'}`}>
      <span className="lesson-number">{lesson.order}</span>
      <span className="lesson-title">{lesson.titleHe}</span>
      {done ? (
        <span className="lesson-meta">
          <Stars count={lesson.stars} /> {he.map.best} {lesson.bestScore}%
        </span>
      ) : (
        <span className="lesson-meta accent">{he.map.start} ←</span>
      )}
    </Link>
  );
}
