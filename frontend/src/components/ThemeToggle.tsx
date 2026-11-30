import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../lib/theme'

interface ThemeToggleProps {
  className?: string
  showLabel?: boolean
}

export function ThemeToggle({ className = '', showLabel = false }: ThemeToggleProps) {
  const { isDark, toggleTheme } = useTheme()

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`inline-flex items-center gap-2 rounded-xl border border-line bg-paper px-3 py-2 text-sm font-medium text-muted transition hover:text-ink cursor-pointer ${className}`}
    >
      {isDark ? <Sun size={15} className="text-apricot" /> : <Moon size={15} className="text-sienna" />}
      {showLabel && <span>{isDark ? 'Light mode' : 'Dark mode'}</span>}
    </button>
  )
}
