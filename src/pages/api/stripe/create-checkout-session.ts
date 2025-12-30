import type { NextApiRequest, NextApiResponse } from "next";
import Stripe from "stripe";
import { supabase } from "@/integrations/supabase/client";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2025-01-27.acacia",
});

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { 
      priceId, 
      successUrl, 
      cancelUrl, 
      tier, 
      billingCycle, 
      mode,
      tokenPackId,
      videoTokens,
      imageTokens
    } = req.body;

    if (!priceId || !successUrl || !cancelUrl || !mode) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Get user from session
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    // Get or create Stripe customer
    const { data: profile } = await supabase
      .from("profiles")
      .select("stripe_customer_id")
      .eq("id", user.id)
      .single();

    let customerId = profile?.stripe_customer_id;

    if (!customerId) {
      // Create new Stripe customer
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: {
          userId: user.id,
        },
      });
      customerId = customer.id;

      // Save customer ID to profile
      await supabase
        .from("profiles")
        .update({ stripe_customer_id: customerId })
        .eq("id", user.id);
    }

    // Create checkout session based on mode
    const sessionConfig: Stripe.Checkout.SessionCreateParams = {
      mode: mode as "subscription" | "payment",
      payment_method_types: ["card"],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: successUrl,
      cancel_url: cancelUrl,
      customer: customerId,
      client_reference_id: user.id,
    };

    // Add metadata based on purchase type
    if (mode === "subscription") {
      sessionConfig.metadata = {
        userId: user.id,
        tier: tier || "",
        billingCycle: billingCycle || "",
      };
      sessionConfig.subscription_data = {
        metadata: {
          userId: user.id,
          tier: tier || "",
        },
      };
    } else if (mode === "payment") {
      sessionConfig.metadata = {
        userId: user.id,
        tokenPackId: tokenPackId || "",
        videoTokens: videoTokens?.toString() || "0",
        imageTokens: imageTokens?.toString() || "0",
      };
    }

    const session = await stripe.checkout.sessions.create(sessionConfig);

    return res.status(200).json({
      sessionId: session.id,
      url: session.url,
    });
  } catch (error) {
    console.error("Error creating checkout session:", error);
    return res.status(500).json({ 
      error: "Internal server error",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
}