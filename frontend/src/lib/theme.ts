import { useCallback, useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'

const THEME_KEY = 'applyarc.theme'
const THEME_EVENT = 'applyarc:theme-change'

export function getStoredTheme(): Theme {
  if (typeof window === 'undefined') return 'light'
  const stored = window.localStorage.getItem(THEME_KEY)
  return stored === 'dark' ? 'dark' : 'light'
}

export function applyTheme(theme: Theme) {
  if (typeof document === 'undefined') return
  document.documentElement.setAttribute('data-theme', theme)
  document.documentElement.style.colorScheme = theme
}

export function initTheme() {
  applyTheme(getStoredTheme())
}

export function setTheme(theme: Theme) {
  window.localStorage.setItem(THEME_KEY, theme)
  applyTheme(theme)
  window.dispatchEvent(new CustomEvent<Theme>(THEME_EVENT, { detail: theme }))
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(() => getStoredTheme())

  useEffect(() => {
    function handleThemeChange(event: Event) {
      const next = (event as CustomEvent<Theme>).detail
      if (next === 'light' || next === 'dark') {
        setThemeState(next)
      }
    }

    function handleStorage(event: StorageEvent) {
      if (event.key === THEME_KEY) {
        const next = event.newValue === 'dark' ? 'dark' : 'light'
        applyTheme(next)
        setThemeState(next)
      }
    }

    window.addEventListener(THEME_EVENT, handleThemeChange)
    window.addEventListener('storage', handleStorage)
    return () => {
      window.removeEventListener(THEME_EVENT, handleThemeChange)
      window.removeEventListener('storage', handleStorage)
    }
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }, [theme])

  return {
    theme,
    isDark: theme === 'dark',
    toggleTheme,
  }
}
