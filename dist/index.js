/**
 * @mrvl/seo-kit - shared SEO primitives for every MRVL web property.
 *
 * Public API surface (everything else is implementation detail):
 */
export { buildMetadata, makeAppMetadataBuilder, MIN_DESC, MAX_DESC, } from "./metadata.js";
export { buildSitemap, } from "./sitemap.js";
export { generateLlms } from "./llms.js";
// Schema builders re-exported from the schema entry-point so consumers can
// either `import * as Schema from "@mrvl/seo-kit/schema"` or
// `import { organization } from "@mrvl/seo-kit"`.
export { organization, softwareApplication, webSite, faqPage, breadcrumbList, siteGraph, renderJsonLd, JsonLdGraph, } from "./schema/index.js";
export { MrvlErrorBoundary } from "./error-boundary.js";
//# sourceMappingURL=index.js.map