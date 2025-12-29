import { useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import Link from "next/link";
import Image from "next/image";
import { Check, Sparkles, Crown, Zap, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { UserRole } from "@/types";

interface PricingTier {
  role: UserRole;
  name: string;
  price: {
    monthly: number;
    yearly: number;
  };
  description: string;
  features: string[];
  videoLimit: number;
  tokenLimit: number;
  popular?: boolean;
  icon: React.ReactNode;
}

const pricingTiers: PricingTier[] = [
  {
    role: "FREE",
    name: "Free",
    price: { monthly: 0, yearly: 0 },
    description: "Perfect for trying out Revidify",
    features: [
      "3 videos per month",
      "1,000 tokens per month",
      "Basic video styles",
      "Standard quality exports",
      "Community support",
    ],
    videoLimit: 3,
    tokenLimit: 1000,
    icon: <Sparkles className="w-6 h-6" />,
  },
  {
    role: "STARTER",
    name: "Starter",
    price: { monthly: 29, yearly: 290 },
    description: "For content creators getting started",
    features: [
      "15 videos per month",
      "5,000 tokens per month",
      "All video styles",
      "HD quality exports",
      "Priority email support",
      "Custom branding",
    ],
    videoLimit: 15,
    tokenLimit: 5000,
    icon: <Zap className="w-6 h-6" />,
  },
  {
    role: "PRO",
    name: "Pro",
    price: { monthly: 79, yearly: 790 },
    description: "For professional creators and agencies",
    features: [
      "50 videos per month",
      "20,000 tokens per month",
      "All premium styles",
      "4K quality exports",
      "Priority support",
      "Advanced customization",
      "Team collaboration",
      "API access",
    ],
    videoLimit: 50,
    tokenLimit: 20000,
    popular: true,
    icon: <TrendingUp className="w-6 h-6" />,
  },
  {
    role: "ENTERPRISE",
    name: "Enterprise",
    price: { monthly: 299, yearly: 2990 },
    description: "For large teams and enterprises",
    features: [
      "200 videos per month",
      "100,000 tokens per month",
      "Unlimited styles",
      "8K quality exports",
      "24/7 priority support",
      "White-label solution",
      "Dedicated account manager",
      "Custom integrations",
      "SLA guarantee",
    ],
    videoLimit: 200,
    tokenLimit: 100000,
    icon: <Crown className="w-6 h-6" />,
  },
];

export default function PricingPage() {
  const router = useRouter();
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");

  const handleSelectPlan = async (role: UserRole) => {
    if (role === "FREE") {
      router.push("/auth/signup");
      return;
    }

    router.push(`/checkout?plan=${role.toLowerCase()}&billing=${billingCycle}`);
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

      <div className="min-h-screen py-16 px-4">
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
          <div className="nav-links">
            <Link href="/how-it-works">How It Works</Link>
            <Link href="/features">Features</Link>
            <Link href="/pricing">Pricing</Link>
            <Link href="/auth/signup" className="btn btn-primary">
              Try Free
            </Link>
          </div>
          <button className="mobile-menu-btn" aria-label="Menu">
            <span></span>
            <span></span>
            <span></span>
          </button>
        </nav>

        <div className="max-w-7xl mx-auto">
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {pricingTiers.map((tier) => (
              <div
                key={tier.role}
                className={`relative bg-white/5 backdrop-blur-sm border rounded-2xl p-8 transition-all hover:scale-105 ${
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
                  <div>
                    <h3 className="text-2xl font-bold text-white">{tier.name}</h3>
                  </div>
                </div>

                <p className="text-gray-400 mb-6">{tier.description}</p>

                <div className="mb-6">
                  <div className="flex items-baseline gap-1">
                    <span className="text-5xl font-bold text-white">
                      ${tier.price[billingCycle]}
                    </span>
                    {tier.price.monthly > 0 && (
                      <span className="text-gray-400">
                        /{billingCycle === "monthly" ? "mo" : "yr"}
                      </span>
                    )}
                  </div>
                  {billingCycle === "yearly" && tier.price.yearly > 0 && (
                    <p className="text-sm text-gray-400 mt-1">
                      ${(tier.price.yearly / 12).toFixed(0)}/month billed annually
                    </p>
                  )}
                </div>

                <Button
                  onClick={() => handleSelectPlan(tier.role)}
                  className={`w-full mb-6 ${
                    tier.popular
                      ? "bg-cyan-500 hover:bg-cyan-600 text-white"
                      : "bg-white/10 hover:bg-white/20 text-white border border-white/20"
                  }`}
                >
                  {tier.role === "FREE" ? "Get Started" : "Select Plan"}
                </Button>

                <div className="space-y-3">
                  {tier.features.map((feature, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-300 text-sm">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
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
        </div>
      </div>
    </>
  );
}