export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'subsentry-theme'

export function getStoredTheme(): Theme {
  return localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light'
}

export function applyTheme(theme: Theme): void {
  document.documentElement.classList.toggle('dark', theme === 'dark')
  localStorage.setItem(STORAGE_KEY, theme)
}

/** Apply the saved theme as early as possible to avoid a flash on load. */
export function initTheme(): void {
  applyTheme(getStoredTheme())
}
