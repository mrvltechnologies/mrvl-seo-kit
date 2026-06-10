# @mrvl/seo-kit

Shared SEO + GEO primitives for every MRVL web property. One package, one
source of truth.

## Why this exists

The Ahrefs site audit (10 Jun 2026) found **173 issues on Gathrd** alone
and similar patterns on every other MRVL site (Poolr, Shpd, Seedr, Score).
Most of them were the same shape:

- Meta description too short on dynamic pages (101 on Gathrd, 8 on Shpd, ...)
- Open Graph tags incomplete (1 / 3 / 27 / 5 across sites)
- H1 missing on auth/dashboard pages (5 / 3 / 1 / 6)
- Sitemap entries pointing at 404s or non-canonical URLs (1+19 / etc.)
- Schema.org rich-results validation errors (26 on Poolr, 5 on Seedr)

The fix pattern is identical across all of them. This kit exists so the
fix has to be written **once** and is impossible to forget in a new
MRVL app.

## What's in it

| Module | What it does |
|---|---|
| `buildMetadata()` | Enforced meta description length (110-160 chars), canonical URL set, og:image guaranteed, twitter:card filled in |
| `buildSitemap()` | Filters dead URLs and lets you supply a dynamic resolver without forgetting to drop empty city/event pages |
| `generateLlms()` | Builds llms.txt from one structured input - no more stale £29 hardcoded |
| Schema builders (`organization`, `softwareApplication`, `webSite`, `faqPage`, `breadcrumbList`) | Output Google Rich-Results-valid JSON-LD |
| `MrvlErrorBoundary` | Branded `app/error.tsx` replacement instead of the default Next.js error screen |
| `mrvl-seo-check` CLI | Pre-commit / CI check that catches H1 missing, voice rule violations, `console.log` leftover, em-dashes in our copy |

## Install

This is a private workspace package - not published on npm. Wire it into
a MRVL app's package.json via a relative file dependency:

```json
{
  "dependencies": {
    "@mrvl/seo-kit": "file:../mrvl-seo-kit"
  }
}
```

Then `npm install`, build the kit once (`cd ../mrvl-seo-kit && npm run build`),
and import normally.

## Quick start

### 1. Wire metadata in `app/layout.tsx`

```ts
import { makeAppMetadataBuilder } from "@mrvl/seo-kit"

export const buildPageMetadata = makeAppMetadataBuilder({
  appName: "Gathrd by MRVL",
  appPitch: "Event ticketing for faith communities. Free for communities, powerful for churches.",
  origin:  "https://getgathrd.app",
})

export const metadata = buildPageMetadata({
  title: "Gathrd by MRVL - Event ticketing for faith communities",
  description: "Discover and manage faith community events worldwide.",
  path: "/",
})
```

### 2. Per-page metadata

```ts
// any page.tsx
import { buildPageMetadata } from "@/app/layout"

export const metadata = buildPageMetadata({
  title: "Discover events",
  description: "Faith events near you - worship nights, conferences, retreats.",
  path: "/events",
})
```

### 3. Sitemap

```ts
// app/sitemap.ts
import { buildSitemap } from "@mrvl/seo-kit"

export default async function sitemap() {
  return buildSitemap({
    origin: "https://getgathrd.app",
    static: [
      { path: "/",         priority: 1.0, changeFrequency: "daily" },
      { path: "/events",   priority: 0.9, changeFrequency: "hourly" },
      { path: "/pricing",  priority: 0.7, changeFrequency: "weekly" },
    ],
    dynamic: async () => {
      const events = await fetchPublishedEvents()
      return events.map(e => ({
        path: `/events/${e.slug}`,
        lastModified: e.updated_at,
        priority: 0.8,
      }))
    },
  })
}
```

### 4. Schema in root layout

```tsx
import { JsonLdGraph, organization, webSite, softwareApplication } from "@mrvl/seo-kit"

const ORG_ID = "https://getgathrd.app/#organization"

const graph = [
  organization({ name: "Gathrd by MRVL", url: "https://getgathrd.app", logo: "/icon.png", sameAs: [...] }),
  webSite({ name: "Gathrd", url: "https://getgathrd.app", searchUrlTemplate: "https://getgathrd.app/events?q={search_term_string}", publisherOrgId: ORG_ID }),
  softwareApplication({ name: "Gathrd by MRVL", url: "https://getgathrd.app", applicationCategory: "EventsApplication", operatingSystem: "Web, iOS, Android", description: "...", price: "0", publisherOrgId: ORG_ID }),
]

// In <body>:
<JsonLdGraph nodes={graph} />
```

### 5. Error boundary

```tsx
// app/error.tsx
"use client"
import { MrvlErrorBoundary } from "@mrvl/seo-kit/error-boundary"

export default function Error(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <MrvlErrorBoundary {...props} appName="Gathrd by MRVL" appAccent="#2563eb" secondaryHref="/events" secondaryLabel="Discover events" />
}
```

### 6. CI check

```yaml
# .github/workflows/ci.yml
- run: npx mrvl-seo-check
```

## What it catches (Ahrefs vs the kit)

| Ahrefs finding | Kit prevention |
|---|---|
| Meta description too short | `buildMetadata()` pads with `appPitch` |
| Meta description too long | `buildMetadata()` slices at 160 |
| Open Graph tags incomplete | Default fallback to `/opengraph-image` |
| H1 missing | `mrvl-seo-check` CI gate |
| Non-canonical page in sitemap | `buildSitemap` filter |
| 4XX page in sitemap | `buildSitemap` filter |
| Structured data rich-results error | Strict schema builders |
| Stale pricing in llms.txt | `generateLlms()` reads from one source |

## Versioning

`v0.1.0` is the first working snapshot. Breaking API changes will bump
the minor (we're pre-1.0). Major bump when 5+ MRVL apps are migrated and
the API is locked in.
