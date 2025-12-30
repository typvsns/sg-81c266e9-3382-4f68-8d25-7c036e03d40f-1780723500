import type { UserRole } from "@/types";

export interface StripeCheckoutSession {
  sessionId: string;
  url: string;
}

export interface TokenPack {
  id: string;
  name: string;
  price: number;
  priceId: string;
  tokens: number;
  equivalents: string;
  badge?: string;
  bestValue?: boolean;
}

// Subscription Price IDs from environment variables
const STRIPE_SUBSCRIPTION_PRICES: Record<string, { monthly: string; yearly: string }> = {
  STARTER: {
    monthly: process.env.NEXT_PUBLIC_STRIPE_STARTER_PRICE_ID || process.env.STRIPE_STARTER_PRICE_ID || "",
    yearly: process.env.NEXT_PUBLIC_STRIPE_STARTER_YEARLY_PRICE_ID || process.env.STRIPE_STARTER_YEARLY_PRICE_ID || "",
  },
  CREATOR: {
    monthly: process.env.NEXT_PUBLIC_STRIPE_CREATOR_PRICE_ID || process.env.STRIPE_CREATOR_PRICE_ID || "",
    yearly: process.env.NEXT_PUBLIC_STRIPE_CREATOR_YEARLY_PRICE_ID || process.env.STRIPE_CREATOR_YEARLY_PRICE_ID || "",
  },
  PRO: {
    monthly: process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID || process.env.STRIPE_PRO_PRICE_ID || "",
    yearly: process.env.NEXT_PUBLIC_STRIPE_PRO_YEARLY_PRICE_ID || process.env.STRIPE_PRO_YEARLY_PRICE_ID || "",
  },
  AGENCY: {
    monthly: process.env.NEXT_PUBLIC_STRIPE_AGENCY_PRICE_ID || process.env.STRIPE_AGENCY_PRICE_ID || "",
    yearly: process.env.NEXT_PUBLIC_STRIPE_AGENCY_YEARLY_PRICE_ID || process.env.STRIPE_AGENCY_YEARLY_PRICE_ID || "",
  },
};

// Token Pack configurations with single token type
export const TOKEN_PACKS: TokenPack[] = [
  {
    id: "boost",
    name: "Boost",
    price: 9.95,
    priceId: process.env.NEXT_PUBLIC_STRIPE_BOOST_PACK_PRICE_ID || process.env.STRIPE_BOOST_PACK_PRICE_ID || "",
    tokens: 200,
    equivalents: "= 40 image regens or 6 animations",
  },
  {
    id: "power",
    name: "Power",
    price: 19.95,
    priceId: process.env.NEXT_PUBLIC_STRIPE_POWER_PACK_PRICE_ID || process.env.STRIPE_POWER_PACK_PRICE_ID || "",
    tokens: 450,
    equivalents: "= 90 image regens or 15 animations",
    badge: "12% off",
  },
  {
    id: "ultra",
    name: "Ultra",
    price: 39.95,
    priceId: process.env.NEXT_PUBLIC_STRIPE_ULTRA_PACK_PRICE_ID || process.env.STRIPE_ULTRA_PACK_PRICE_ID || "",
    tokens: 1000,
    equivalents: "= 200 image regens or 33 animations",
    badge: "20% off",
  },
  {
    id: "mega",
    name: "Mega",
    price: 69.95,
    priceId: process.env.NEXT_PUBLIC_STRIPE_MEGA_PACK_PRICE_ID || process.env.STRIPE_MEGA_PACK_PRICE_ID || "",
    tokens: 2000,
    equivalents: "= 400 image regens or 66 animations",
    badge: "Best Value",
    bestValue: true,
  },
  {
    id: "studio",
    name: "Studio",
    price: 99.95,
    priceId: process.env.NEXT_PUBLIC_STRIPE_STUDIO_PACK_PRICE_ID || process.env.STRIPE_STUDIO_PACK_PRICE_ID || "",
    tokens: 4000,
    equivalents: "= 800 image regens or 133 animations",
    badge: "50% off",
  },
];

export async function createSubscriptionCheckout(
  tier: string,
  billingCycle: "monthly" | "yearly",
  successUrl: string,
  cancelUrl: string
): Promise<StripeCheckoutSession> {
  try {
    const priceId = STRIPE_SUBSCRIPTION_PRICES[tier]?.[billingCycle];

    if (!priceId) {
      throw new Error(`Invalid subscription tier or billing cycle: ${tier} ${billingCycle}`);
    }

    const response = await fetch("/api/stripe/create-checkout-session", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        priceId,
        successUrl,
        cancelUrl,
        tier,
        billingCycle,
        mode: "subscription",
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to create checkout session");
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error creating subscription checkout:", error);
    throw error;
  }
}

export async function createTokenPackCheckout(
  packId: string,
  successUrl: string,
  cancelUrl: string
): Promise<StripeCheckoutSession> {
  try {
    const tokenPack = TOKEN_PACKS.find(pack => pack.id === packId);

    if (!tokenPack || !tokenPack.priceId) {
      throw new Error(`Invalid token pack: ${packId}`);
    }

    const response = await fetch("/api/stripe/create-checkout-session", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        priceId: tokenPack.priceId,
        successUrl,
        cancelUrl,
        tokenPackId: packId,
        tokens: tokenPack.tokens,
        mode: "payment",
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to create checkout session");
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error creating token pack checkout:", error);
    throw error;
  }
}

export async function createPortalSession(returnUrl: string): Promise<{ url: string }> {
  try {
    const response = await fetch("/api/stripe/create-portal-session", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        returnUrl,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to create portal session");
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error creating portal session:", error);
    throw error;
  }
}

export function getSubscriptionPriceId(tier: string, billingCycle: "monthly" | "yearly"): string {
  return STRIPE_SUBSCRIPTION_PRICES[tier]?.[billingCycle] || "";
}

export function getTokenPackById(packId: string): TokenPack | undefined {
  return TOKEN_PACKS.find(pack => pack.id === packId);
}