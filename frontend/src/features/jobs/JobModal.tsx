import { useEffect, useState, type FormEvent } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { X } from 'lucide-react'
import { getApiError } from '../../lib/api'
import { jobsApi } from '../../lib/jobsApi'
import { JOB_STATUSES, type Job, type JobPayload, type JobStatus } from '../../types/job'

interface JobModalProps {
  open: boolean
  initialJob?: Job | null
  defaultStatus?: JobStatus
  onClose: () => void
  onSaved: (job: Job, isEdit: boolean) => void
}

interface FormState {
  company: string
  job_title: string
  status: JobStatus
  location: string
  job_url: string
  source: string
  salary: string
  applied_date: string
  notes: string
}

function toFormState(job?: Job | null, defaultStatus: JobStatus = 'Applied'): FormState {
  if (!job) {
    const today = new Date().toISOString().slice(0, 10)
    return {
      company: '',
      job_title: '',
      status: defaultStatus,
      location: '',
      job_url: '',
      source: '',
      salary: '',
      applied_date: today,
      notes: '',
    }
  }
  return {
    company: job.company,
    job_title: job.job_title,
    status: job.status,
    location: job.location ?? '',
    job_url: job.job_url ?? '',
    source: job.source ?? '',
    salary: job.salary !== null && job.salary !== undefined ? String(job.salary) : '',
    applied_date: job.applied_date ?? '',
    notes: job.notes ?? '',
  }
}

export function JobModal({
  open,
  initialJob,
  defaultStatus = 'Applied',
  onClose,
  onSaved,
}: JobModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <JobModalContent
          key={`${initialJob?.id ?? 'new'}-${defaultStatus}`}
          initialJob={initialJob}
          defaultStatus={defaultStatus}
          onClose={onClose}
          onSaved={onSaved}
        />
      )}
    </AnimatePresence>
  )
}

function JobModalContent({
  initialJob,
  defaultStatus = 'Applied',
  onClose,
  onSaved,
}: Omit<JobModalProps, 'open'>) {
  const isEdit = Boolean(initialJob)
  const [form, setForm] = useState<FormState>(() => toFormState(initialJob, defaultStatus))
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !submitting) onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [submitting, onClose])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)

    const company = form.company.trim()
    const job_title = form.job_title.trim()
    if (!company || !job_title) {
      setError('Company and job title are required.')
      return
    }

    const trimmedUrl = form.job_url.trim()
    if (trimmedUrl !== '') {
      try {
        const parsedUrl = new URL(trimmedUrl)
        if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
          setError('Job posting URL must start with http:// or https://.')
          return
        }
      } catch {
        setError('Please enter a valid job posting URL (e.g. https://example.com).')
        return
      }
    }

    const trimmedSalary = form.salary.trim()
    let parsedSalary: number | null = null
    if (trimmedSalary !== '') {
      parsedSalary = Number(trimmedSalary)
      if (Number.isNaN(parsedSalary) || parsedSalary <= 20000) {
        setError('Target annual salary must be greater than 20,000.')
        return
      }
    }

    const payload: JobPayload = {
      company,
      job_title,
      status: form.status,
      location: form.location.trim() || null,
      job_url: trimmedUrl || null,
      source: form.source.trim() || null,
      salary: parsedSalary,
      applied_date: form.applied_date || null,
      notes: form.notes.trim() || null,
    }

    setSubmitting(true)
    try {
      const saved = initialJob
        ? await jobsApi.update(initialJob.id, payload)
        : await jobsApi.create(payload)
      onSaved(saved, isEdit)
      onClose()
    } catch (err) {
      setError(getApiError(err, 'Could not save application. Please check the fields and try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-xs"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={() => !submitting && onClose()}
    >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="job-modal-title"
            className="w-full max-w-xl overflow-hidden rounded-[22px] border border-line bg-paper shadow-[0_32px_80px_-28px_rgba(40,37,34,0.45)]"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-line px-6 py-4">
              <div>
                <p className="text-[11px] font-bold tracking-[0.12em] text-sienna uppercase">
                  {isEdit ? 'Update application' : 'New opportunity'}
                </p>
                <h2
                  id="job-modal-title"
                  className="font-[Manrope] text-xl font-bold tracking-tight text-ink"
                >
                  {isEdit ? `${initialJob?.company} — ${initialJob?.job_title}` : 'Log a job application'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="grid h-9 w-9 place-items-center rounded-xl border border-line bg-canvas/60 text-muted transition hover:text-ink cursor-pointer"
                aria-label="Close modal"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="max-h-[78vh] overflow-y-auto px-6 py-5">
              {error && (
                <div className="mb-4 rounded-xl border border-[#e35336]/30 bg-[#e35336]/10 px-3.5 py-2.5 text-sm text-[#9e3b33]">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-ink">
                    Company <span className="text-[#e35336]">*</span>
                  </span>
                  <input
                    type="text"
                    required
                    maxLength={150}
                    placeholder="e.g. Stripe"
                    value={form.company}
                    onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
                    className="w-full rounded-xl border border-line bg-input px-3.5 py-2.5 text-sm text-ink placeholder:text-[#a69d8e] focus:border-[#e35336] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-ink">
                    Role title <span className="text-[#e35336]">*</span>
                  </span>
                  <input
                    type="text"
                    required
                    maxLength={150}
                    placeholder="e.g. Backend Engineer"
                    value={form.job_title}
                    onChange={(e) => setForm((f) => ({ ...f, job_title: e.target.value }))}
                    className="w-full rounded-xl border border-line bg-input px-3.5 py-2.5 text-sm text-ink placeholder:text-[#a69d8e] focus:border-[#e35336] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-ink">Stage</span>
                  <select
                    value={form.status}
                    onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as JobStatus }))}
                    className="w-full rounded-xl border border-line bg-input px-3.5 py-2.5 text-sm text-ink focus:border-[#e35336] focus:outline-none"
                  >
                    {JOB_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-ink">Applied date</span>
                  <input
                    type="date"
                    value={form.applied_date}
                    onChange={(e) => setForm((f) => ({ ...f, applied_date: e.target.value }))}
                    className="w-full rounded-xl border border-line bg-input px-3.5 py-2.5 text-sm text-ink focus:border-[#e35336] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-ink">Location</span>
                  <input
                    type="text"
                    maxLength={150}
                    placeholder="Remote, Bengaluru, NYC..."
                    value={form.location}
                    onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                    className="w-full rounded-xl border border-line bg-input px-3.5 py-2.5 text-sm text-ink placeholder:text-[#a69d8e] focus:border-[#e35336] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-ink">
                    Target annual salary (INR)
                  </span>
                  <input
                    type="number"
                    min={20001}
                    step={10000}
                    placeholder="e.g. 1200000"
                    value={form.salary}
                    onChange={(e) => setForm((f) => ({ ...f, salary: e.target.value }))}
                    className="w-full rounded-xl border border-line bg-input px-3.5 py-2.5 text-sm text-ink placeholder:text-[#a69d8e] focus:border-[#e35336] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-ink">Source</span>
                  <input
                    type="text"
                    maxLength={100}
                    placeholder="LinkedIn, Referral, Direct..."
                    value={form.source}
                    onChange={(e) => setForm((f) => ({ ...f, source: e.target.value }))}
                    className="w-full rounded-xl border border-line bg-input px-3.5 py-2.5 text-sm text-ink placeholder:text-[#a69d8e] focus:border-[#e35336] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-ink">Job posting URL</span>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={form.job_url}
                    onChange={(e) => setForm((f) => ({ ...f, job_url: e.target.value }))}
                    className="w-full rounded-xl border border-line bg-input px-3.5 py-2.5 text-sm text-ink placeholder:text-[#a69d8e] focus:border-[#e35336] focus:outline-none"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className="mb-1.5 block text-xs font-semibold text-ink">Notes</span>
                  <textarea
                    rows={3}
                    placeholder="Recruiter contact, interview prep, compensation notes..."
                    value={form.notes}
                    onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                    className="w-full resize-y rounded-xl border border-line bg-input px-3.5 py-2.5 text-sm text-ink placeholder:text-[#a69d8e] focus:border-[#e35336] focus:outline-none"
                  />
                </label>
              </div>

              <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-line pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={submitting}
                  className="rounded-xl border border-line bg-paper px-4 py-2 text-sm font-medium text-muted transition hover:text-ink cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-[#e35336] px-5 py-2 text-sm font-semibold text-paper shadow-[0_10px_20px_-10px_rgba(227,83,54,0.8)] transition hover:bg-[#d1472c] disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Saving...' : isEdit ? 'Save changes' : 'Add application'}
                </button>
              </div>
            </form>
      </motion.div>
    </motion.div>
  )
}
