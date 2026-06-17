/**
 * @mrvl/seo-kit - shared SEO primitives for every MRVL web property.
 *
 * Public API surface (everything else is implementation detail):
 */
export { buildMetadata, makeAppMetadataBuilder, MIN_DESC, MAX_DESC, type BuildMetadataInput, } from "./metadata.js";
export { buildSitemap, type BuildSitemapInput, type SitemapEntry, type ChangeFreq, } from "./sitemap.js";
export { generateLlms, type LlmsInput } from "./llms.js";
export { organization, softwareApplication, webSite, faqPage, breadcrumbList, siteGraph, renderJsonLd, JsonLdGraph, type OrgInput, type SoftwareAppInput, type WebSiteInput, type FaqInput, type BreadcrumbInput, } from "./schema/index.js";
export { MrvlErrorBoundary, type MrvlErrorBoundaryProps } from "./error-boundary.js";
//# sourceMappingURL=index.d.ts.map