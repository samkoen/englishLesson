import { NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth/AuthContext';
import { he } from './i18n/he';
import { DashboardPage } from './pages/DashboardPage';
import { LessonPage } from './pages/LessonPage';
import { LoginPage } from './pages/LoginPage';
import { MapPage } from './pages/MapPage';
import { ReviewPage } from './pages/ReviewPage';

export function App() {
  const { user, loading, signOut } = useAuth();

  if (loading) return <p className="center muted">{he.lesson.loading}</p>;
  if (!user) return <LoginPage />;

  return (
    <>
      <header className="topbar">
        <span className="brand">
          <span className="brand-mark">Aa</span> {he.appName}
        </span>
        <nav>
          <NavLink to="/" end>
            {he.nav.map}
          </NavLink>
          <NavLink to="/review">{he.nav.review}</NavLink>
          <NavLink to="/dashboard">{he.nav.dashboard}</NavLink>
        </nav>
        <button type="button" className="btn btn-ghost btn-small" onClick={signOut}>
          {he.nav.logout}
        </button>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<MapPage />} />
          <Route path="/lessons/:lessonId" element={<LessonPage />} />
          <Route path="/review" element={<ReviewPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
