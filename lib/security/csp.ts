/**
 * Content-Security-Policy with a per-request nonce (TASK-041, backlog B10; ADR-LeaveTrack-E019).
 *
 * `proxy.ts` builds one per request and sets it on the request (so Next puts the nonce on its own
 * bootstrap scripts while rendering) and on the response. No inline script runs without it.
 *
 * - No `'strict-dynamic'`: it makes browsers ignore `'self'`, which would block the script files
 *   served from our own origin (e.g. /api-docs). `'self'` + the nonce is enough: Next's scripts
 *   are same-origin files or nonced inline tags.
 * - `style-src` keeps `'unsafe-inline'`: React, Radix and the charts write inline style
 *   attributes, which a nonce cannot cover. Only scripts are in scope here.
 */
export function newNonce(): string {
  return btoa(crypto.randomUUID());
}

export function buildCsp(nonce: string, isDev: boolean): string {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join("; ");
}
