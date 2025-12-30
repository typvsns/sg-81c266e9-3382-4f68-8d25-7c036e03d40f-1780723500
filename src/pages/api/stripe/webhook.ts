import type { NextApiRequest, NextApiResponse } from "next";
import Stripe from "stripe";
import { buffer } from "micro";
import { supabase } from "@/integrations/supabase/client";
import type { UserRole } from "@/types";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2025-01-27.acacia",
});

export const config = {
  api: {
    bodyParser: false,
  },
};

// Token allocations for each tier (unified token system)
const TIER_ALLOCATIONS: Record<string, { videos: number; tokens: number }> = {
  FREE: { videos: 1, tokens: 60 },
  STARTER: { videos: 15, tokens: 500 },
  CREATOR: { videos: 40, tokens: 1500 },
  PRO: { videos: 100, tokens: 5000 },
  AGENCY: { videos: 300, tokens: 20000 },
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const sig = req.headers["stripe-signature"];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!sig || !webhookSecret) {
    return res.status(400).json({ error: "Missing signature or webhook secret" });
  }

  let event: Stripe.Event;

  try {
    const buf = await buffer(req);
    event = stripe.webhooks.constructEvent(buf, sig, webhookSecret);
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return res.status(400).json({ error: "Invalid signature" });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.userId || session.client_reference_id;

        if (!userId) {
          console.error("No userId found in session metadata");
          break;
        }

        // Handle subscription purchase
        if (session.mode === "subscription") {
          const tier = session.metadata?.tier as UserRole;
          
          if (tier) {
            // Update user profile with new tier
            const { error: profileError } = await supabase
              .from("profiles")
              .update({
                user_role: tier,
                subscription_status: "active",
                subscription_plan: tier,
                stripe_customer_id: session.customer as string,
              })
              .eq("id", userId);

            if (profileError) {
              console.error("Error updating user profile:", profileError);
            }

            // Allocate tokens based on tier
            await allocateTokensForTier(userId, tier);
          }
        }

        // Handle one-time token pack purchase
        if (session.mode === "payment") {
          const tokens = parseInt(session.metadata?.tokens || "0");

          if (tokens > 0) {
            // Add tokens to user's existing balance
            const { data: currentTokens } = await supabase
              .from("user_tokens")
              .select("tokens")
              .eq("user_id", userId)
              .single();

            const newTokens = (currentTokens?.tokens || 0) + tokens;

            await supabase
              .from("user_tokens")
              .upsert({
                user_id: userId,
                tokens: newTokens,
                updated_at: new Date().toISOString(),
              });

            console.log(`Added ${tokens} tokens to user ${userId}`);
          }
        }
        break;
      }

      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        const userId = subscription.metadata?.userId;

        if (userId) {
          const status = subscription.status === "active" ? "active" : 
                        subscription.status === "canceled" ? "cancelled" :
                        subscription.status;

          await supabase
            .from("profiles")
            .update({ 
              subscription_status: status,
              stripe_customer_id: subscription.customer as string,
            })
            .eq("id", userId);
        }
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        const userId = subscription.metadata?.userId;

        if (userId) {
          // Downgrade to FREE tier
          await supabase
            .from("profiles")
            .update({
              user_role: "FREE",
              subscription_status: "cancelled",
              subscription_plan: null,
            })
            .eq("id", userId);

          await allocateTokensForTier(userId, "FREE");
        }
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        const subscription = await stripe.subscriptions.retrieve(invoice.subscription as string);
        const userId = subscription.metadata?.userId;

        if (userId) {
          await supabase
            .from("profiles")
            .update({ subscription_status: "past_due" })
            .eq("id", userId);
        }
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return res.status(200).json({ received: true });
  } catch (error) {
    console.error("Error processing webhook:", error);
    return res.status(500).json({ error: "Webhook processing failed" });
  }
}

async function allocateTokensForTier(userId: string, tier: string) {
  const allocation = TIER_ALLOCATIONS[tier] || TIER_ALLOCATIONS.FREE;

  await supabase
    .from("user_tokens")
    .upsert({
      user_id: userId,
      videos: allocation.videos,
      tokens: allocation.tokens,
      videos_rollover: 0,
      tokens_rollover: 0,
      updated_at: new Date().toISOString(),
    });

  console.log(`Allocated ${allocation.videos} videos and ${allocation.tokens} tokens to user ${userId} (${tier} tier)`);
}