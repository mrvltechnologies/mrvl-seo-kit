/**
 * Generate llms.txt content from app metadata.
 *
 * Caller passes a structured object instead of writing markdown by hand,
 * which means: (a) the pricing block stays in sync with the actual
 * pricing constants, (b) no agent can ship a hardcoded "£29/month" that
 * doesn't match reality.
 */
export interface LlmsInput {
    appName: string;
    homepage: string;
    tagline: string;
    description: string;
    features: string[];
    audience: string[];
    pricing: {
        free?: string;
        paid?: string;
        bundle?: string;
        note?: string;
    };
    links: {
        label: string;
        url: string;
    }[];
    studio?: {
        name: string;
        description: string;
        siblings: string[];
    };
}
export declare function generateLlms(input: LlmsInput): string;
//# sourceMappingURL=llms.d.ts.map