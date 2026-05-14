export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'subsentry-theme'

export function getStoredTheme(): Theme {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored === 'light') return 'light'
  // Default everyone to dark — it just looks better.
  return 'dark'
}

export function applyTheme(theme: Theme): void {
  document.documentElement.classList.toggle('dark', theme === 'dark')
  localStorage.setItem(STORAGE_KEY, theme)
}

/** Apply the saved theme as early as possible to avoid a flash on load. */
export function initTheme(): void {
  applyTheme(getStoredTheme())
}
