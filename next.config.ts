import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

/**
 * The Content-Security-Policy is NOT here: it carries a per-request nonce, so proxy.ts sets it
 * (lib/security/csp.ts, TASK-041). A second, static CSP header would be enforced as well.
 */
const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ...(isDev
    ? []
    : [
        { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
      ]),
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  serverExternalPackages: ["pino"],
  async headers() {
    // No CORS headers are emitted: the API is same-origin only by design.
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
