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
        const userId = session.metadata?.userId;
        const role = session.metadata?.role as UserRole;

        if (userId && role) {
          // Update user profile with new role
          const { error } = await supabase
            .from("profiles")
            .update({
              user_role: role,
              subscription_status: "active",
              subscription_plan: role,
            })
            .eq("id", userId);

          if (error) {
            console.error("Error updating user profile:", error);
          }

          // Allocate tokens based on role
          await allocateTokensForRole(userId, role);
        }
        break;
      }

      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        const userId = subscription.metadata?.userId;

        if (userId) {
          const status = subscription.status === "active" ? "active" : "inactive";
          await supabase
            .from("profiles")
            .update({ subscription_status: status })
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

          await allocateTokensForRole(userId, "FREE");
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

async function allocateTokensForRole(userId: string, role: string) {
  const tokenAllocations: Record<string, { videos: number; tokens: number }> = {
    FREE: { videos: 3, tokens: 1000 },
    STARTER: { videos: 15, tokens: 5000 },
    PRO: { videos: 50, tokens: 20000 },
    ENTERPRISE: { videos: 200, tokens: 100000 },
    ADMIN: { videos: -1, tokens: -1 },
  };

  const allocation = tokenAllocations[role] || tokenAllocations.FREE;

  await supabase
    .from("user_tokens")
    .upsert({
      user_id: userId,
      video_tokens: allocation.videos,
      image_tokens: allocation.tokens,
      video_tokens_rollover: 0,
      image_tokens_rollover: 0,
    });
}