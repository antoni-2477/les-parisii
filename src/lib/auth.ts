export function safeDashboardRedirect(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || /[\\\r\n]/.test(value)) return "/dashboard";
  try {
    const url = new URL(value, "https://local.invalid");
    return url.origin === "https://local.invalid" && (url.pathname === "/dashboard" || url.pathname.startsWith("/dashboard/")) ? url.pathname + url.search + url.hash : "/dashboard";
  } catch { return "/dashboard"; }
}

export function authHead(title: string, description: string) {
  return { meta: [
    { title: `${title} — Les Parisii` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} — Les Parisii` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] };
}

export function authError(message: string) {
  if (/invalid login/i.test(message)) return "Email ou mot de passe incorrect.";
  if (/email not confirmed/i.test(message)) return "Vérifiez votre adresse email avant de vous connecter.";
  if (/already registered/i.test(message)) return "Un compte existe déjà avec cette adresse email.";
  if (/rate limit|too many/i.test(message)) return "Trop de tentatives. Réessayez dans quelques minutes.";
  if (/password/i.test(message)) return "Ce mot de passe ne peut pas être utilisé. Choisissez-en un autre.";
  return "La demande n’a pas abouti. Veuillez réessayer.";
}