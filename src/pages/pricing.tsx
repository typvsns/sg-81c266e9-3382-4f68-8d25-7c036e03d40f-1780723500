import { useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import Image from "next/image";
import Link from "next/link";
import { Check, Zap, Star, Sparkles, Crown, Building, ChevronDown } from "lucide-react";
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
    badge: null,
    features: [
      "1 video",
      "60 tokens included",
      "12 art styles",
      "11 video types",
      "25 AI voices",
      "1080p HD export",
      "Community support",
    ]
  },
  {
    id: "STARTER",
    name: "Starter",
    icon: <Star className="w-6 h-6 text-yellow-400" />,
    price: { monthly: 24.95, yearly: 249 },
    yearlyNote: "Save 17%",
    description: "For creators just getting started",
    popular: true,
    badge: "Most Popular",
    features: [
      "15 videos per month",
      "500 tokens included",
      "All 12 art styles",
      "All 11 video types",
      "25 AI voices",
      "Unused credits roll over",
      "1080p HD export",
      "Email support",
    ]
  },
  {
    id: "CREATOR",
    name: "Creator",
    icon: <Sparkles className="w-6 h-6 text-purple-400" />,
    price: { monthly: 49.95, yearly: 485 },
    yearlyNote: "Save 19%",
    description: "For growing content creators",
    popular: false,
    badge: null,
    features: [
      "40 videos per month",
      "1,500 tokens included",
      "All 12 art styles",
      "All 11 video types",
      "25 AI voices",
      "Unused credits roll over",
      "Priority processing",
      "1080p HD export",
      "Priority email support",
    ]
  },
  {
    id: "PRO",
    name: "Pro",
    icon: <Crown className="w-6 h-6 text-yellow-400" />,
    price: { monthly: 99.95, yearly: 959 },
    yearlyNote: "Save 20%",
    description: "For professional creators",
    popular: false,
    badge: null,
    features: [
      "100 videos per month",
      "5,000 tokens included",
      "All 12 art styles + Early access to new styles",
      "All 11 video types",
      "25 AI voices",
      "Unused credits roll over",
      "Fastest processing",
      "1080p HD export",
      "Priority support",
    ]
  },
  {
    id: "AGENCY",
    name: "Agency",
    icon: <Building className="w-6 h-6 text-pink-400" />,
    price: { monthly: 199.95, yearly: 1871 },
    yearlyNote: "Save 22%",
    description: "For agencies and teams",
    popular: false,
    badge: null,
    features: [
      "300 videos per month",
      "20,000 tokens included",
      "All 12 art styles + Beta features",
      "All 11 video types",
      "25 AI voices",
      "Unused credits roll over",
      "Fastest processing",
      "1080p HD export",
      "Dedicated account manager",
    ]
  }
];

export default function PricingPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");
  const [loading, setLoading] = useState<string | null>(null);
  
  // TODO: Fetch current tier from subscription context or API
  const currentTier = null; 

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

      if (url) {
        window.location.href = url;
      }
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

      if (url) {
        window.location.href = url;
      }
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
                  Save up to 22%
                </Badge>
              </button>
            </div>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 mb-16">
            {pricingTiers.map((tier) => (
              <div
                key={tier.id}
                className="relative bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-2xl p-8 hover:border-cyan-500/50 transition-all duration-300 flex flex-col"
              >
                {tier.badge && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
                    <span className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white px-4 py-2 rounded-full text-sm font-semibold shadow-lg text-center whitespace-nowrap">
                      {tier.badge}
                    </span>
                  </div>
                )}

                <div className="text-center mb-6">
                  {/* Tier Icon */}
                  <div className="flex justify-center text-6xl mb-4">{tier.icon}</div>
                  <h3 className="text-2xl font-bold text-white mb-2">{tier.name}</h3>
                  <p className="text-gray-400 text-sm mb-4">{tier.description}</p>
                  {/* Price */}
                  <div className="mb-6 text-center">
                    <div className="text-4xl font-bold text-white mb-1">
                      {tier.id === "FREE" ? "Free" : `$${tier.price[billingCycle]}`}
                    </div>
                    {tier.id !== "FREE" && (
                      <div className="text-lg text-gray-400">
                        /{billingCycle === "monthly" ? "month" : "year"}
                      </div>
                    )}
                    {billingCycle === "yearly" && tier.yearlyNote && (
                      <div className="text-sm text-green-400 mt-1 font-medium">
                        {tier.yearlyNote}
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4 flex-grow">
                  {tier.features.map((feature, index) => (
                    <div key={index}>
                      <div className="flex items-start gap-3">
                        <Check className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-300">{feature}</span>
                      </div>

                      {/* Show subtext only after first feature for paid tiers */}
                      {index === 0 && tier.id !== "FREE" && (
                        <div className="pl-8 mt-3 text-xs text-gray-500 italic">
                          (Based on avg. token usage)
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <Button
                  onClick={() => handleSelectPlan(tier.id)}
                  disabled={tier.id === currentTier}
                  className="w-full mt-8 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {tier.id === "FREE"
                    ? "Current Plan"
                    : tier.id === currentTier
                    ? "Current Plan"
                    : "Select Plan"}
                </Button>
              </div>
            ))}
          </div>

          {/* Token Packs Section */}
          <div className="mb-16">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-white mb-2">
                One-Time Token Packs
              </h2>
              <p className="text-gray-300 mb-3">
                Need extra tokens? Purchase additional tokens anytime. Never expire.
              </p>
              <p className="text-sm text-gray-400">
                Token costs: <span className="text-cyan-400">Image regen = 5 tokens</span> | <span className="text-cyan-400">5-sec animation = 30 tokens</span> | <span className="text-cyan-400">10-sec animation = 60 tokens</span>
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {TOKEN_PACKS.map((pack) => (
                <div
                  key={pack.id}
                  className="relative bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-2xl p-8 hover:border-cyan-500/50 transition-all duration-300 flex flex-col"
                >
                  {pack.badge && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-xs font-bold px-4 py-1 rounded-full">
                      {pack.badge}
                    </div>
                  )}

                  <div className="text-center space-y-4 flex-grow">
                    <h4 className="text-xl font-semibold text-white">{pack.name}</h4>
                    <div className="text-3xl font-bold text-cyan-400">${pack.price}</div>

                    <div className="space-y-2 py-4">
                      <p className="text-2xl font-semibold text-white">
                        {pack.tokens.toLocaleString()} tokens
                      </p>
                      <p className="text-gray-400 text-sm">
                        = {pack.tokens / 5} image regens or {Math.floor(pack.tokens / 30)} animations
                      </p>
                    </div>
                  </div>

                  <Button
                    onClick={() => handleBuyTokenPack(pack.id)}
                    className="w-full mt-8 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600"
                  >
                    Buy Now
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
              <details className="group">
                <summary className="flex items-center justify-between cursor-pointer p-4 bg-white/5 rounded-lg border border-white/10 hover:border-cyan-400/30 transition-all">
                  <span className="text-lg font-semibold">What payment methods do you accept?</span>
                  <ChevronDown className="w-5 h-5 text-cyan-400 group-open:rotate-180 transition-transform" />
                </summary>
                <div className="p-4 text-gray-400 border-x border-b border-white/10 rounded-b-lg">
                  We accept all major credit cards, debit cards, and various payment methods through Stripe.
                </div>
              </details>

              <details className="group">
                <summary className="flex items-center justify-between cursor-pointer p-4 bg-white/5 rounded-lg border border-white/10 hover:border-cyan-400/30 transition-all">
                  <span className="text-lg font-semibold">Do unused tokens roll over?</span>
                  <ChevronDown className="w-5 h-5 text-cyan-400 group-open:rotate-180 transition-transform" />
                </summary>
                <div className="p-4 text-gray-400 border-x border-b border-white/10 rounded-b-lg">
                  Unused tokens roll over to the next month for paid plans. Each month you get a fresh allocation that adds to your existing balance.
                </div>
              </details>

              <details className="group">
                <summary className="flex items-center justify-between cursor-pointer p-4 bg-white/5 rounded-lg border border-white/10 hover:border-cyan-400/30 transition-all">
                  <span className="text-lg font-semibold">What is your refund policy?</span>
                  <ChevronDown className="w-5 h-5 text-cyan-400 group-open:rotate-180 transition-transform" />
                </summary>
                <div className="p-4 text-gray-400 border-x border-b border-white/10 rounded-b-lg">
                  We offer a 7-day money-back guarantee for subscription plans. Token packs are non-refundable once purchased.
                </div>
              </details>

              <details className="group">
                <summary className="flex items-center justify-between cursor-pointer p-4 bg-white/5 rounded-lg border border-white/10 hover:border-cyan-400/30 transition-all">
                  <span className="text-lg font-semibold">Can I change my plan at any time?</span>
                  <ChevronDown className="w-5 h-5 text-cyan-400 group-open:rotate-180 transition-transform" />
                </summary>
                <div className="p-4 text-gray-400 border-x border-b border-white/10 rounded-b-lg">
                  Yes! You can upgrade or downgrade your plan at any time. Changes take effect immediately, and we'll prorate the difference.
                </div>
              </details>

              <details className="group">
                <summary className="flex items-center justify-between cursor-pointer p-4 bg-white/5 rounded-lg border border-white/10 hover:border-cyan-400/30 transition-all">
                  <span className="text-lg font-semibold">What happens if I run out of tokens?</span>
                  <ChevronDown className="w-5 h-5 text-cyan-400 group-open:rotate-180 transition-transform" />
                </summary>
                <div className="p-4 text-gray-400 border-x border-b border-white/10 rounded-b-lg">
                  You can purchase additional token packs at any time. Token packs never expire and can be used alongside your subscription tokens.
                </div>
              </details>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}