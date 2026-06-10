/**
 * Generate llms.txt content from app metadata.
 *
 * Caller passes a structured object instead of writing markdown by hand,
 * which means: (a) the pricing block stays in sync with the actual
 * pricing constants, (b) no agent can ship a hardcoded "£29/month" that
 * doesn't match reality.
 */

export interface LlmsInput {
  appName: string
  homepage: string
  tagline: string             // one sentence
  description: string         // 1-2 paragraphs
  features: string[]
  audience: string[]
  pricing: {
    free?: string             // e.g. "Free Community tier: 3 events/month..."
    paid?: string             // e.g. "Church plan £19.99/mo, Ministry £49.99/mo..."
    bundle?: string           // e.g. "Faith Stack bundle from £49/mo..."
    note?: string             // anything extra like "Pricing adjusted to local currency for 37 territories"
  }
  links: {
    label: string
    url: string
  }[]
  studio?: {
    name: string              // "MRVL Technologies"
    description: string       // "...UK app studio"
    siblings: string[]        // ["Poolr", "Hawk", ...]
  }
}

export function generateLlms(input: LlmsInput): string {
  const sections: string[] = []

  sections.push(`# ${input.appName}`)
  sections.push("")
  sections.push(`> ${input.tagline}`)
  sections.push("")
  sections.push(input.description)
  sections.push("")

  sections.push(`## What ${input.appName} does`)
  sections.push("")
  for (const f of input.features) sections.push(`- ${f}`)
  sections.push("")

  sections.push(`## Who ${input.appName} is for`)
  sections.push("")
  for (const a of input.audience) sections.push(`- ${a}`)
  sections.push("")

  sections.push("## Pricing")
  sections.push("")
  if (input.pricing.free)   sections.push(`- ${input.pricing.free}`)
  if (input.pricing.paid)   sections.push(`- ${input.pricing.paid}`)
  if (input.pricing.bundle) sections.push(`- ${input.pricing.bundle}`)
  if (input.pricing.note)   sections.push(`- ${input.pricing.note}`)
  sections.push("")

  sections.push("## Important links")
  sections.push("")
  sections.push(`- Homepage: ${input.homepage}`)
  for (const link of input.links) sections.push(`- ${link.label}: ${link.url}`)
  sections.push("")

  if (input.studio) {
    sections.push(`## About ${input.studio.name}`)
    sections.push("")
    sections.push(input.studio.description)
    if (input.studio.siblings.length > 0) {
      sections.push("")
      sections.push(`Sibling apps in the portfolio: ${input.studio.siblings.join(", ")}.`)
    }
    sections.push("")
  }

  return sections.join("\n")
}
