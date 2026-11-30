import { api } from './api'
import type {
  DashboardAnalytics,
  DashboardSummary,
  Job,
  JobPayload,
  JobsQueryParams,
  PaginatedJobs,
  RecentActivityItem,
} from '../types/job'

export const dashboardApi = {
  async getSummary(): Promise<DashboardSummary> {
    const { data } = await api.get<DashboardSummary>('/dashboard/summary')
    return data
  },

  async getAnalytics(months = 12): Promise<DashboardAnalytics> {
    const { data } = await api.get<DashboardAnalytics>('/dashboard/analytics', {
      params: { months },
    })
    return data
  },

  async getRecentActivity(limit = 8): Promise<RecentActivityItem[]> {
    const { data } = await api.get<RecentActivityItem[]>('/dashboard/recent-activity', {
      params: { limit },
    })
    return data
  },
}

export const jobsApi = {
  async list(params: JobsQueryParams = {}): Promise<PaginatedJobs> {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null),
    )
    const { data } = await api.get<PaginatedJobs>('/jobs/', { params: cleanParams })
    return data
  },

  async listAll(params: Omit<JobsQueryParams, 'page' | 'limit'> = {}): Promise<Job[]> {
    const first = await jobsApi.list({ ...params, page: 1, limit: 100 })
    if (first.total_pages <= 1) return first.items

    const rest = await Promise.all(
      Array.from({ length: first.total_pages - 1 }, (_, i) =>
        jobsApi.list({ ...params, page: i + 2, limit: 100 }),
      ),
    )
    return [first, ...rest].flatMap((page) => page.items)
  },

  async get(jobId: number): Promise<Job> {
    const { data } = await api.get<Job>(`/jobs/${jobId}`)
    return data
  },

  async create(payload: JobPayload): Promise<Job> {
    const { data } = await api.post<Job>('/jobs/', payload)
    return data
  },

  async update(jobId: number, payload: Partial<JobPayload>): Promise<Job> {
    const { data } = await api.patch<Job>(`/jobs/${jobId}`, payload)
    return data
  },

  async remove(jobId: number): Promise<void> {
    await api.delete(`/jobs/${jobId}`)
  },
}
