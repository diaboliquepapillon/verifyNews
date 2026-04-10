/** Best-effort hostname from a user-typed URL (Stage 1 ingestion helper). */
export function extractDomain(raw: string | undefined): string | null {
  const s = raw?.trim();
  if (!s) return null;
  let href = s;
  if (!/^https?:\/\//i.test(href)) {
    if (!/[.]/.test(href)) return null;
    href = `https://${href}`;
  }
  try {
    const host = new URL(href).hostname.toLowerCase();
    return host.replace(/^www\./, "") || null;
  } catch {
    return null;
  }
}
