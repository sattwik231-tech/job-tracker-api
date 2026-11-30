import type { JobStatus } from '../types/job'
import { getStatusStyle } from '../lib/format'

interface StatusBadgeProps {
  status: JobStatus
  size?: 'sm' | 'md'
}

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const meta = getStatusStyle(status)
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold tracking-tight whitespace-nowrap text-ink ${
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      }`}
      style={{
        backgroundColor: meta.bg,
        borderColor: meta.border,
      }}
    >
      <span
        className="h-2 w-2 rounded-full shrink-0"
        style={{ backgroundColor: meta.color }}
      />
      {status}
    </span>
  )
}
