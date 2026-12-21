/**
 * Resolve a public image path. The single-file build (`pnpm build:single`) embeds every image
 * as a data URL in window.__ASSETS__; the normal build has no such map and uses the path as is.
 */
export function asset(path?: string): string | undefined {
  if (!path) return path
  const map = (globalThis as { __ASSETS__?: Record<string, string> }).__ASSETS__
  return map?.[path] ?? path
}
