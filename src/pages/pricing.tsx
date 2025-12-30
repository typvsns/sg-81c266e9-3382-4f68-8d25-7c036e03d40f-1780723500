import { useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import Image from "next/image";
import Link from "next/link";
import { Check, Zap, Star, Sparkles, Crown, Building, ChevronDown, Rocket, Coins, Gem, Diamond, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import LandingNavigation from "@/components/LandingNavigation";
import { createSubscriptionCheckout, createTokenPackCheckout, TOKEN_PACKS } from "@/services/stripeService";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { SUBSCRIPTION_PLANS, UserRole } from "@/types";

const TOKEN_PACK_ICONS: Record<string, JSX.Element> = {
  boost: <Rocket className="w-8 h-8 text-cyan-400" />,
  power: <Coins className="w-8 h-8 text-cyan-400" />,
  ultra: <Gem className="w-8 h-8 text-cyan-400" />,
  mega: <Diamond className="w-8 h-8 text-cyan-400" />,
  studio: <Trophy className="w-8 h-8 text-cyan-400" />
};

const pricingTiers = [
{
  id: "FREE",
  name: "Free",
  icon: <Zap className="w-6 h-6 text-cyan-400" />,
  price: { monthly: 0, yearly: 0 },
  description: "Perfect for testing the waters",
  popular: false,
  features: [
  "1 video",
  "60 tokens included",
  "12 art styles",
  "11 video types",
  "25 AI voices",
  "1080p HD export",
  "Community support"]

},
{
  id: "STARTER",
  name: "Starter",
  icon: <Star className="w-6 h-6 text-yellow-400" />,
  price: { monthly: 24.95, yearly: 249 },
  yearlyNote: "Save 17%",
  description: "For creators just getting started",
  popular: true,
  features: [
  "15 videos per month",
  "500 tokens included",
  "All 12 art styles",
  "All 11 video types",
  "25 AI voices",
  "Unused credits roll over",
  "1080p HD export",
  "Email support"]

},
{
  id: "CREATOR",
  name: "Creator",
  icon: <Sparkles className="w-6 h-6 text-purple-400" />,
  price: { monthly: 49.95, yearly: 485 },
  yearlyNote: "Save 19%",
  description: "For growing content creators",
  popular: false,
  features: [
  "40 videos per month",
  "1,500 tokens included",
  "All 12 art styles",
  "All 11 video types",
  "25 AI voices",
  "Unused credits roll over",
  "Priority processing",
  "1080p HD export",
  "Priority email support"]

},
{
  id: "PRO",
  name: "Pro",
  icon: <Crown className="w-6 h-6 text-yellow-400" />,
  price: { monthly: 99.95, yearly: 959 },
  yearlyNote: "Save 20%",
  description: "For professional creators",
  popular: false,
  features: [
  "100 videos per month",
  "5,000 tokens included",
  "All 12 art styles + Early access to new styles",
  "All 11 video types",
  "25 AI voices",
  "Unused credits roll over",
  "Fastest processing",
  "1080p HD export",
  "Priority support"]

},
{
  id: "AGENCY",
  name: "Agency",
  icon: <Building className="w-6 h-6 text-pink-400" />,
  price: { monthly: 199.95, yearly: 1871 },
  yearlyNote: "Save 22%",
  description: "For agencies and teams",
  popular: false,
  features: [
  "300 videos per month",
  "20,000 tokens included",
  "All 12 art styles + Beta features",
  "All 11 video types",
  "25 AI voices",
  "Unused credits roll over",
  "Fastest processing",
  "1080p HD export",
  "Dedicated account manager"]

}];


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
          variant: "destructive"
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
        variant: "destructive"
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
          variant: "destructive"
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
        variant: "destructive"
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
          content="Choose the perfect plan for your video creation needs. Start free, upgrade anytime." />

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
              priority />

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
                billingCycle === "monthly" ?
                "bg-cyan-500 text-white shadow-lg" :
                "text-gray-300 hover:text-white"}`
                }>

                Monthly
              </button>
              <button
                onClick={() => setBillingCycle("yearly")}
                className={`px-6 py-2 rounded-full transition-all ${
                billingCycle === "yearly" ?
                "bg-cyan-500 text-white shadow-lg" :
                "text-gray-300 hover:text-white"}`
                }>

                Yearly
                <Badge className="ml-2 bg-green-500 text-white text-xs">
                  Save up to 22%
                </Badge>
              </button>
            </div>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 mb-16">
            {pricingTiers.map((tier) =>
            <div
              key={tier.id}
              className={`relative bg-white/5 backdrop-blur-sm border rounded-2xl p-6 transition-all hover:scale-105 ${
              tier.popular ?
              "border-cyan-500 shadow-2xl shadow-cyan-500/20" :
              "border-white/10"}`
              }>

                {tier.popular &&
              <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-cyan-500 text-white">
                    Most Popular
                  </Badge>
              }

                <div className="flex items-center gap-3 mb-4">
                  <div className={`p-3 rounded-lg ${
                tier.popular ? "bg-cyan-500/20" : "bg-white/10"}`
                }>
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
                    {tier.price.monthly > 0 &&
                  <span className="text-gray-400 text-sm">
                        /{billingCycle === "monthly" ? "mo" : "yr"}
                      </span>
                  }
                  </div>
                  {billingCycle === "yearly" && tier.price.yearly > 0 && tier.yearlyNote &&
                <p className="text-sm text-green-400 mt-1 font-medium">
                      {tier.yearlyNote}
                    </p>
                }
                </div>

                <Button
                onClick={() => handleSelectPlan(tier.id)}
                disabled={loading === tier.id}
                className={`w-full mb-6 ${
                tier.popular ?
                "bg-cyan-500 hover:bg-cyan-600 text-white" :
                tier.id === "FREE" ?
                "bg-white/10 hover:bg-white/20 text-white border border-white/20" :
                "bg-white/10 hover:bg-white/20 text-white border border-white/20"}`
                }>

                  {loading === tier.id ? "Loading..." : tier.id === "FREE" ? "Get Started" : "Select Plan"}
                </Button>

                <div className="space-y-4">
                  {tier.features.map((feature, i) =>
                <div key={i} className="flex items-start gap-2">
                      <Check className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-300" style={{ fontSize: "16px" }}>15 videos per month</span>
                    </div>
                )}
                  
                  {/* Video Estimate */}
                  {tier.id !== "FREE" &&
                <div className="mt-6 pt-4 border-t border-white/10">
                      


                      <div className="text-xs text-gray-500 mt-1">
                        (Based on avg. token usage)
                      </div>
                    </div>
                }
                </div>
              </div>
            )}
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
              {TOKEN_PACKS.map((pack) =>
              <div
                key={pack.id}
                className={`relative bg-white/5 backdrop-blur-sm border rounded-2xl p-6 hover:scale-105 transition-all ${
                pack.id === "MEGA" ?
                "border-cyan-500 shadow-lg shadow-cyan-500/20" :
                "border-white/10"}`
                }>

                  {/* Badge */}
                  {pack.badge &&
                <div
                  className={`absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-xs font-semibold ${
                  pack.id === "MEGA" ?
                  "bg-cyan-500 text-white" :
                  "bg-purple-500/20 text-purple-300 border border-purple-500/30"}`
                  }>

                      {pack.badge}
                    </div>
                }

                  <div className="text-center space-y-4">
                    <div className="flex justify-center">{TOKEN_PACK_ICONS[pack.id]}</div>
                    <h3 className="text-xl font-semibold">{pack.name}</h3>
                    <div className="text-3xl font-bold text-cyan-400">${pack.price}</div>
                    
                    <div className="py-4 border-t border-b border-white/10 space-y-2">
                      <div className="text-2xl font-bold">{pack.tokens.toLocaleString()} tokens</div>
                      <div className="text-sm text-gray-400">{pack.equivalents}</div>
                    </div>

                    <Button
                    onClick={() => handleBuyTokenPack(pack.id)}
                    disabled={loading === pack.id}
                    className={`w-full ${
                    pack.id === "MEGA" ?
                    "bg-cyan-500 hover:bg-cyan-600 text-white" :
                    "bg-white/10 hover:bg-white/20 text-white border border-white/20"}`
                    }>

                      {loading === pack.id ? "Loading..." : "Buy Now"}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* FAQ Section */}
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold text-white text-center mb-8">
              Frequently Asked Questions
            </h2>
            <div className="space-y-4">
              <details className="group">
                <summary className="flex items-center justify-between cursor-pointer p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
                  <span className="font-semibold">What payment methods do you accept?</span>
                  <ChevronDown className="w-5 h-5 group-open:rotate-180 transition-transform" />
                </summary>
                <div className="p-4 text-gray-400">
                  We accept all major credit cards, debit cards, and various payment methods through Stripe.
                </div>
              </details>

              <details className="group">
                <summary className="flex items-center justify-between cursor-pointer p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
                  <span className="font-semibold">Do unused tokens roll over?</span>
                  <ChevronDown className="w-5 h-5 group-open:rotate-180 transition-transform" />
                </summary>
                <div className="p-4 text-gray-400">
                  Unused tokens roll over to the next month for paid plans. Each month you get a fresh allocation that adds to your existing balance.
                </div>
              </details>

              <details className="group">
                <summary className="flex items-center justify-between cursor-pointer p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
                  <span className="font-semibold">What is your refund policy?</span>
                  <ChevronDown className="w-5 h-5 group-open:rotate-180 transition-transform" />
                </summary>
                <div className="p-4 text-gray-400">
                  We offer a 7-day money-back guarantee for subscription plans. Token packs are non-refundable once purchased.
                </div>
              </details>

              <details className="group">
                <summary className="flex items-center justify-between cursor-pointer p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
                  <span className="font-semibold">Can I change my plan at any time?</span>
                  <ChevronDown className="w-5 h-5 group-open:rotate-180 transition-transform" />
                </summary>
                <div className="p-4 text-gray-400">
                  Yes! You can upgrade or downgrade your plan at any time. Changes take effect immediately, and we&apos;ll prorate the difference.
                </div>
              </details>

              <details className="group">
                <summary className="flex items-center justify-between cursor-pointer p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
                  <span className="font-semibold">What happens if I run out of tokens?</span>
                  <ChevronDown className="w-5 h-5 group-open:rotate-180 transition-transform" />
                </summary>
                <div className="p-4 text-gray-400">
                  You can purchase additional token packs at any time. Token packs never expire and can be used alongside your subscription tokens.
                </div>
              </details>
            </div>
          </div>
        </main>
      </div>
    </>);

}