import { lazy, Suspense, type ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthPage } from './features/auth/AuthPage'
import { authToken } from './lib/auth'

const DashboardPage = lazy(() =>
  import('./features/dashboard/DashboardPage').then((m) => ({ default: m.DashboardPage })),
)
const JobsPage = lazy(() =>
  import('./features/jobs/JobsPage').then((m) => ({ default: m.JobsPage })),
)
const PipelinePage = lazy(() =>
  import('./features/pipeline/PipelinePage').then((m) => ({ default: m.PipelinePage })),
)
const AnalyticsPage = lazy(() =>
  import('./features/analytics/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage })),
)

function RouteLoadingFallback() {
  return (
    <div className="grid min-h-screen place-items-center bg-canvas px-4 text-ink">
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-paper px-7 py-6 shadow-[0_18px_42px_-32px_rgba(89,51,28,0.42)]">
        <div className="flex items-center gap-2.5 font-[Manrope] text-lg font-bold tracking-[-0.045em]">
          <span
            className="grid h-8 w-8 place-items-center rounded-[10px_10px_10px_3px] bg-[#e35336] text-base font-bold text-white shadow-[0_6px_14px_-8px_rgba(227,83,54,0.75)]"
            aria-hidden="true"
          >
            A
          </span>
          <span>
            ApplyArc<span className="text-coral">.</span>
          </span>
        </div>
        <p className="text-xs font-medium text-muted">Loading workspace...</p>
      </div>
    </div>
  )
}

function ProtectedRoute({ children }: { children: ReactNode }) {
  if (!authToken.get()) {
    return <Navigate to="/login" replace />
  }
  return <Suspense fallback={<RouteLoadingFallback />}>{children}</Suspense>
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to={authToken.get() ? '/dashboard' : '/login'} replace />} />
      <Route path="/login" element={<AuthPage />} />
      <Route path="/register" element={<AuthPage />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/applications"
        element={
          <ProtectedRoute>
            <JobsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/pipeline"
        element={
          <ProtectedRoute>
            <PipelinePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/analytics"
        element={
          <ProtectedRoute>
            <AnalyticsPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
