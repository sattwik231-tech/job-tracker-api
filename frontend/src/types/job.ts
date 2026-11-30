export const JOB_STATUSES = [
  'Applied',
  'Screening',
  'Assessment',
  'Interview',
  'Offer',
  'Selected',
  'On Hold',
  'Rejected',
  'Withdrawn',
] as const

export type JobStatus = (typeof JOB_STATUSES)[number]

export const ACTIVE_PIPELINE_STATUSES: JobStatus[] = [
  'Applied',
  'Screening',
  'Assessment',
  'Interview',
  'Offer',
  'Selected',
]

export const SECONDARY_STATUSES: JobStatus[] = [
  'On Hold',
  'Rejected',
  'Withdrawn',
]

export const STATUS_META: Record<
  JobStatus,
  { color: string; bg: string; border: string; hint: string }
> = {
  Applied: {
    color: '#1E90FF',
    bg: 'rgba(30, 144, 255, 0.12)',
    border: 'rgba(30, 144, 255, 0.34)',
    hint: 'Application submitted & logged',
  },
  Screening: {
    color: '#8A2BE2',
    bg: 'rgba(138, 43, 226, 0.12)',
    border: 'rgba(138, 43, 226, 0.34)',
    hint: 'Shortlisted for recruiter review',
  },
  Assessment: {
    color: '#FFA07A',
    bg: 'rgba(255, 160, 122, 0.16)',
    border: 'rgba(255, 160, 122, 0.40)',
    hint: 'Take-home or technical screen',
  },
  Interview: {
    color: '#FFD700',
    bg: 'rgba(255, 215, 0, 0.15)',
    border: 'rgba(255, 215, 0, 0.42)',
    hint: 'Team & hiring manager rounds',
  },
  Offer: {
    color: '#90EE90',
    bg: 'rgba(144, 238, 144, 0.16)',
    border: 'rgba(144, 238, 144, 0.42)',
    hint: 'Compensation & terms received',
  },
  Selected: {
    color: '#008000',
    bg: 'rgba(0, 128, 0, 0.13)',
    border: 'rgba(0, 128, 0, 0.34)',
    hint: 'Offer accepted — role secured',
  },
  'On Hold': {
    color: '#777064',
    bg: 'rgba(119, 112, 100, 0.13)',
    border: 'rgba(119, 112, 100, 0.28)',
    hint: 'Paused by company or timing',
  },
  Rejected: {
    color: '#FF0000',
    bg: 'rgba(255, 0, 0, 0.11)',
    border: 'rgba(255, 0, 0, 0.30)',
    hint: 'Closed without an offer',
  },
  Withdrawn: {
    color: '#6b6359',
    bg: 'rgba(107, 99, 89, 0.12)',
    border: 'rgba(107, 99, 89, 0.25)',
    hint: 'Stepped back from process',
  },
}

export interface Job {
  id: number
  user_id: number
  company: string
  job_title: string
  location: string | null
  job_url: string | null
  source: string | null
  status: JobStatus
  salary: string | number | null
  applied_date: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface JobPayload {
  company: string
  job_title: string
  location?: string | null
  job_url?: string | null
  source?: string | null
  status: JobStatus
  salary?: number | null
  applied_date?: string | null
  notes?: string | null
}

export interface PaginatedJobs {
  items: Job[]
  total: number
  page: number
  limit: number
  total_pages: number
}

export interface JobsQueryParams {
  page?: number
  limit?: number
  search?: string
  status?: JobStatus | ''
  sort_by?: 'created_at' | 'applied_date' | 'company' | 'job_title' | 'status' | 'salary'
  order?: 'asc' | 'desc'
}

export interface DashboardSummary {
  total_applications: number
  status_breakdown: Record<JobStatus, number>
}

export interface MonthlyApplicationPoint {
  month: string
  applications: number
}

export interface FunnelMetric {
  count: number
  percentage: number
}

export interface DashboardAnalytics {
  total_applications: number
  monthly_applications: MonthlyApplicationPoint[]
  application_funnel: {
    interview_reached: FunnelMetric
    offer_reached: FunnelMetric
    selected: FunnelMetric
  }
}

export interface RecentActivityItem {
  job_id: number
  company: string
  job_title: string
  status: JobStatus
  created_at: string
  updated_at: string
}
