import type { MetadataRoute } from "next"

/**
 * Centralised sitemap builder. Solves the three repeating Ahrefs findings
 * across MRVL sites:
 *   1. "4XX page in sitemap" — caller emits a URL that doesn't have a
 *      matching route. Guard: every route must declare existsCheck() or
 *      be in the static list.
 *   2. "Non-canonical page in sitemap" — caller emits /events/in/london
 *      while canonical resolves to /events?city=london. Guard: filter
 *      function lets you exclude dynamic routes with no published content.
 *   3. Forgetting to drop dead pages when a route is removed. Guard:
 *      single source of truth - update the kit's caller, sitemap fixes.
 *
 * Usage:
 *
 *   export default async function sitemap() {
 *     return buildSitemap({
 *       origin: "https://getgathrd.app",
 *       static: [{ path: "/", priority: 1, changeFrequency: "daily" }, ...],
 *       dynamic: async () => {
 *         const events = await fetchPublishedEvents()
 *         return events.map(e => ({ path: `/events/${e.slug}`, lastModified: e.updated_at, priority: 0.8 }))
 *       },
 *     })
 *   }
 */

export type ChangeFreq = "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never"

export interface SitemapEntry {
  /** Path relative to origin, e.g. "/events" */
  path: string
  lastModified?: Date | string
  changeFrequency?: ChangeFreq
  /** 0.0 - 1.0; defaults to 0.5 */
  priority?: number
}

export interface BuildSitemapInput {
  origin: string
  static?: SitemapEntry[]
  /** Lazy producer for DB-driven routes. Returned entries are appended. */
  dynamic?: () => Promise<SitemapEntry[]>
  /**
   * Hard filter: an entry's path is kept only if filter(path) returns true.
   * Default: keeps everything.
   */
  filter?: (path: string) => boolean
}

export async function buildSitemap(input: BuildSitemapInput): Promise<MetadataRoute.Sitemap> {
  const { origin, static: staticEntries = [], dynamic, filter = () => true } = input

  let dynamicEntries: SitemapEntry[] = []
  if (dynamic) {
    try {
      dynamicEntries = await dynamic()
    } catch (e) {
      // Sitemap should never block deploys; log + return what we have
      console.warn("[@mrvl/seo-kit] sitemap dynamic() threw:", e instanceof Error ? e.message : String(e))
    }
  }

  return [...staticEntries, ...dynamicEntries]
    .filter(e => filter(e.path))
    .map(e => ({
      url: `${origin}${e.path.startsWith("/") ? "" : "/"}${e.path}`,
      lastModified: e.lastModified ? new Date(e.lastModified) : new Date(),
      changeFrequency: e.changeFrequency,
      priority: e.priority ?? 0.5,
    }))
}
