export const CONTENT_SECURITY_POLICY_REPORT_ONLY = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self' https://checkout.stripe.com https://js.stripe.com",
  "script-src 'self' 'unsafe-inline' https://js.stripe.com https://checkout.stripe.com https://m.stripe.com https://m.stripe.network",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https://*.supabase.co https://*.stripe.com https://m.stripe.network",
  "connect-src 'self' https://api.stripe.com https://checkout.stripe.com https://m.stripe.com https://m.stripe.network https://q.stripe.com https://r.stripe.com https://*.supabase.co wss://*.supabase.co",
  "frame-src 'self' https://js.stripe.com https://checkout.stripe.com https://hooks.stripe.com https://m.stripe.network https://*.stripe.com",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
].join("; ");

export const ACTIVE_SECURITY_HEADERS = {
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": 'camera=(), microphone=(), geolocation=(), payment=(self "https://checkout.stripe.com" "https://js.stripe.com"), usb=(), serial=(), bluetooth=(), accelerometer=(), gyroscope=(), magnetometer=()',
} as const;

export function applySecurityHeaders(response: Response): Response {
  for (const [name, value] of Object.entries(ACTIVE_SECURITY_HEADERS)) response.headers.set(name, value);
  response.headers.set("Content-Security-Policy-Report-Only", CONTENT_SECURITY_POLICY_REPORT_ONLY);
  return response;
}
