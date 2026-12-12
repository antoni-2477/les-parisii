/** The only accepted public origin for generated return and email links. */
export function publicSiteOrigin(value: string | undefined): string {
  if (!value) throw new Error("VITE_SITE_URL is not configured");
  const url = new URL(value);
  const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  if ((url.protocol !== "https:" && !(local && url.protocol === "http:")) || url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
    throw new Error("VITE_SITE_URL must be the public site origin");
  }
  return url.origin;
}
