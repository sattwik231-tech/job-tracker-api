import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  ArrowRight,
  Award,
  Briefcase,
  CalendarClock,
  MessageSquare,
  Sparkles,
  TrendingUp,
} from 'lucide-react'
import { AppShell } from '../../components/AppShell'
import { StatusBadge } from '../../components/StatusBadge'
import { getApiError } from '../../lib/api'
import { formatMonthLabel, formatRelativeDate } from '../../lib/format'
import { dashboardApi } from '../../lib/jobsApi'
import {
  JOB_STATUSES,
  STATUS_META,
  type DashboardAnalytics,
  type DashboardSummary,
  type RecentActivityItem,
} from '../../types/job'
import { JobModal } from '../jobs/JobModal'

export function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null)
  const [recent, setRecent] = useState<RecentActivityItem[]>([])
  const [months, setMonths] = useState<number>(6)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)

  const fetchDashboardData = useCallback((selectedMonths: number) => {
    return Promise.all([
      dashboardApi.getSummary(),
      dashboardApi.getAnalytics(selectedMonths),
      dashboardApi.getRecentActivity(7),
    ])
  }, [])

  const loadDashboard = useCallback(async (selectedMonths: number) => {
    setLoading(true)
    setError(null)
    try {
      const [summaryRes, analyticsRes, recentRes] = await fetchDashboardData(selectedMonths)
      setSummary(summaryRes)
      setAnalytics(analyticsRes)
      setRecent(recentRes)
    } catch (err) {
      setError(getApiError(err, 'Could not load dashboard metrics.'))
    } finally {
      setLoading(false)
    }
  }, [fetchDashboardData])

  useEffect(() => {
    let active = true
    fetchDashboardData(months)
      .then(([summaryRes, analyticsRes, recentRes]) => {
        if (!active) return
        setSummary(summaryRes)
        setAnalytics(analyticsRes)
        setRecent(recentRes)
        setError(null)
      })
      .catch((err) => {
        if (!active) return
        setError(getApiError(err, 'Could not load dashboard metrics.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [fetchDashboardData, months])

  const activeCount = useMemo(() => {
    if (!summary) return 0
    const b = summary.status_breakdown
    return (
      (b.Applied ?? 0) +
      (b.Screening ?? 0) +
      (b.Assessment ?? 0) +
      (b.Interview ?? 0) +
      (b.Offer ?? 0)
    )
  }, [summary])

  const chartData = useMemo(() => {
    return (analytics?.monthly_applications ?? []).map((point) => ({
      ...point,
      label: formatMonthLabel(point.month),
    }))
  }, [analytics])

  const funnel = analytics?.application_funnel

  return (
    <AppShell
      title="Your search, in motion"
      subtitle="Track application momentum, interview conversion, and recent updates at a glance."
      onAddApplication={() => setModalOpen(true)}
    >
      {error && (
        <div className="mb-6 flex items-center justify-between gap-4 rounded-2xl border border-[#e35336]/30 bg-[#e35336]/10 px-4 py-3 text-sm text-[#9e3b33]">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void loadDashboard(months)}
            className="rounded-lg bg-[#e35336] px-3 py-1 text-xs font-semibold text-white cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* KPI Row */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[20px] border border-line bg-paper p-5 shadow-[0_14px_34px_-28px_rgba(89,51,28,0.45)]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold tracking-[0.09em] text-muted uppercase">
              Total applications
            </span>
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#e35336]/12 text-[#e35336]">
              <Briefcase size={16} />
            </span>
          </div>
          <p className="mt-3 font-[Manrope] text-3xl font-bold tracking-tight text-ink">
            {loading ? '—' : summary?.total_applications ?? 0}
          </p>
          <p className="mt-1 text-xs text-muted">
            {activeCount} active in pipeline
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="rounded-[20px] border border-line bg-paper p-5 shadow-[0_14px_34px_-28px_rgba(89,51,28,0.45)]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold tracking-[0.09em] text-muted uppercase">
              Interviews reached
            </span>
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#f4a460]/25 text-[#c2410c]">
              <MessageSquare size={16} />
            </span>
          </div>
          <p className="mt-3 font-[Manrope] text-3xl font-bold tracking-tight text-ink">
            {loading ? '—' : funnel?.interview_reached.count ?? 0}
          </p>
          <p className="mt-1 text-xs text-muted">
            {funnel ? `${funnel.interview_reached.percentage}% conversion rate` : 'Across all roles'}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-[20px] border border-line bg-paper p-5 shadow-[0_14px_34px_-28px_rgba(89,51,28,0.45)]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold tracking-[0.09em] text-muted uppercase">
              Offers &amp; selected
            </span>
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#2f7a4d]/15 text-[#2f7a4d]">
              <Award size={16} />
            </span>
          </div>
          <p className="mt-3 font-[Manrope] text-3xl font-bold tracking-tight text-ink">
            {loading ? '—' : funnel?.offer_reached.count ?? 0}
          </p>
          <p className="mt-1 text-xs text-muted">
            {funnel ? `${funnel.offer_reached.percentage}% offer rate` : 'Offer stage or higher'}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="rounded-[20px] border border-[#5a4637] bg-[#342820] p-5 text-[#fbf0e2] shadow-[0_18px_40px_-28px_rgba(40,37,34,0.75)]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold tracking-[0.09em] text-[#c7b5a3] uppercase">
              Selected
            </span>
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#ef765e]/15 text-[#ef765e]">
              <Sparkles size={16} />
            </span>
          </div>
          <p className="mt-3 font-[Manrope] text-3xl font-bold tracking-tight">
            {loading ? '—' : funnel?.selected.count ?? 0}
          </p>
          <p className="mt-1 text-xs text-[#c7b5a3]">
            {funnel ? `${funnel.selected.percentage}% of applications` : 'Accepted offers'}
          </p>
        </motion.div>
      </section>

      {/* Main Analytics + Funnel */}
      <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-[22px] border border-line bg-paper p-6 shadow-[0_18px_42px_-32px_rgba(89,51,28,0.42)] lg:col-span-2">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.12em] text-sienna uppercase">
                <TrendingUp size={13} />
                Application velocity
              </div>
              <h2 className="mt-0.5 font-[Manrope] text-lg font-bold tracking-tight text-ink">
                Monthly applications
              </h2>
            </div>

            <div className="inline-flex rounded-xl border border-line bg-canvas/60 p-1">
              {[3, 6, 12].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => {
                    if (value !== months) {
                      setLoading(true)
                      setError(null)
                      setMonths(value)
                    }
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                    months === value
                      ? 'bg-ink text-paper'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  {value}M
                </button>
              ))}
            </div>
          </div>

          <div className="h-64 w-full">
            {loading ? (
              <div className="grid h-full place-items-center text-sm text-muted">
                Loading chart...
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="applyArcCoral" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#e35336" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="#e35336" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-line)" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: 'var(--color-muted)', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: 'var(--color-muted)', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#342820',
                      borderColor: '#5a4637',
                      borderRadius: '12px',
                      color: '#fbf0e2',
                      fontSize: '12px',
                    }}
                    labelStyle={{ color: '#c7b5a3', fontWeight: 600 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="applications"
                    name="Applications"
                    stroke="#e35336"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#applyArcCoral)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Stage Breakdown */}
        <div className="rounded-[22px] border border-line bg-paper p-6 shadow-[0_18px_42px_-32px_rgba(89,51,28,0.42)]">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold tracking-[0.12em] text-sienna uppercase">
                Stage distribution
              </p>
              <h2 className="mt-0.5 font-[Manrope] text-lg font-bold tracking-tight text-ink">
                Pipeline breakdown
              </h2>
            </div>
            <Link
              to="/pipeline"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#e35336] hover:underline no-underline"
            >
              Board <ArrowRight size={13} />
            </Link>
          </div>

          <div className="space-y-2.5">
            {JOB_STATUSES.map((status) => {
              const count = summary?.status_breakdown[status] ?? 0
              const total = summary?.total_applications || 1
              const pct = summary?.total_applications ? Math.round((count / total) * 100) : 0
              const meta = STATUS_META[status]

              return (
                <div key={status} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-ink">{status}</span>
                    <span className="tabular-nums text-muted">
                      <strong className="text-ink">{count}</strong> ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-soft">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: meta.color,
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Recent Activity */}
      <section className="mt-6 rounded-[22px] border border-line bg-paper p-6 shadow-[0_18px_42px_-32px_rgba(89,51,28,0.42)]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.12em] text-sienna uppercase">
              <CalendarClock size={13} />
              Latest updates
            </div>
            <h2 className="mt-0.5 font-[Manrope] text-lg font-bold tracking-tight text-ink">
              Recent activity
            </h2>
          </div>
          <Link
            to="/applications"
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-canvas/70 px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-soft no-underline"
          >
            View all applications <ArrowRight size={13} />
          </Link>
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-muted">Loading recent activity...</p>
        ) : recent.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-canvas/40 px-6 py-10 text-center">
            <p className="font-[Manrope] text-base font-semibold text-ink">
              No applications logged yet
            </p>
            <p className="mt-1 text-sm text-muted">
              Add your first role to start tracking your search velocity and stage progress.
            </p>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="mt-4 rounded-xl bg-[#e35336] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#d1472c] cursor-pointer"
            >
              Log first application
            </button>
          </div>
        ) : (
          <div className="divide-y divide-line/70">
            {recent.map((item) => (
              <div
                key={item.job_id}
                className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink">
                    {item.job_title}{' '}
                    <span className="font-normal text-muted">at</span>{' '}
                    <span>{item.company}</span>
                  </p>
                  <p className="text-xs text-muted">
                    Updated {formatRelativeDate(item.updated_at)}
                  </p>
                </div>
                <StatusBadge status={item.status} size="sm" />
              </div>
            ))}
          </div>
        )}
      </section>

      <JobModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={() => void loadDashboard(months)}
      />
    </AppShell>
  )
}
