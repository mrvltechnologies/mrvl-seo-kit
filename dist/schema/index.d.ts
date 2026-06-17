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
import type { ReactElement } from "react";
export interface OrgInput {
    name: string;
    url: string;
    logo?: string;
    sameAs?: string[];
}
export interface SoftwareAppInput {
    name: string;
    url: string;
    applicationCategory: string;
    applicationSubCategory?: string;
    operatingSystem: string;
    description: string;
    price?: string;
    priceCurrency?: string;
    aggregateRating?: {
        ratingValue: number;
        ratingCount: number;
        bestRating?: number;
    };
    publisherOrgId?: string;
}
export interface WebSiteInput {
    url: string;
    name: string;
    searchUrlTemplate?: string;
    publisherOrgId?: string;
}
export interface FaqInput {
    faqs: Array<{
        q: string;
        a: string;
    }>;
}
export interface BreadcrumbInput {
    items: Array<{
        name: string;
        url: string;
    }>;
}
export declare function organization(o: OrgInput): Record<string, unknown>;
export declare function softwareApplication(s: SoftwareAppInput): Record<string, unknown>;
export declare function webSite(w: WebSiteInput): Record<string, unknown>;
export declare function faqPage(f: FaqInput): {
    "@type": string;
    mainEntity: {
        "@type": string;
        name: string;
        acceptedAnswer: {
            "@type": string;
            text: string;
        };
    }[];
} | null;
export declare function breadcrumbList(b: BreadcrumbInput): {
    "@type": string;
    itemListElement: {
        "@type": string;
        position: number;
        name: string;
        item: string;
    }[];
} | null;
/**
 * Compose multiple schema objects into a single @graph at @context
 * https://schema.org. This is the format Google prefers over multiple
 * <script> tags.
 */
export declare function siteGraph(nodes: Array<Record<string, unknown> | null>): {
    "@context": string;
    "@graph": Record<string, unknown>[];
};
/**
 * Safe stringifier - escapes </script> sequences that would otherwise
 * break out of the JSON-LD container. ALWAYS use this when emitting
 * inside dangerouslySetInnerHTML.
 */
export declare function renderJsonLd(obj: unknown): string;
/**
 * React component that emits a single @graph JSON-LD block. Use in
 * the root layout (or anywhere) and the @graph format Google prefers.
 */
export declare function JsonLdGraph({ nodes }: {
    nodes: Array<Record<string, unknown> | null>;
}): ReactElement;
//# sourceMappingURL=index.d.ts.map