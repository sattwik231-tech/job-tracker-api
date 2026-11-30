import { useCallback, useEffect, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react'
import { AppShell } from '../../components/AppShell'
import { StatusBadge } from '../../components/StatusBadge'
import { getApiError } from '../../lib/api'
import { formatDate, formatSalary } from '../../lib/format'
import { jobsApi } from '../../lib/jobsApi'
import {
  JOB_STATUSES,
  type Job,
  type JobsQueryParams,
  type JobStatus,
  type PaginatedJobs,
} from '../../types/job'
import { JobDetailDrawer } from './JobDetailDrawer'
import { JobModal } from './JobModal'

export function JobsPage() {
  const [data, setData] = useState<PaginatedJobs | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<JobStatus | ''>('')
  const [sortBy, setSortBy] = useState<JobsQueryParams['sort_by']>('created_at')
  const [order, setOrder] = useState<'asc' | 'desc'>('desc')
  const [page, setPage] = useState(1)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingJob, setEditingJob] = useState<Job | null>(null)
  const [selectedJob, setSelectedJob] = useState<Job | null>(null)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const trimmed = searchInput.trim()
      if (trimmed !== search) {
        setLoading(true)
        setError(null)
        setPage(1)
        setSearch(trimmed)
      }
    }, 280)
    return () => window.clearTimeout(timer)
  }, [searchInput, search])

  const fetchJobsData = useCallback(() => {
    return jobsApi.list({
      page,
      limit: 15,
      search,
      status: statusFilter,
      sort_by: sortBy,
      order,
    })
  }, [page, search, statusFilter, sortBy, order])

  const loadJobs = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetchJobsData()
      setData(res)
    } catch (err) {
      setError(getApiError(err, 'Could not load applications.'))
    } finally {
      setLoading(false)
    }
  }, [fetchJobsData])

  useEffect(() => {
    let active = true
    fetchJobsData()
      .then((res) => {
        if (!active) return
        setData(res)
        setError(null)
      })
      .catch((err) => {
        if (!active) return
        setError(getApiError(err, 'Could not load applications.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [fetchJobsData])

  async function handleStatusChange(job: Job, nextStatus: JobStatus) {
    try {
      const updated = await jobsApi.update(job.id, { status: nextStatus })
      setData((prev) =>
        prev
          ? {
              ...prev,
              items: prev.items.map((item) => (item.id === updated.id ? updated : item)),
            }
          : prev,
      )
      setSelectedJob((prev) => (prev?.id === updated.id ? updated : prev))
    } catch (err) {
      setError(getApiError(err, 'Could not update status.'))
    }
  }

  async function handleDelete(job: Job) {
    const confirmed = window.confirm(`Delete "${job.job_title}" at ${job.company}?`)
    if (!confirmed) return
    try {
      await jobsApi.remove(job.id)
      setSelectedJob((prev) => (prev?.id === job.id ? null : prev))
      if (data && data.items.length === 1 && page > 1) {
        setPage((p) => p - 1)
      } else {
        void loadJobs()
      }
    } catch (err) {
      setError(getApiError(err, 'Could not delete application.'))
    }
  }

  function openCreate() {
    setEditingJob(null)
    setModalOpen(true)
  }

  function openEdit(job: Job) {
    setEditingJob(job)
    setModalOpen(true)
  }

  const items = data?.items ?? []
  const totalPages = Math.max(1, data?.total_pages ?? 1)

  return (
    <AppShell
      title="Applications"
      subtitle={
        data
          ? `${data.total} ${data.total === 1 ? 'role' : 'roles'} tracked across your search`
          : 'Search, filter, and manage every role you have applied to.'
      }
      onAddApplication={openCreate}
    >
      {error && (
        <div className="mb-5 flex items-center justify-between gap-4 rounded-2xl border border-[#e35336]/30 bg-[#e35336]/10 px-4 py-3 text-sm text-[#9e3b33]">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void loadJobs()}
            className="rounded-lg bg-[#e35336] px-3 py-1 text-xs font-semibold text-white cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Filter Toolbar */}
      <section className="mb-5 flex flex-col gap-3 rounded-[20px] border border-line bg-paper p-4 shadow-[0_14px_34px_-28px_rgba(89,51,28,0.4)] md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 md:max-w-sm">
          <Search
            size={16}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search company, role, or location..."
            className="w-full rounded-xl border border-line bg-input py-2 pr-3.5 pl-9 text-sm text-ink placeholder:text-[#a69d8e] focus:border-[#e35336] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filter by stage"
            value={statusFilter}
            onChange={(e) => {
              setLoading(true)
              setError(null)
              setPage(1)
              setStatusFilter(e.target.value as JobStatus | '')
            }}
            className="rounded-xl border border-line bg-input px-3 py-2 text-sm text-ink focus:border-[#e35336] focus:outline-none"
          >
            <option value="">All stages</option>
            {JOB_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort by"
            value={`${sortBy}:${order}`}
            onChange={(e) => {
              const [nextSort, nextOrder] = e.target.value.split(':') as [
                NonNullable<JobsQueryParams['sort_by']>,
                'asc' | 'desc',
              ]
              setLoading(true)
              setError(null)
              setPage(1)
              setSortBy(nextSort)
              setOrder(nextOrder)
            }}
            className="rounded-xl border border-line bg-input px-3 py-2 text-sm text-ink focus:border-[#e35336] focus:outline-none"
          >
            <option value="created_at:desc">Recently added</option>
            <option value="applied_date:desc">Applied date (newest)</option>
            <option value="applied_date:asc">Applied date (oldest)</option>
            <option value="company:asc">Company (A–Z)</option>
            <option value="salary:desc">Salary (high–low)</option>
          </select>
        </div>
      </section>

      {/* Applications Table */}
      <section className="overflow-hidden rounded-[22px] border border-line bg-paper shadow-[0_18px_42px_-32px_rgba(89,51,28,0.42)]">
        {loading ? (
          <div className="py-16 text-center text-sm text-muted">
            Loading applications...
          </div>
        ) : items.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="font-[Manrope] text-lg font-semibold text-ink">
              {search || statusFilter ? 'No matching applications' : 'No applications yet'}
            </p>
            <p className="mt-1 text-sm text-muted">
              {search || statusFilter
                ? 'Try clearing your search or stage filter.'
                : 'Log your first application to start tracking your job search.'}
            </p>
            {!(search || statusFilter) && (
              <button
                type="button"
                onClick={openCreate}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#e35336] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#d1472c] cursor-pointer"
              >
                <Plus size={15} />
                Add application
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-canvas/55 text-[11px] font-bold tracking-[0.09em] text-muted uppercase">
                  <th className="px-5 py-3.5">Role &amp; Company</th>
                  <th className="px-4 py-3.5">Stage</th>
                  <th className="hidden px-4 py-3.5 md:table-cell">Location</th>
                  <th className="hidden px-4 py-3.5 lg:table-cell">Salary</th>
                  <th className="hidden px-4 py-3.5 sm:table-cell">Applied</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/70">
                {items.map((job) => (
                  <tr
                    key={job.id}
                    onClick={() => setSelectedJob(job)}
                    className="cursor-pointer transition hover:bg-canvas/45"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-ink">{job.job_title}</p>
                      <p className="text-xs text-muted">
                        {job.company}
                        {job.source ? ` · ${job.source}` : ''}
                      </p>
                    </td>

                    <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                      <div className="inline-flex items-center gap-2">
                        <StatusBadge status={job.status} size="sm" />
                        <select
                          aria-label={`Change stage for ${job.company}`}
                          value={job.status}
                          onChange={(e) =>
                            void handleStatusChange(job, e.target.value as JobStatus)
                          }
                          className="rounded-lg border border-transparent bg-transparent py-0.5 text-xs text-muted hover:border-line hover:bg-input focus:border-[#e35336] focus:outline-none cursor-pointer"
                        >
                          {JOB_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>

                    <td className="hidden px-4 py-3.5 text-muted md:table-cell">
                      {job.location || '—'}
                    </td>

                    <td className="hidden px-4 py-3.5 font-medium tabular-nums text-ink lg:table-cell">
                      {formatSalary(job.salary)}
                    </td>

                    <td className="hidden px-4 py-3.5 text-muted sm:table-cell">
                      {formatDate(job.applied_date)}
                    </td>

                    <td
                      className="px-5 py-3.5 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center justify-end gap-1">
                        {job.job_url && (
                          <a
                            href={job.job_url}
                            target="_blank"
                            rel="noreferrer"
                            className="grid h-8 w-8 place-items-center rounded-lg text-muted transition hover:bg-soft hover:text-ink"
                            title="Open posting"
                            aria-label="Open posting"
                          >
                            <ExternalLink size={15} />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => openEdit(job)}
                          className="grid h-8 w-8 place-items-center rounded-lg text-muted transition hover:bg-soft hover:text-ink cursor-pointer"
                          title="Edit"
                          aria-label="Edit application"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(job)}
                          className="grid h-8 w-8 place-items-center rounded-lg text-muted transition hover:bg-[#9e3b33]/12 hover:text-[#9e3b33] cursor-pointer"
                          title="Delete"
                          aria-label="Delete application"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {data && data.total > 0 && (
          <div className="flex items-center justify-between border-t border-line px-5 py-3 text-xs text-muted">
            <span>
              Page <strong className="text-ink">{data.page}</strong> of{' '}
              <strong className="text-ink">{totalPages}</strong> · {data.total} total
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => {
                  setLoading(true)
                  setError(null)
                  setPage((p) => Math.max(1, p - 1))
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-input px-2.5 py-1.5 font-semibold text-ink transition hover:bg-soft disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft size={14} /> Prev
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => {
                  setLoading(true)
                  setError(null)
                  setPage((p) => Math.min(totalPages, p + 1))
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-input px-2.5 py-1.5 font-semibold text-ink transition hover:bg-soft disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </section>

      <JobDetailDrawer
        job={selectedJob}
        onClose={() => setSelectedJob(null)}
        onEdit={(job) => {
          setSelectedJob(null)
          openEdit(job)
        }}
        onDelete={(job) => void handleDelete(job)}
        onStatusChange={(job, nextStatus) => void handleStatusChange(job, nextStatus)}
      />

      <JobModal
        open={modalOpen}
        initialJob={editingJob}
        onClose={() => setModalOpen(false)}
        onSaved={() => void loadJobs()}
      />
    </AppShell>
  )
}
