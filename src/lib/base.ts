// Sub-path base (fire-monitoring vendored addition).
// vite `base` (VITE_BASE=/Feedboard/) → import.meta.env.BASE_URL. Знімаємо
// trailing slash: '/Feedboard/' → '/Feedboard'; root-serving '/' → ''.
// withBase префіксує root-абсолютні навігаційні шляхи, щоб in-app navigation
// (router-links + window.location.href) не втікала на корінь сайту.
export const BASE = (import.meta.env.BASE_URL || '/').replace(/\/$/, '')

export function withBase(path: string): string {
  if (!path.startsWith('/') || path.startsWith('//')) return path
  return path.indexOf(BASE + '/') === 0 || path === BASE ? path : BASE + path
}
