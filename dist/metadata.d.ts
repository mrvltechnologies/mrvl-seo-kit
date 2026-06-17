import type { Metadata } from "next";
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
export declare const MIN_DESC = 110;
export declare const MAX_DESC = 160;
export interface BuildMetadataInput {
    /** Required: human page title */
    title: string;
    /** Required: meta description. Will be padded with appName fallback if too short. */
    description: string;
    /** Required: canonical path (relative to site root, e.g. "/events/london") */
    path?: string;
    /** Required when calling at root-layout level: full origin */
    origin?: string;
    /**
     * App name used in fallback padding when description is too short, and
     * in og:site_name. e.g. "Gathrd by MRVL", "Poolr by MRVL".
     */
    appName: string;
    /**
     * Short app pitch used to pad too-short descriptions to MIN_DESC.
     * e.g. "Event ticketing for faith communities. Free for communities, powerful for churches."
     * Typed once at the root layout level via wrapping helper.
     */
    appPitch?: string;
    /** Optional: image override (defaults to /opengraph-image). */
    ogImage?: string;
    /** Optional: extra openGraph fields like type, locale */
    ogType?: "website" | "article" | "profile" | "video.other";
    /** Optional: noindex flag for thin pages / staging */
    noindex?: boolean;
}
export declare function buildMetadata(input: BuildMetadataInput): Metadata;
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
export declare function makeAppMetadataBuilder(defaults: {
    appName: string;
    appPitch: string;
    origin: string;
}): (input: Omit<BuildMetadataInput, "appName" | "appPitch" | "origin">) => Metadata;
//# sourceMappingURL=metadata.d.ts.map