import type { UserRole } from "@/types";

export interface StripeCheckoutSession {
  sessionId: string;
  url: string;
}

export interface StripeProduct {
  priceId: string;
  amount: number;
  currency: string;
  interval: "month" | "year";
}

// Stripe Price IDs (these would be set in environment variables in production)
const STRIPE_PRICES: Record<UserRole, { monthly: string; yearly: string }> = {
  FREE: { monthly: "", yearly: "" },
  STARTER: {
    monthly: process.env.NEXT_PUBLIC_STRIPE_STARTER_MONTHLY || "price_starter_monthly",
    yearly: process.env.NEXT_PUBLIC_STRIPE_STARTER_YEARLY || "price_starter_yearly",
  },
  PRO: {
    monthly: process.env.NEXT_PUBLIC_STRIPE_PRO_MONTHLY || "price_pro_monthly",
    yearly: process.env.NEXT_PUBLIC_STRIPE_PRO_YEARLY || "price_pro_yearly",
  },
  ENTERPRISE: {
    monthly: process.env.NEXT_PUBLIC_STRIPE_ENTERPRISE_MONTHLY || "price_enterprise_monthly",
    yearly: process.env.NEXT_PUBLIC_STRIPE_ENTERPRISE_YEARLY || "price_enterprise_yearly",
  },
  ADMIN: { monthly: "", yearly: "" },
};

export async function createCheckoutSession(
  role: UserRole,
  billingCycle: "monthly" | "yearly",
  successUrl: string,
  cancelUrl: string
): Promise<StripeCheckoutSession> {
  try {
    const priceId = STRIPE_PRICES[role][billingCycle];

    if (!priceId) {
      throw new Error("Invalid plan or billing cycle");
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
        role,
        billingCycle,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to create checkout session");
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error creating checkout session:", error);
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

export async function cancelSubscription(): Promise<void> {
  try {
    const response = await fetch("/api/stripe/cancel-subscription", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error("Failed to cancel subscription");
    }
  } catch (error) {
    console.error("Error canceling subscription:", error);
    throw error;
  }
}

export function getPriceId(role: UserRole, billingCycle: "monthly" | "yearly"): string {
  return STRIPE_PRICES[role][billingCycle] || "";
}