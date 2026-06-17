"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect } from "react";
export function MrvlErrorBoundary({ error, reset, appName, appAccent = "#4F46E5", appLetter, homeHref = "/", secondaryHref, secondaryLabel, }) {
    useEffect(() => {
        // Routes errors to wherever the app aggregates client errors (Crashr,
        // Sentry, or just the browser console for the platform-wide watcher).
        if (typeof window !== "undefined") {
            console.error(`[${appName}] page error:`, error);
        }
    }, [error, appName]);
    const letter = (appLetter ?? appName.trim().charAt(0) ?? "M").toUpperCase();
    return (_jsx("div", { style: {
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#f8fafc",
            padding: "48px 16px",
            fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
        }, children: _jsxs("div", { style: { maxWidth: 480, width: "100%", textAlign: "center" }, children: [_jsx("div", { style: {
                        width: 64,
                        height: 64,
                        margin: "0 auto 24px",
                        borderRadius: 16,
                        background: `linear-gradient(135deg, ${appAccent} 0%, #7c3aed 100%)`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "white",
                        fontWeight: 900,
                        fontSize: 32,
                    }, children: letter }), _jsx("h1", { style: { fontSize: 24, fontWeight: 700, color: "#0f172a", margin: 0 }, children: "Something went wrong" }), _jsxs("p", { style: { fontSize: 15, color: "#64748b", marginTop: 8, lineHeight: 1.5 }, children: ["The page hit an unexpected error. We have been notified. You can try again or head back to ", appName, "'s home page."] }), _jsxs("div", { style: { marginTop: 24, display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center" }, children: [_jsx("button", { type: "button", onClick: reset, style: {
                                border: "none",
                                cursor: "pointer",
                                background: appAccent,
                                color: "white",
                                padding: "10px 20px",
                                borderRadius: 12,
                                fontWeight: 600,
                                fontSize: 14,
                            }, children: "Try again" }), _jsx("a", { href: homeHref, style: {
                                border: "1px solid #d1d5db",
                                background: "white",
                                color: "#374151",
                                padding: "10px 20px",
                                borderRadius: 12,
                                fontWeight: 600,
                                fontSize: 14,
                                textDecoration: "none",
                            }, children: "Home" }), secondaryHref && secondaryLabel && (_jsx("a", { href: secondaryHref, style: {
                                border: "1px solid #d1d5db",
                                background: "white",
                                color: "#374151",
                                padding: "10px 20px",
                                borderRadius: 12,
                                fontWeight: 600,
                                fontSize: 14,
                                textDecoration: "none",
                            }, children: secondaryLabel }))] }), error.digest && (_jsxs("p", { style: { marginTop: 24, fontSize: 12, color: "#94a3b8", fontFamily: "monospace" }, children: ["Ref: ", error.digest] }))] }) }));
}
//# sourceMappingURL=error-boundary.js.map