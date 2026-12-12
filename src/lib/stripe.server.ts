import Stripe from 'stripe';
const getEnv = (key: string): string => {
  const value = process.env[key];
  if (!value) throw new Error(`${key} is not configured`);
  return value;
};

export type StripeEnv = 'sandbox' | 'live';

export function getStripeServerEnvironment(): StripeEnv {
  const key = getEnv('STRIPE_SECRET_KEY');
  if (key.startsWith('sk_test_')) return 'sandbox';
  if (key.startsWith('sk_live_')) return 'live';
  throw new Error('STRIPE_SECRET_KEY must start with sk_test_ or sk_live_');
}

export function createStripeClient(expectedEnvironment?: StripeEnv): Stripe {
  const environment = getStripeServerEnvironment();
  if (expectedEnvironment && expectedEnvironment !== environment) {
    throw new Error('Stripe public and secret keys must use the same environment');
  }
  return new Stripe(getEnv('STRIPE_SECRET_KEY'), {
    apiVersion: '2026-03-25.dahlia',
    httpClient: Stripe.createFetchHttpClient(),
  });
}

export function getStripeErrorMessage(error: unknown): string {
  if (error && typeof error === 'object') {
    const stripeError = error as {
      message?: string; type?: string; code?: string; decline_code?: string; param?: string; requestId?: string;
      raw?: { message?: string; type?: string; code?: string; decline_code?: string; param?: string; requestId?: string };
    };
    const message = stripeError.raw?.message ?? stripeError.message;
    if (message) {
      const details = [
        stripeError.raw?.type ?? stripeError.type,
        stripeError.raw?.code ?? stripeError.code,
        stripeError.raw?.decline_code ?? stripeError.decline_code,
        stripeError.raw?.param ?? stripeError.param,
        stripeError.raw?.requestId ?? stripeError.requestId,
      ].filter(Boolean);
      return details.length ? `${message} (${details.join(', ')})` : message;
    }
  }
  return 'Stripe request failed';
}

export async function verifyWebhook(req: Request): Promise<Stripe.Event> {
  const signature = req.headers.get("stripe-signature");
  const body = await req.text();
  const secret = getEnv('STRIPE_WEBHOOK_SECRET');
  if (!signature || !body) throw new Error("Missing signature or body");
  return createStripeClient().webhooks.constructEventAsync(body, signature, secret);
}
