import { useEffect } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  Calendar,
  DollarSign,
  ExternalLink,
  MapPin,
  Pencil,
  Tag,
  Trash2,
  X,
} from 'lucide-react'
import { StatusBadge } from '../../components/StatusBadge'
import { formatDate, formatRelativeDate, formatSalary } from '../../lib/format'
import { JOB_STATUSES, type Job, type JobStatus } from '../../types/job'

interface JobDetailDrawerProps {
  job: Job | null
  onClose: () => void
  onEdit: (job: Job) => void
  onDelete: (job: Job) => void
  onStatusChange: (job: Job, status: JobStatus) => void
}

export function JobDetailDrawer({
  job,
  onClose,
  onEdit,
  onDelete,
  onStatusChange,
}: JobDetailDrawerProps) {
  useEffect(() => {
    if (!job) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [job, onClose])

  return (
    <AnimatePresence>
      {job && (
        <motion.div
          className="fixed inset-0 z-40 flex justify-end bg-ink/40 backdrop-blur-xs"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.aside
            aria-label="Application details"
            className="flex h-full w-full max-w-md flex-col border-l border-line bg-paper shadow-2xl"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
              <div className="min-w-0">
                <p className="text-xs font-bold tracking-[0.1em] text-sienna uppercase">
                  {job.company}
                </p>
                <h2 className="mt-1 truncate font-[Manrope] text-xl font-bold tracking-tight text-ink">
                  {job.job_title}
                </h2>
                <div className="mt-2.5">
                  <StatusBadge status={job.status} />
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-line bg-canvas/60 text-muted transition hover:text-ink cursor-pointer"
                aria-label="Close drawer"
              >
                <X size={17} />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
              <div>
                <label className="mb-1.5 block text-xs font-bold tracking-[0.08em] text-muted uppercase">
                  Move stage
                </label>
                <select
                  value={job.status}
                  onChange={(e) => onStatusChange(job, e.target.value as JobStatus)}
                  className="w-full rounded-xl border border-line bg-input px-3.5 py-2.5 text-sm font-medium text-ink focus:border-[#e35336] focus:outline-none"
                >
                  {JOB_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <dl className="grid grid-cols-2 gap-4 rounded-2xl border border-line bg-canvas/45 p-4 text-sm">
                <div>
                  <dt className="flex items-center gap-1.5 text-xs text-muted">
                    <MapPin size={13} /> Location
                  </dt>
                  <dd className="mt-1 font-medium text-ink">
                    {job.location || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1.5 text-xs text-muted">
                    <DollarSign size={13} /> Target annual salary
                  </dt>
                  <dd className="mt-1 font-medium text-ink">
                    {formatSalary(job.salary)}
                  </dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1.5 text-xs text-muted">
                    <Calendar size={13} /> Applied date
                  </dt>
                  <dd className="mt-1 font-medium text-ink">
                    {formatDate(job.applied_date)}
                  </dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1.5 text-xs text-muted">
                    <Tag size={13} /> Source
                  </dt>
                  <dd className="mt-1 font-medium text-ink">
                    {job.source || '—'}
                  </dd>
                </div>
              </dl>

              {job.job_url && (
                <div>
                  <p className="mb-1.5 text-xs font-bold tracking-[0.08em] text-muted uppercase">
                    Posting link
                  </p>
                  <a
                    href={job.job_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex max-w-full items-center gap-2 rounded-xl border border-line bg-input px-3.5 py-2 text-sm font-medium text-[#e35336] transition hover:border-[#e35336] no-underline"
                  >
                    <span className="truncate">{job.job_url}</span>
                    <ExternalLink size={14} className="shrink-0" />
                  </a>
                </div>
              )}

              <div>
                <p className="mb-1.5 text-xs font-bold tracking-[0.08em] text-muted uppercase">
                  Notes
                </p>
                <div className="rounded-2xl border border-line bg-input p-4 text-sm leading-relaxed whitespace-pre-wrap text-ink">
                  {job.notes || (
                    <span className="text-muted">No notes added for this role yet.</span>
                  )}
                </div>
              </div>

              <p className="text-xs text-muted">
                Logged {formatDate(job.created_at)} · Last updated {formatRelativeDate(job.updated_at)}
              </p>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-line px-6 py-4">
              <button
                type="button"
                onClick={() => onDelete(job)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#9e3b33]/25 bg-[#9e3b33]/8 px-3.5 py-2 text-sm font-semibold text-[#9e3b33] transition hover:bg-[#9e3b33]/15 cursor-pointer"
              >
                <Trash2 size={15} />
                Delete
              </button>
              <button
                type="button"
                onClick={() => onEdit(job)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-paper transition hover:bg-[#3d3833] cursor-pointer"
              >
                <Pencil size={15} />
                Edit details
              </button>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
