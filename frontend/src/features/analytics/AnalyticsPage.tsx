import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion } from 'motion/react'
import { AppShell } from '../../components/AppShell'
import { getApiError } from '../../lib/api'
import { dashboardApi, jobsApi } from '../../lib/jobsApi'
import {
  STATUS_META,
  type DashboardSummary,
  type Job,
  type JobStatus,
} from '../../types/job'
import { JobModal } from '../jobs/JobModal'

const FUNNEL_STAGES: JobStatus[] = [
  'Applied',
  'Screening',
  'Assessment',
  'Interview',
  'Offer',
  'Selected',
  'Rejected',
]

function addDays(base: Date, days: number): Date {
  const copy = new Date(base)
  copy.setDate(copy.getDate() + days)
  return copy
}

function getWeekBuckets(jobs: Job[]) {
  const now = new Date()
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const dayOfWeek = (startOfToday.getDay() + 6) % 7 // Monday = 0
  const w0 = addDays(startOfToday, -dayOfWeek) // start of this week
  const wNext = addDays(w0, 7)
  const w1 = addDays(w0, -7)
  const w2 = addDays(w0, -14)
  const w3 = addDays(w0, -21)

  const buckets = [
    { label: '3w ago', count: 0 },
    { label: '2w ago', count: 0 },
    { label: 'Last wk', count: 0 },
    { label: 'This wk', count: 0 },
  ]

  for (const job of jobs) {
    const rawDate = job.applied_date ?? job.created_at
    if (!rawDate) continue
    const parsed = new Date(rawDate.length === 10 ? `${rawDate}T00:00:00` : rawDate)
    if (Number.isNaN(parsed.getTime())) continue

    if (parsed >= w0 && parsed < wNext) {
      buckets[3].count += 1
    } else if (parsed >= w1 && parsed < w0) {
      buckets[2].count += 1
    } else if (parsed >= w2 && parsed < w1) {
      buckets[1].count += 1
    } else if (parsed >= w3 && parsed < w2) {
      buckets[0].count += 1
    }
  }

  return buckets
}

export function AnalyticsPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)

  const fetchAnalyticsData = useCallback(() => {
    return Promise.all([
      dashboardApi.getSummary(),
      jobsApi.listAll({ sort_by: 'applied_date', order: 'desc' }),
    ])
  }, [])

  const loadAnalytics = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [summaryRes, allJobs] = await fetchAnalyticsData()
      setSummary(summaryRes)
      setJobs(allJobs)
    } catch (err) {
      setError(getApiError(err, 'Could not load analytics.'))
    } finally {
      setLoading(false)
    }
  }, [fetchAnalyticsData])

  useEffect(() => {
    let active = true
    fetchAnalyticsData()
      .then(([summaryRes, allJobs]) => {
        if (!active) return
        setSummary(summaryRes)
        setJobs(allJobs)
        setError(null)
      })
      .catch((err) => {
        if (!active) return
        setError(getApiError(err, 'Could not load analytics.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [fetchAnalyticsData])

  const totalApplications = summary?.total_applications ?? 0

  const weeklyBuckets = useMemo(() => getWeekBuckets(jobs), [jobs])
  const maxWeekly = useMemo(
    () => Math.max(1, ...weeklyBuckets.map((b) => b.count)),
    [weeklyBuckets],
  )

  const topCompanies = useMemo(() => {
    const counts = new Map<string, number>()
    for (const job of jobs) {
      const name = job.company.trim()
      if (!name) continue
      counts.set(name, (counts.get(name) ?? 0) + 1)
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 5)
      .map(([company, count]) => ({ company, count }))
  }, [jobs])

  const maxCompanyCount = useMemo(
    () => Math.max(1, ...topCompanies.map((c) => c.count)),
    [topCompanies],
  )

  const responseMetrics = useMemo(() => {
    const total = summary?.total_applications ?? 0
    if (total === 0) return { responded: 0, total: 0, rate: 0 }
    const breakdown = summary?.status_breakdown
    const noResponseCount = (breakdown?.Applied ?? 0) + (breakdown?.Withdrawn ?? 0)
    const responded = Math.max(0, total - noResponseCount)
    const rate = Math.round((responded / total) * 100)
    return { responded, total, rate }
  }, [summary])

  const ringRadius = 52
  const ringCircumference = 2 * Math.PI * ringRadius
  const ringOffset =
    ringCircumference - (responseMetrics.rate / 100) * ringCircumference

  return (
    <AppShell
      title="Analytics"
      subtitle="Conversion funnel, weekly momentum, top companies, and response rate."
      onAddApplication={() => setModalOpen(true)}
    >
      {error && (
        <div className="mb-6 flex items-center justify-between gap-4 rounded-2xl border border-[#FF0000]/30 bg-[#FF0000]/10 px-4 py-3 text-sm text-ink">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void loadAnalytics()}
            className="rounded-lg bg-[#e35336] px-3 py-1 text-xs font-semibold text-white cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Top Stage KPI Cards */}
      <section className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 lg:grid-cols-7">
        {FUNNEL_STAGES.map((stage, idx) => {
          const count = summary?.status_breakdown[stage] ?? 0
          const color = STATUS_META[stage].color
          return (
            <motion.div
              key={stage}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.03 }}
              className="overflow-hidden rounded-[18px] border border-line bg-paper p-4 shadow-[0_12px_28px_-24px_rgba(40,37,34,0.35)]"
              style={{ borderTopWidth: '3px', borderTopColor: color }}
            >
              <p className="text-[11px] font-bold tracking-[0.09em] text-muted uppercase">
                {stage}
              </p>
              <p
                className="mt-2 font-[Manrope] text-2xl font-bold tabular-nums"
                style={{ color }}
              >
                {loading ? '—' : count}
              </p>
            </motion.div>
          )
        })}
      </section>

      {/* 4 Analytics Sections */}
      <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* 1. Application Funnel */}
        <div className="rounded-[22px] border border-line bg-paper p-6 shadow-[0_18px_42px_-32px_rgba(89,51,28,0.35)]">
          <h2 className="text-xs font-bold tracking-[0.12em] text-muted uppercase">
            Application Funnel
          </h2>

          <div className="mt-5 space-y-3.5">
            {FUNNEL_STAGES.map((stage) => {
              const count = summary?.status_breakdown[stage] ?? 0
              const pct = totalApplications
                ? Math.round((count / totalApplications) * 100)
                : 0
              const color = STATUS_META[stage].color

              return (
                <div key={stage} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-ink">{stage}</span>
                    <span className="tabular-nums text-muted">
                      <strong className="text-ink">{count}</strong> ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-soft">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: color,
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* 2. Weekly Applications */}
        <div className="flex flex-col rounded-[22px] border border-line bg-paper p-6 shadow-[0_18px_42px_-32px_rgba(89,51,28,0.35)]">
          <h2 className="text-xs font-bold tracking-[0.12em] text-muted uppercase">
            Weekly Applications
          </h2>

          {loading ? (
            <div className="grid flex-1 place-items-center py-12 text-sm text-muted">
              Loading weekly data...
            </div>
          ) : (
            <div className="mt-6 flex flex-1 items-end justify-between gap-4 px-2 pt-6">
              {weeklyBuckets.map((bucket) => {
                const heightPct =
                  bucket.count === 0 ? 4 : Math.max(12, Math.round((bucket.count / maxWeekly) * 100))
                return (
                  <div
                    key={bucket.label}
                    className="flex flex-1 flex-col items-center gap-2"
                  >
                    <span className="text-xs font-bold tabular-nums text-ink">
                      {bucket.count}
                    </span>
                    <div className="flex h-44 w-full items-end">
                      <div
                        className="w-full rounded-t-xl transition-all duration-500"
                        style={{
                          height: `${heightPct}%`,
                          backgroundColor: '#1E90FF',
                          opacity: bucket.count === 0 ? 0.25 : 1,
                        }}
                      />
                    </div>
                    <span className="text-xs font-medium text-muted">
                      {bucket.label}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* 3. Top Companies Applied */}
        <div className="rounded-[22px] border border-line bg-paper p-6 shadow-[0_18px_42px_-32px_rgba(89,51,28,0.35)]">
          <h2 className="text-xs font-bold tracking-[0.12em] text-muted uppercase">
            Top Companies Applied
          </h2>

          {loading ? (
            <div className="py-12 text-center text-sm text-muted">
              Loading companies...
            </div>
          ) : topCompanies.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted">
              Log applications to see your top target companies.
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {topCompanies.map((item) => {
                const widthPct = Math.max(
                  14,
                  Math.round((item.count / maxCompanyCount) * 100),
                )
                return (
                  <div
                    key={item.company}
                    className="grid grid-cols-[minmax(90px,130px)_1fr_auto] items-center gap-3 text-sm"
                  >
                    <span className="truncate font-medium text-ink">
                      {item.company}
                    </span>
                    <div className="h-2.5 overflow-hidden rounded-full bg-soft">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${widthPct}%`,
                          backgroundColor: '#8A2BE2',
                        }}
                      />
                    </div>
                    <span className="w-6 text-right font-semibold tabular-nums text-muted">
                      {item.count}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* 4. Response Rate */}
        <div className="flex flex-col items-center justify-between rounded-[22px] border border-line bg-paper p-6 shadow-[0_18px_42px_-32px_rgba(89,51,28,0.35)]">
          <h2 className="self-start text-xs font-bold tracking-[0.12em] text-muted uppercase">
            Response Rate
          </h2>

          <div className="relative my-4 grid place-items-center">
            <svg width="144" height="144" className="-rotate-90">
              <circle
                cx="72"
                cy="72"
                r={ringRadius}
                fill="none"
                stroke="var(--color-soft)"
                strokeWidth="12"
              />
              <circle
                cx="72"
                cy="72"
                r={ringRadius}
                fill="none"
                stroke="#1E90FF"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                className="transition-all duration-700"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-[Manrope] text-2xl font-bold tabular-nums text-ink">
                {loading ? '—' : `${responseMetrics.rate}%`}
              </span>
              <span className="text-xs text-muted">responded</span>
            </div>
          </div>

          <p className="text-center text-sm text-muted">
            {responseMetrics.responded} of {responseMetrics.total} applications got a response
          </p>
        </div>
      </section>

      <JobModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={() => void loadAnalytics()}
      />
    </AppShell>
  )
}
