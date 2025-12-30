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

// Token allocations for each tier
const TIER_ALLOCATIONS: Record<string, { videos: number; images: number }> = {
  FREE: { videos: 3, images: 1000 },
  STARTER: { videos: 15, images: 5000 },
  CREATOR: { videos: 30, images: 12000 },
  PRO: { videos: 75, images: 30000 },
  AGENCY: { videos: 200, images: 100000 },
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
          const videoTokens = parseInt(session.metadata?.videoTokens || "0");
          const imageTokens = parseInt(session.metadata?.imageTokens || "0");

          if (videoTokens > 0 || imageTokens > 0) {
            // Add tokens to user's existing balance
            const { data: currentTokens } = await supabase
              .from("user_tokens")
              .select("video_tokens, image_tokens")
              .eq("user_id", userId)
              .single();

            const newVideoTokens = (currentTokens?.video_tokens || 0) + videoTokens;
            const newImageTokens = (currentTokens?.image_tokens || 0) + imageTokens;

            await supabase
              .from("user_tokens")
              .upsert({
                user_id: userId,
                video_tokens: newVideoTokens,
                image_tokens: newImageTokens,
                updated_at: new Date().toISOString(),
              });

            console.log(`Added ${videoTokens} video tokens and ${imageTokens} image tokens to user ${userId}`);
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
      video_tokens: allocation.videos,
      image_tokens: allocation.images,
      video_tokens_rollover: 0,
      image_tokens_rollover: 0,
      updated_at: new Date().toISOString(),
    });

  console.log(`Allocated ${allocation.videos} video tokens and ${allocation.images} image tokens to user ${userId} (${tier} tier)`);
}