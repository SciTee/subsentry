export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'subsentry-theme'

/** The explicit choice the user made before, or null if they never picked one. */
export function getStoredTheme(): Theme | null {
  const stored = localStorage.getItem(STORAGE_KEY)
  return stored === 'dark' || stored === 'light' ? stored : null
}

/** Stored choice if any, otherwise fall back to the OS preference. */
export function getPreferredTheme(): Theme {
  const stored = getStoredTheme()
  if (stored) return stored
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

/** Persist an explicit choice and apply it. */
export function applyTheme(theme: Theme): void {
  document.documentElement.classList.toggle('dark', theme === 'dark')
  localStorage.setItem(STORAGE_KEY, theme)
}

/**
 * Apply the preferred theme on load without persisting it, so a first-time
 * visitor follows their OS setting until they explicitly toggle.
 */
export function initTheme(): void {
  document.documentElement.classList.toggle(
    'dark',
    getPreferredTheme() === 'dark',
  )
}
