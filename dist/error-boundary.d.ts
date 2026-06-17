import { type ReactElement } from "react";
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
    error: Error & {
        digest?: string;
    };
    reset: () => void;
    appName: string;
    /** Hex accent colour for the G logo block; defaults to indigo */
    appAccent?: string;
    /** Single-character logo letter (defaults to first letter of appName) */
    appLetter?: string;
    /** Primary "Home" link */
    homeHref?: string;
    /** Optional secondary CTA */
    secondaryHref?: string;
    secondaryLabel?: string;
}
export declare function MrvlErrorBoundary({ error, reset, appName, appAccent, appLetter, homeHref, secondaryHref, secondaryLabel, }: MrvlErrorBoundaryProps): ReactElement;
//# sourceMappingURL=error-boundary.d.ts.map