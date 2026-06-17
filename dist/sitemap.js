export async function buildSitemap(input) {
    const { origin, static: staticEntries = [], dynamic, filter = () => true } = input;
    let dynamicEntries = [];
    if (dynamic) {
        try {
            dynamicEntries = await dynamic();
        }
        catch (e) {
            // Sitemap should never block deploys; log + return what we have
            console.warn("[@mrvl/seo-kit] sitemap dynamic() threw:", e instanceof Error ? e.message : String(e));
        }
    }
    return [...staticEntries, ...dynamicEntries]
        .filter(e => filter(e.path))
        .map(e => ({
        url: `${origin}${e.path.startsWith("/") ? "" : "/"}${e.path}`,
        lastModified: e.lastModified ? new Date(e.lastModified) : new Date(),
        changeFrequency: e.changeFrequency,
        priority: e.priority ?? 0.5,
    }));
}
//# sourceMappingURL=sitemap.js.map