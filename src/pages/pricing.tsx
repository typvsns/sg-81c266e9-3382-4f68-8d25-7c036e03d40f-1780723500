import { useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import Image from "next/image";
import Link from "next/link";
import { Check, X, Zap, Crown, Star, Building, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import LandingNavigation from "@/components/LandingNavigation";
import { createSubscriptionCheckout, createTokenPackCheckout, TOKEN_PACKS } from "@/services/stripeService";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const pricingTiers = [
  {
    id: "FREE",
    name: "Free",
    icon: <Zap className="w-6 h-6 text-cyan-400" />,
    price: { monthly: 0, yearly: 0 },
    description: "Perfect for testing the waters",
    popular: false,
    features: [
      "3 video generations per month",
      "1,000 image tokens",
      "Basic video styles",
      "Standard processing speed",
      "Community support",
    ]
  },
  {
    id: "STARTER",
    name: "Revidify Starter",
    icon: <Star className="w-6 h-6 text-blue-400" />,
    price: { monthly: 24.95, yearly: 249 },
    description: "For creators just getting started",
    popular: true,
    features: [
      "15 video generations per month",
      "5,000 image tokens",
      "All video styles",
      "Priority processing",
      "Email support",
      "HD video exports",
    ]
  },
  {
    id: "CREATOR",
    name: "Revidify Creator",
    icon: <Sparkles className="w-6 h-6 text-purple-400" />,
    price: { monthly: 49.95, yearly: 485 },
    description: "For growing content creators",
    popular: false,
    features: [
      "30 video generations per month",
      "12,000 image tokens",
      "All video styles",
      "Fastest processing",
      "Priority email support",
      "4K video exports",
      "Custom watermark removal",
    ]
  },
  {
    id: "PRO",
    name: "Revidify Pro",
    icon: <Crown className="w-6 h-6 text-yellow-400" />,
    price: { monthly: 99.95, yearly: 959 },
    description: "For professional creators",
    popular: false,
    features: [
      "75 video generations per month",
      "30,000 image tokens",
      "All video styles + Early access",
      "Instant processing",
      "Priority support + Dedicated account manager",
      "4K video exports",
      "API access",
      "Team collaboration (up to 3)",
    ]
  },
  {
    id: "AGENCY",
    name: "Revidify Agency",
    icon: <Building className="w-6 h-6 text-pink-400" />,
    price: { monthly: 199.95, yearly: 1871 },
    description: "For agencies and large teams",
    popular: false,
    features: [
      "200 video generations per month",
      "100,000 image tokens",
      "All video styles + Beta features",
      "Instant processing",
      "24/7 Priority support + Dedicated success manager",
      "4K video exports",
      "Full API access",
      "Unlimited team members",
      "White-label options",
      "Custom integrations",
    ]
  }
];

export default function PricingPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");
  const [loading, setLoading] = useState<string | null>(null);

  const handleSelectPlan = async (tierId: string) => {
    if (tierId === "FREE") {
      router.push("/auth/signup");
      return;
    }

    setLoading(tierId);

    try {
      // Check if user is authenticated
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        toast({
          title: "Authentication Required",
          description: "Please sign in to purchase a subscription.",
          variant: "destructive",
        });
        router.push("/auth/signin");
        return;
      }

      // Create Stripe checkout session
      const { url } = await createSubscriptionCheckout(
        tierId,
        billingCycle,
        `${window.location.origin}/dashboard?success=true`,
        `${window.location.origin}/pricing?cancelled=true`
      );

      // Redirect to Stripe checkout
      window.location.href = url;
    } catch (error) {
      console.error("Error creating checkout:", error);
      toast({
        title: "Error",
        description: "Failed to start checkout. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(null);
    }
  };

  const handleBuyTokenPack = async (packId: string) => {
    setLoading(packId);

    try {
      // Check if user is authenticated
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        toast({
          title: "Authentication Required",
          description: "Please sign in to purchase token packs.",
          variant: "destructive",
        });
        router.push("/auth/signin");
        return;
      }

      // Create Stripe checkout session
      const { url } = await createTokenPackCheckout(
        packId,
        `${window.location.origin}/dashboard?token_success=true`,
        `${window.location.origin}/pricing?cancelled=true`
      );

      // Redirect to Stripe checkout
      window.location.href = url;
    } catch (error) {
      console.error("Error creating checkout:", error);
      toast({
        title: "Error",
        description: "Failed to start checkout. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(null);
    }
  };

  return (
    <>
      <Head>
        <title>Pricing Plans | Revidify</title>
        <meta
          name="description"
          content="Choose the perfect plan for your video creation needs. Start free, upgrade anytime."
        />
      </Head>

      <div className="landing-page">
        <div className="bg-gradient"></div>

        {/* Navigation */}
        <nav className="landing-nav">
          <Link href="/" className="logo" aria-label="Revidify home">
            <Image
              src="/revidifylogov2.png"
              alt="Revidify"
              width={140}
              height={32}
              priority
            />
          </Link>
          <LandingNavigation />
        </nav>

        <main className="container mx-auto px-4 pt-24 pb-12 max-w-7xl">
          {/* Header */}
          <div className="text-center mb-16">
            <h1 className="text-5xl font-bold text-white mb-4">
              Simple, Transparent Pricing
            </h1>
            <p className="text-xl text-gray-300 mb-8">
              Choose the plan that fits your content creation needs
            </p>

            {/* Billing Toggle */}
            <div className="inline-flex items-center gap-3 bg-white/5 backdrop-blur-sm border border-white/10 rounded-full p-1">
              <button
                onClick={() => setBillingCycle("monthly")}
                className={`px-6 py-2 rounded-full transition-all ${
                  billingCycle === "monthly"
                    ? "bg-cyan-500 text-white shadow-lg"
                    : "text-gray-300 hover:text-white"
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setBillingCycle("yearly")}
                className={`px-6 py-2 rounded-full transition-all ${
                  billingCycle === "yearly"
                    ? "bg-cyan-500 text-white shadow-lg"
                    : "text-gray-300 hover:text-white"
                }`}
              >
                Yearly
                <Badge className="ml-2 bg-green-500 text-white text-xs">
                  Save 17%
                </Badge>
              </button>
            </div>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 mb-16">
            {pricingTiers.map((tier) => (
              <div
                key={tier.id}
                className={`relative bg-white/5 backdrop-blur-sm border rounded-2xl p-6 transition-all hover:scale-105 ${
                  tier.popular
                    ? "border-cyan-500 shadow-2xl shadow-cyan-500/20"
                    : "border-white/10"
                }`}
              >
                {tier.popular && (
                  <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-cyan-500 text-white">
                    Most Popular
                  </Badge>
                )}

                <div className="flex items-center gap-3 mb-4">
                  <div className={`p-3 rounded-lg ${
                    tier.popular ? "bg-cyan-500/20" : "bg-white/10"
                  }`}>
                    {tier.icon}
                  </div>
                </div>

                <h3 className="text-xl font-bold text-white mb-2">{tier.name}</h3>
                <p className="text-gray-400 text-sm mb-4">{tier.description}</p>

                <div className="mb-6">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold text-white">
                      ${tier.price[billingCycle]}
                    </span>
                    {tier.price.monthly > 0 && (
                      <span className="text-gray-400 text-sm">
                        /{billingCycle === "monthly" ? "mo" : "yr"}
                      </span>
                    )}
                  </div>
                  {billingCycle === "yearly" && tier.price.yearly > 0 && (
                    <p className="text-sm text-gray-400 mt-1">
                      ${(tier.price.yearly / 12).toFixed(2)}/month billed annually
                    </p>
                  )}
                </div>

                <Button
                  onClick={() => handleSelectPlan(tier.id)}
                  disabled={loading === tier.id}
                  className={`w-full mb-6 ${
                    tier.popular
                      ? "bg-cyan-500 hover:bg-cyan-600 text-white"
                      : "bg-white/10 hover:bg-white/20 text-white border border-white/20"
                  }`}
                >
                  {loading === tier.id ? "Loading..." : tier.id === "FREE" ? "Get Started" : "Select Plan"}
                </Button>

                <div className="space-y-3">
                  {tier.features.map((feature, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <Check className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-300 text-sm">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Token Packs Section */}
          <div className="mb-16">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-white mb-2">
                One-Time Token Packs
              </h2>
              <p className="text-gray-300">
                Need extra tokens? Purchase additional video and image tokens anytime.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {TOKEN_PACKS.map((pack) => (
                <div
                  key={pack.id}
                  className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 hover:border-cyan-500/50 transition-all"
                >
                  <h3 className="text-lg font-bold text-white mb-2">{pack.name}</h3>
                  <div className="text-3xl font-bold text-cyan-400 mb-4">
                    ${pack.price}
                  </div>
                  <div className="space-y-2 mb-4 text-sm text-gray-300">
                    <div className="flex justify-between">
                      <span>Video Tokens:</span>
                      <span className="font-semibold">{pack.videoTokens}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Image Tokens:</span>
                      <span className="font-semibold">{pack.imageTokens.toLocaleString()}</span>
                    </div>
                  </div>
                  <Button
                    onClick={() => handleBuyTokenPack(pack.id)}
                    disabled={loading === pack.id}
                    className="w-full bg-cyan-500 hover:bg-cyan-600 text-white"
                  >
                    {loading === pack.id ? "Loading..." : "Buy Now"}
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* FAQ Section */}
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold text-white text-center mb-8">
              Frequently Asked Questions
            </h2>
            <div className="space-y-4">
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
                <h3 className="text-xl font-semibold text-white mb-2">
                  Can I change plans later?
                </h3>
                <p className="text-gray-300">
                  Yes! You can upgrade or downgrade your plan at any time. Changes take
                  effect immediately, and we'll prorate the difference.
                </p>
              </div>
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
                <h3 className="text-xl font-semibold text-white mb-2">
                  What happens to unused videos and tokens?
                </h3>
                <p className="text-gray-300">
                  Unused videos and tokens don't roll over to the next month. Each month
                  you get a fresh allocation based on your plan.
                </p>
              </div>
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
                <h3 className="text-xl font-semibold text-white mb-2">
                  Do you offer refunds?
                </h3>
                <p className="text-gray-300">
                  Yes! If you're not satisfied within the first 14 days, we offer a full
                  refund, no questions asked.
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}