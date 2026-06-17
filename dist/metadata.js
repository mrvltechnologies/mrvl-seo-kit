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
export const MIN_DESC = 110;
export const MAX_DESC = 160;
/**
 * Pad a description that's under MIN_DESC chars by appending the appPitch.
 * Throws in dev when no pitch is provided so the caller can supply one.
 */
function ensureMinLength(desc, appPitch) {
    const trimmed = desc.trim();
    if (trimmed.length >= MIN_DESC)
        return trimmed.slice(0, MAX_DESC);
    if (!appPitch) {
        if (process.env.NODE_ENV !== "production") {
            throw new Error(`[mrvl/seo-kit] description is only ${trimmed.length} chars (min ${MIN_DESC}); pass appPitch on buildMetadata() or root layout helper to pad safely`);
        }
        // In prod, pad with a generic but truthful suffix so we don't break the page
        return `${trimmed} Built on the MRVL platform.`.slice(0, MAX_DESC);
    }
    const sep = trimmed.endsWith(".") ? " " : ". ";
    return `${trimmed}${sep}${appPitch}`.slice(0, MAX_DESC);
}
export function buildMetadata(input) {
    const { title, description, path = "/", origin, appName, appPitch, ogImage = "/opengraph-image", ogType = "website", noindex = false, } = input;
    const safeDesc = ensureMinLength(description, appPitch);
    const canonical = path;
    const meta = {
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
    };
    if (noindex) {
        meta.robots = { index: false, follow: false };
    }
    return meta;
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
export function makeAppMetadataBuilder(defaults) {
    return (input) => buildMetadata({ ...defaults, ...input });
}
//# sourceMappingURL=metadata.js.map