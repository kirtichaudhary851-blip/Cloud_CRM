// Single source of truth for env-derived config. Components/services import
// FROM HERE, never read `import.meta.env` directly — if a variable is ever
// renamed, only this file changes.
export const APP_CONFIG = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL,
  appName: import.meta.env.VITE_APP_NAME || 'CRM',
}

if (!APP_CONFIG.apiBaseUrl) {
  // Fails loudly in the browser console during dev instead of every request
  // silently hitting `undefined/...`.
  console.error(
    'VITE_API_BASE_URL is not set. Copy frontend/.env.example to frontend/.env and restart the dev server.',
  )
}
