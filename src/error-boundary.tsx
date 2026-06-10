"use client"

import { useEffect, type ReactElement } from "react"

/**
 * Reusable root error boundary. Caller wires it as a thin re-export from
 * app/error.tsx (Next.js requires the file to live in app/, but the
 * implementation lives here).
 *
 * Usage:
 *
 *   // app/error.tsx
 *   "use client"
 *   import { MrvlErrorBoundary } from "@mrvl/seo-kit/error-boundary"
 *
 *   export default function Error(props: { error: Error & { digest?: string }; reset: () => void }) {
 *     return (
 *       <MrvlErrorBoundary
 *         {...props}
 *         appName="Gathrd by MRVL"
 *         appAccent="#2563eb"        // primary brand colour for the badge
 *         homeHref="/"
 *         secondaryHref="/events"
 *         secondaryLabel="Discover events"
 *       />
 *     )
 *   }
 */

export interface MrvlErrorBoundaryProps {
  error: Error & { digest?: string }
  reset: () => void
  appName: string
  /** Hex accent colour for the G logo block; defaults to indigo */
  appAccent?: string
  /** Single-character logo letter (defaults to first letter of appName) */
  appLetter?: string
  /** Primary "Home" link */
  homeHref?: string
  /** Optional secondary CTA */
  secondaryHref?: string
  secondaryLabel?: string
}

export function MrvlErrorBoundary({
  error,
  reset,
  appName,
  appAccent = "#4F46E5",
  appLetter,
  homeHref = "/",
  secondaryHref,
  secondaryLabel,
}: MrvlErrorBoundaryProps): ReactElement {
  useEffect(() => {
    // Routes errors to wherever the app aggregates client errors (Crashr,
    // Sentry, or just the browser console for the platform-wide watcher).
    if (typeof window !== "undefined") {
      console.error(`[${appName}] page error:`, error)
    }
  }, [error, appName])

  const letter = (appLetter ?? appName.trim().charAt(0) ?? "M").toUpperCase()

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "#f8fafc",
      padding: "48px 16px",
      fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
    }}>
      <div style={{ maxWidth: 480, width: "100%", textAlign: "center" }}>
        <div style={{
          width: 64,
          height: 64,
          margin: "0 auto 24px",
          borderRadius: 16,
          background: `linear-gradient(135deg, ${appAccent} 0%, #7c3aed 100%)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "white",
          fontWeight: 900,
          fontSize: 32,
        }}>
          {letter}
        </div>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: "#0f172a", margin: 0 }}>
          Something went wrong
        </h1>
        <p style={{ fontSize: 15, color: "#64748b", marginTop: 8, lineHeight: 1.5 }}>
          The page hit an unexpected error. We have been notified. You can try again or head back to {appName}&apos;s home page.
        </p>
        <div style={{ marginTop: 24, display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center" }}>
          <button
            type="button"
            onClick={reset}
            style={{
              border: "none",
              cursor: "pointer",
              background: appAccent,
              color: "white",
              padding: "10px 20px",
              borderRadius: 12,
              fontWeight: 600,
              fontSize: 14,
            }}
          >
            Try again
          </button>
          <a
            href={homeHref}
            style={{
              border: "1px solid #d1d5db",
              background: "white",
              color: "#374151",
              padding: "10px 20px",
              borderRadius: 12,
              fontWeight: 600,
              fontSize: 14,
              textDecoration: "none",
            }}
          >
            Home
          </a>
          {secondaryHref && secondaryLabel && (
            <a
              href={secondaryHref}
              style={{
                border: "1px solid #d1d5db",
                background: "white",
                color: "#374151",
                padding: "10px 20px",
                borderRadius: 12,
                fontWeight: 600,
                fontSize: 14,
                textDecoration: "none",
              }}
            >
              {secondaryLabel}
            </a>
          )}
        </div>
        {error.digest && (
          <p style={{ marginTop: 24, fontSize: 12, color: "#94a3b8", fontFamily: "monospace" }}>
            Ref: {error.digest}
          </p>
        )}
      </div>
    </div>
  )
}
