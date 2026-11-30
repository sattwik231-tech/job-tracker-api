import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowRight, MapPin, Plus } from 'lucide-react'
import { AppShell } from '../../components/AppShell'
import { StatusBadge } from '../../components/StatusBadge'
import { getApiError } from '../../lib/api'
import { formatDate, formatSalary } from '../../lib/format'
import { jobsApi } from '../../lib/jobsApi'
import {
  ACTIVE_PIPELINE_STATUSES,
  SECONDARY_STATUSES,
  STATUS_META,
  type Job,
  type JobStatus,
} from '../../types/job'
import { JobDetailDrawer } from '../jobs/JobDetailDrawer'
import { JobModal } from '../jobs/JobModal'

export function PipelinePage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [modalDefaultStatus, setModalDefaultStatus] = useState<JobStatus>('Applied')
  const [editingJob, setEditingJob] = useState<Job | null>(null)
  const [selectedJob, setSelectedJob] = useState<Job | null>(null)

  const fetchPipelineData = useCallback(() => {
    return jobsApi.listAll({ sort_by: 'created_at', order: 'desc' })
  }, [])

  const loadPipeline = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const allJobs = await fetchPipelineData()
      setJobs(allJobs)
    } catch (err) {
      setError(getApiError(err, 'Could not load pipeline.'))
    } finally {
      setLoading(false)
    }
  }, [fetchPipelineData])

  useEffect(() => {
    let active = true
    fetchPipelineData()
      .then((allJobs) => {
        if (!active) return
        setJobs(allJobs)
        setError(null)
      })
      .catch((err) => {
        if (!active) return
        setError(getApiError(err, 'Could not load pipeline.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [fetchPipelineData])

  const grouped = useMemo(() => {
    const map = new Map<JobStatus, Job[]>()
    for (const status of [...ACTIVE_PIPELINE_STATUSES, ...SECONDARY_STATUSES]) {
      map.set(status, [])
    }
    for (const job of jobs) {
      const list = map.get(job.status)
      if (list) list.push(job)
    }
    return map
  }, [jobs])

  async function moveJob(job: Job, nextStatus: JobStatus) {
    try {
      const updated = await jobsApi.update(job.id, { status: nextStatus })
      setJobs((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
      setSelectedJob((prev) => (prev?.id === updated.id ? updated : prev))
    } catch (err) {
      setError(getApiError(err, 'Could not move application.'))
    }
  }

  async function handleDelete(job: Job) {
    const confirmed = window.confirm(`Delete "${job.job_title}" at ${job.company}?`)
    if (!confirmed) return
    try {
      await jobsApi.remove(job.id)
      setJobs((prev) => prev.filter((item) => item.id !== job.id))
      setSelectedJob((prev) => (prev?.id === job.id ? null : prev))
    } catch (err) {
      setError(getApiError(err, 'Could not delete application.'))
    }
  }

  function openCreateForStage(status: JobStatus) {
    setEditingJob(null)
    setModalDefaultStatus(status)
    setModalOpen(true)
  }

  return (
    <AppShell
      title="Pipeline"
      subtitle="Move active opportunities forward from initial application to offer."
      onAddApplication={() => openCreateForStage('Applied')}
    >
      {error && (
        <div className="mb-5 flex items-center justify-between gap-4 rounded-2xl border border-[#e35336]/30 bg-[#e35336]/10 px-4 py-3 text-sm text-[#9e3b33]">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void loadPipeline()}
            className="rounded-lg bg-[#e35336] px-3 py-1 text-xs font-semibold text-white cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="rounded-[22px] border border-line bg-paper py-16 text-center text-sm text-muted">
          Loading pipeline...
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-6">
            {ACTIVE_PIPELINE_STATUSES.map((stage, stageIndex) => {
              const stageJobs = grouped.get(stage) ?? []
              const meta = STATUS_META[stage]
              const nextStage =
                stageIndex < ACTIVE_PIPELINE_STATUSES.length - 1
                  ? ACTIVE_PIPELINE_STATUSES[stageIndex + 1]
                  : null

              return (
                <section
                  key={stage}
                  className="flex min-h-[320px] flex-col rounded-[20px] border border-line bg-paper/90 p-3.5 shadow-[0_14px_34px_-28px_rgba(89,51,28,0.38)]"
                >
                  <header className="mb-3 flex items-center justify-between border-b border-line/75 pb-2.5">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: meta.color }}
                      />
                      <h2 className="font-[Manrope] text-sm font-bold text-ink">
                        {stage}
                      </h2>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="rounded-full bg-soft px-2 py-0.5 text-[11px] font-bold text-muted">
                        {stageJobs.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => openCreateForStage(stage)}
                        className="grid h-6 w-6 place-items-center rounded-lg text-muted transition hover:bg-soft hover:text-ink cursor-pointer"
                        title={`Add to ${stage}`}
                        aria-label={`Add application to ${stage}`}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </header>

                  <div className="flex flex-1 flex-col gap-2.5">
                    {stageJobs.length === 0 ? (
                      <p className="py-8 text-center text-xs text-[#a69d8e]">
                        No roles in {stage}
                      </p>
                    ) : (
                      stageJobs.map((job) => (
                        <article
                          key={job.id}
                          onClick={() => setSelectedJob(job)}
                          className="group cursor-pointer rounded-2xl border border-line bg-input p-3.5 transition hover:border-[#d4c7a9] hover:shadow-sm"
                        >
                          <p className="text-[11px] font-bold tracking-[0.06em] text-sienna uppercase">
                            {job.company}
                          </p>
                          <h3 className="mt-0.5 font-[Manrope] text-sm font-bold leading-snug text-ink">
                            {job.job_title}
                          </h3>

                          {(job.location || job.salary) && (
                            <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-muted">
                              {job.location && (
                                <span className="inline-flex items-center gap-1">
                                  <MapPin size={11} /> {job.location}
                                </span>
                              )}
                              {job.salary !== null && job.salary !== undefined && (
                                <span className="font-medium text-ink">
                                  {formatSalary(job.salary)}
                                </span>
                              )}
                            </div>
                          )}

                          <div className="mt-3 flex items-center justify-between gap-2 border-t border-line/60 pt-2">
                            <span className="text-[11px] text-muted">
                              {formatDate(job.applied_date)}
                            </span>
                            {nextStage && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  void moveJob(job, nextStage)
                                }}
                                className="inline-flex items-center gap-1 rounded-lg bg-canvas px-2 py-1 text-[11px] font-semibold text-ink transition hover:bg-[#e35336] hover:text-white cursor-pointer"
                                title={`Advance to ${nextStage}`}
                              >
                                {nextStage} <ArrowRight size={11} />
                              </button>
                            )}
                          </div>
                        </article>
                      ))
                    )}
                  </div>
                </section>
              )
            })}
          </div>

          {/* Secondary / Closed Stages */}
          <section className="mt-6 rounded-[22px] border border-line bg-paper p-5">
            <h2 className="font-[Manrope] text-sm font-bold tracking-tight text-ink">
              Paused &amp; closed
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-3">
              {SECONDARY_STATUSES.map((status) => {
                const list = grouped.get(status) ?? []
                return (
                  <div
                    key={status}
                    className="rounded-2xl border border-line/80 bg-canvas/45 p-3.5"
                  >
                    <div className="mb-2.5 flex items-center justify-between">
                      <StatusBadge status={status} size="sm" />
                      <span className="text-xs font-bold text-muted">{list.length}</span>
                    </div>
                    {list.length === 0 ? (
                      <p className="text-xs text-[#a69d8e]">None</p>
                    ) : (
                      <ul className="space-y-1.5">
                        {list.map((job) => (
                          <li key={job.id}>
                            <button
                              type="button"
                              onClick={() => setSelectedJob(job)}
                              className="flex w-full items-center justify-between rounded-xl bg-input px-3 py-2 text-left text-xs transition hover:bg-soft/60 cursor-pointer"
                            >
                              <span className="truncate font-semibold text-ink">
                                {job.job_title}
                              </span>
                              <span className="ml-2 shrink-0 text-muted">
                                {job.company}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        </>
      )}

      <JobDetailDrawer
        job={selectedJob}
        onClose={() => setSelectedJob(null)}
        onEdit={(job) => {
          setSelectedJob(null)
          setEditingJob(job)
          setModalOpen(true)
        }}
        onDelete={(job) => void handleDelete(job)}
        onStatusChange={(job, nextStatus) => void moveJob(job, nextStatus)}
      />

      <JobModal
        open={modalOpen}
        initialJob={editingJob}
        defaultStatus={modalDefaultStatus}
        onClose={() => setModalOpen(false)}
        onSaved={() => void loadPipeline()}
      />
    </AppShell>
  )
}
