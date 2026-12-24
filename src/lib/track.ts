/**
 * Minimal funnel analytics. Pushes to window.dataLayer so GA4 / GTM / Meta
 * can be attached later without touching components.
 */
export function track(event: string, props: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  const w = window as unknown as { dataLayer?: unknown[] };
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({ event, ...props });
  if (process.env.NODE_ENV !== "production") {
    console.debug("[track]", event, props);
  }
}
