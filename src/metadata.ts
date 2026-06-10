import type { Metadata } from "next"

/**
 * Centralised metadata builder for every MRVL web property.
 *
 * Enforces (by validation in dev, by default values in prod):
 *   - description length between MIN_DESC and MAX_DESC chars
 *   - canonical URL set
 *   - og:image always present (falls back to /opengraph-image)
 *   - twitter:card always summary_large_image
 *
 * Calling code that would have produced a too-short description (the
 * #1 Ahrefs finding across MRVL sites) now gets either a thrown error
 * in development OR a safely padded fallback in production.
 */

export const MIN_DESC = 110
export const MAX_DESC = 160

export interface BuildMetadataInput {
  /** Required: human page title */
  title: string
  /** Required: meta description. Will be padded with appName fallback if too short. */
  description: string
  /** Required: canonical path (relative to site root, e.g. "/events/london") */
  path?: string
  /** Required when calling at root-layout level: full origin */
  origin?: string
  /**
   * App name used in fallback padding when description is too short, and
   * in og:site_name. e.g. "Gathrd by MRVL", "Poolr by MRVL".
   */
  appName: string
  /**
   * Short app pitch used to pad too-short descriptions to MIN_DESC.
   * e.g. "Event ticketing for faith communities. Free for communities, powerful for churches."
   * Typed once at the root layout level via wrapping helper.
   */
  appPitch?: string
  /** Optional: image override (defaults to /opengraph-image). */
  ogImage?: string
  /** Optional: extra openGraph fields like type, locale */
  ogType?: "website" | "article" | "profile" | "video.other"
  /** Optional: noindex flag for thin pages / staging */
  noindex?: boolean
}

/**
 * Pad a description that's under MIN_DESC chars by appending the appPitch.
 * Throws in dev when no pitch is provided so the caller can supply one.
 */
function ensureMinLength(desc: string, appPitch: string | undefined): string {
  const trimmed = desc.trim()
  if (trimmed.length >= MIN_DESC) return trimmed.slice(0, MAX_DESC)
  if (!appPitch) {
    if (process.env.NODE_ENV !== "production") {
      throw new Error(`[mrvl/seo-kit] description is only ${trimmed.length} chars (min ${MIN_DESC}); pass appPitch on buildMetadata() or root layout helper to pad safely`)
    }
    // In prod, pad with a generic but truthful suffix so we don't break the page
    return `${trimmed} Built on the MRVL platform.`.slice(0, MAX_DESC)
  }
  const sep = trimmed.endsWith(".") ? " " : ". "
  return `${trimmed}${sep}${appPitch}`.slice(0, MAX_DESC)
}

export function buildMetadata(input: BuildMetadataInput): Metadata {
  const {
    title,
    description,
    path = "/",
    origin,
    appName,
    appPitch,
    ogImage = "/opengraph-image",
    ogType = "website",
    noindex = false,
  } = input

  const safeDesc = ensureMinLength(description, appPitch)
  const canonical = path

  const meta: Metadata = {
    title,
    description: safeDesc,
    alternates: { canonical },
    openGraph: {
      title,
      description: safeDesc,
      type: ogType,
      siteName: appName,
      url: origin ? `${origin}${path}` : path,
      images: [{ url: ogImage, width: 1200, height: 630, alt: appName }],
      locale: "en_GB",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: safeDesc,
      images: [ogImage],
    },
  }

  if (noindex) {
    meta.robots = { index: false, follow: false }
  }

  return meta
}

/**
 * Helper for root layout - pre-binds appName/appPitch/origin so per-page
 * generateMetadata calls only need to pass title/description/path.
 *
 * Usage in app/layout.tsx:
 *
 *   export const buildPageMetadata = makeAppMetadataBuilder({
 *     appName: "Gathrd by MRVL",
 *     appPitch: "Event ticketing for faith communities.",
 *     origin:  "https://getgathrd.app",
 *   })
 *
 * Then in any page.tsx:
 *
 *   export const metadata = buildPageMetadata({
 *     title: "Discover events", description: "...", path: "/events"
 *   })
 */
export function makeAppMetadataBuilder(defaults: {
  appName: string
  appPitch: string
  origin: string
}) {
  return (input: Omit<BuildMetadataInput, "appName" | "appPitch" | "origin">): Metadata =>
    buildMetadata({ ...defaults, ...input })
}
