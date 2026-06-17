/**
 * MRVL schema.org builders.
 *
 * Each builder returns a typed object that can be stringified into a
 * <script type="application/ld+json"> tag. The shape is conformant to
 * Google's Rich Results Test, addressing the "Structured data has Google
 * rich results validation error" finding seen on Poolr (26 errors) and
 * Seedr (5 errors).
 *
 * Use the helper `renderJsonLd()` to safely stringify in a server
 * component:
 *
 *   <script
 *     type="application/ld+json"
 *     dangerouslySetInnerHTML={{ __html: renderJsonLd(graph) }}
 *   />
 */
import { createElement } from "react";
// ---------- Builders ----------
export function organization(o) {
    const out = {
        "@type": "Organization",
        "@id": `${o.url.replace(/\/$/, "")}/#organization`,
        name: o.name,
        url: o.url,
    };
    if (o.logo)
        out.logo = o.logo;
    if (o.sameAs && o.sameAs.length > 0)
        out.sameAs = o.sameAs;
    return out;
}
export function softwareApplication(s) {
    const out = {
        "@type": "SoftwareApplication",
        "@id": `${s.url.replace(/\/$/, "")}/#software`,
        name: s.name,
        url: s.url,
        applicationCategory: s.applicationCategory,
        operatingSystem: s.operatingSystem,
        description: s.description,
    };
    if (s.applicationSubCategory)
        out.applicationSubCategory = s.applicationSubCategory;
    // Google Rich Results requires Offer with price + priceCurrency together
    if (s.price !== undefined) {
        out.offers = {
            "@type": "Offer",
            price: s.price,
            priceCurrency: s.priceCurrency ?? "GBP",
            // availability is REQUIRED for valid rich results when offers is present
            availability: "https://schema.org/InStock",
        };
    }
    // Aggregate rating requires BOTH ratingValue and ratingCount (Google validates strictly)
    if (s.aggregateRating?.ratingValue && s.aggregateRating?.ratingCount) {
        out.aggregateRating = {
            "@type": "AggregateRating",
            ratingValue: s.aggregateRating.ratingValue,
            ratingCount: s.aggregateRating.ratingCount,
            bestRating: s.aggregateRating.bestRating ?? 5,
        };
    }
    if (s.publisherOrgId)
        out.publisher = { "@id": s.publisherOrgId };
    return out;
}
export function webSite(w) {
    const out = {
        "@type": "WebSite",
        "@id": `${w.url.replace(/\/$/, "")}/#website`,
        url: w.url,
        name: w.name,
        inLanguage: "en-GB",
    };
    if (w.searchUrlTemplate) {
        out.potentialAction = {
            "@type": "SearchAction",
            target: { "@type": "EntryPoint", urlTemplate: w.searchUrlTemplate },
            "query-input": "required name=search_term_string",
        };
    }
    if (w.publisherOrgId)
        out.publisher = { "@id": w.publisherOrgId };
    return out;
}
export function faqPage(f) {
    if (!f.faqs || f.faqs.length === 0)
        return null;
    return {
        "@type": "FAQPage",
        mainEntity: f.faqs.map(({ q, a }) => ({
            "@type": "Question",
            name: q,
            acceptedAnswer: {
                "@type": "Answer",
                text: a.replace(/<[^>]+>/g, "").trim(),
            },
        })),
    };
}
export function breadcrumbList(b) {
    if (!b.items || b.items.length === 0)
        return null;
    return {
        "@type": "BreadcrumbList",
        itemListElement: b.items.map((item, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: item.name,
            item: item.url,
        })),
    };
}
// ---------- Graph composer ----------
/**
 * Compose multiple schema objects into a single @graph at @context
 * https://schema.org. This is the format Google prefers over multiple
 * <script> tags.
 */
export function siteGraph(nodes) {
    const filtered = nodes.filter(Boolean);
    return {
        "@context": "https://schema.org",
        "@graph": filtered,
    };
}
/**
 * Safe stringifier - escapes </script> sequences that would otherwise
 * break out of the JSON-LD container. ALWAYS use this when emitting
 * inside dangerouslySetInnerHTML.
 */
export function renderJsonLd(obj) {
    return JSON.stringify(obj).replace(/<\/script/gi, "<\\/script");
}
/**
 * React component that emits a single @graph JSON-LD block. Use in
 * the root layout (or anywhere) and the @graph format Google prefers.
 */
export function JsonLdGraph({ nodes }) {
    const graph = siteGraph(nodes);
    return createElement("script", {
        type: "application/ld+json",
        dangerouslySetInnerHTML: { __html: renderJsonLd(graph) },
    });
}
//# sourceMappingURL=index.js.map