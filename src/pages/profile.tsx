import { useState, useEffect } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import Link from "next/link";
import Image from "next/image";
import LandingNavigation from "@/components/LandingNavigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Upload, Crown, Zap, CreditCard, History, Settings } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { updateProfile, uploadAvatar, getProfileData } from "@/services/profileService";
import { getTokenTransactions, getUserTier, getUserBalance } from "@/services/tokenService";
import { createSubscriptionCheckout } from "@/services/stripeService";
import { TokenBalanceDisplay } from "@/components/TokenBalanceDisplay";
import { TierBadge } from "@/components/TierBadge";
import { useToast } from "@/hooks/use-toast";
import type { UserRole } from "@/types";
import { SUBSCRIPTION_PLANS } from "@/types";

export default function ProfilePage() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState({
    email: "",
    full_name: "",
    bio: "",
    avatar_url: "",
  });
  const [userTier, setUserTier] = useState<UserRole>("FREE");
  const [balance, setBalance] = useState({ videos: 0, tokens: 0, videosRollover: 0, tokensRollover: 0 });
  const [transactions, setTransactions] = useState<any[]>([]);

  useEffect(() => {
    checkUser();
  }, []);

  async function checkUser() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        router.push("/auth/signin");
        return;
      }

      setUser(user);

      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (profileData) {
        setProfile({
          email: profileData.email || "",
          full_name: profileData.full_name || "",
          bio: profileData.bio || "",
          avatar_url: profileData.avatar_url || "",
        });
      }

      const tier = await getUserTier();
      setUserTier(tier.role);

      const bal = await getUserBalance();
      setBalance(bal);

      const txns = await getTokenTransactions(20);
      setTransactions(txns);
    } catch (error) {
      console.error("Error loading profile:", error);
      toast({
        title: "Error",
        description: "Failed to load profile data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdateProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;

    setUpdating(true);
    try {
      await updateProfile({
        full_name: profile.full_name,
        bio: profile.bio,
      });

      toast({
        title: "Success",
        description: "Profile updated successfully",
      });
    } catch (error) {
      console.error("Error updating profile:", error);
      toast({
        title: "Error",
        description: "Failed to update profile",
        variant: "destructive",
      });
    } finally {
      setUpdating(false);
    }
  }

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      if (!event.target.files || event.target.files.length === 0 || !user) {
        return;
      }
      
      const file = event.target.files[0];
      setLoading(true);

      const { url, error } = await uploadAvatar(user.id, file);

      if (error) {
        throw error;
      }

      if (url) {
        await updateProfile({
          avatar_url: url,
        });
        
        toast({
          title: "Success",
          description: "Avatar updated successfully",
        });
        
        // Refresh profile data
        const { profile } = await getProfileData();
        setProfile(profile);
      }
    } catch (error) {
      console.error("Error uploading avatar:", error);
      toast({
        title: "Error",
        description: "Failed to upload avatar",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  async function handleUpgrade(targetRole: UserRole) {
    try {
      // Default to monthly billing for now
      const session = await createSubscriptionCheckout(
        targetRole, 
        "monthly", 
        window.location.href, // Success URL (return to profile)
        window.location.href  // Cancel URL (return to profile)
      );
      if (session.url) {
        window.location.href = session.url;
      }
    } catch (error) {
      console.error("Error creating checkout session:", error);
      toast({
        title: "Error",
        description: "Failed to start checkout process",
        variant: "destructive",
      });
    }
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/");
  }

  if (loading) {
    return (
      <div className="landing-page">
        <div className="bg-gradient"></div>
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-white animate-spin" />
        </div>
      </div>
    );
  }

  const currentPlan = SUBSCRIPTION_PLANS[userTier];
  const isUnlimited = userTier === "ADMIN";

  return (
    <>
      <Head>
        <title>Profile - Revidify</title>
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

        <main className="container mx-auto px-4 pt-24 pb-12 max-w-6xl">
          {/* Token Balance */}
          <div className="mb-8">
            <TokenBalanceDisplay />
          </div>

          <Tabs defaultValue="profile" className="space-y-6">
            <TabsList className="bg-white/10 border border-white/20">
              <TabsTrigger value="profile" className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-white">
                <Settings className="w-4 h-4 mr-2" />
                Profile
              </TabsTrigger>
              <TabsTrigger value="subscription" className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-white">
                <Crown className="w-4 h-4 mr-2" />
                Subscription
              </TabsTrigger>
              <TabsTrigger value="history" className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-white">
                <History className="w-4 h-4 mr-2" />
                Usage History
              </TabsTrigger>
            </TabsList>

            {/* Profile Tab */}
            <TabsContent value="profile">
              <Card className="bg-white/10 border-white/20">
                <CardHeader>
                  <CardTitle className="text-white">Profile Information</CardTitle>
                  <CardDescription className="text-cyan-200">
                    Update your account details and profile picture
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleUpdateProfile} className="space-y-6">
                    {/* Avatar Upload */}
                    <div className="flex items-center gap-6">
                      <Avatar className="w-24 h-24">
                        <AvatarImage src={profile.avatar_url} />
                        <AvatarFallback className="bg-cyan-500 text-white text-2xl">
                          {profile.full_name?.[0]?.toUpperCase() || profile.email?.[0]?.toUpperCase() || "U"}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <Label htmlFor="avatar" className="cursor-pointer">
                          <div className="flex items-center gap-2 px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg transition-colors">
                            {uploadingAvatar ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Upload className="w-4 h-4" />
                            )}
                            Upload Avatar
                          </div>
                        </Label>
                        <Input
                          id="avatar"
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleAvatarUpload}
                          disabled={uploadingAvatar}
                        />
                        <p className="text-sm text-white/60 mt-2">
                          JPG, PNG or GIF. Max 2MB.
                        </p>
                      </div>
                    </div>

                    {/* Email (Read-only) */}
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-white">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={profile.email}
                        disabled
                        className="bg-white/5 border-white/20 text-white/60"
                      />
                    </div>

                    {/* Full Name */}
                    <div className="space-y-2">
                      <Label htmlFor="full_name" className="text-white">Full Name</Label>
                      <Input
                        id="full_name"
                        type="text"
                        value={profile.full_name}
                        onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                        className="bg-white/10 border-white/20 text-white min-h-[100px]"
                        placeholder="Tell us about yourself..."
                      />
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-4">
                      <Button
                        type="submit"
                        disabled={updating}
                        className="bg-cyan-500 hover:bg-cyan-600 text-white"
                      >
                        {updating ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Updating...
                          </>
                        ) : (
                          "Save Changes"
                        )}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleSignOut}
                        className="border-white/20 text-white hover:bg-white/10"
                      >
                        Sign Out
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Subscription Tab */}
            <TabsContent value="subscription">
              <div className="space-y-6">
                {/* Current Plan */}
                <Card className="bg-white/10 border-white/20">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-white flex items-center gap-2">
                          Current Plan
                          <TierBadge tier={userTier} />
                        </CardTitle>
                        <CardDescription className="text-cyan-200">
                          {currentPlan.name} Plan
                        </CardDescription>
                      </div>
                      {!isUnlimited && (
                        <Button
                          onClick={() => router.push("/pricing")}
                          className="bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white"
                        >
                          <Zap className="w-4 h-4 mr-2" />
                          Upgrade Plan
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-6">
                      <div className="p-4 bg-white/5 rounded-lg border border-white/10">
                        <div className="text-white/60 text-sm mb-1">Monthly Videos</div>
                        <div className="text-3xl font-bold text-white">
                          {isUnlimited ? "∞" : balance.videos === -1 ? "∞" : balance.videos}
                          {!isUnlimited && balance.videos !== -1 && (
                            <span className="text-lg text-white/60"> / {currentPlan.monthlyVideos}</span>
                          )}
                        </div>
                      </div>
                      <div className="p-4 bg-white/5 rounded-lg border border-white/10">
                        <div className="text-white/60 text-sm mb-1">Monthly Tokens</div>
                        <div className="text-3xl font-bold text-white">
                          {isUnlimited ? "∞" : balance.tokens === -1 ? "∞" : balance.tokens.toLocaleString()}
                          {!isUnlimited && balance.tokens !== -1 && (
                            <span className="text-lg text-white/60"> / {currentPlan.monthlyTokens.toLocaleString()}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {!isUnlimited && (
                      <div className="mt-6">
                        <Alert className="bg-cyan-500/10 border-cyan-500/20">
                          <CreditCard className="h-4 w-4 text-cyan-400" />
                          <AlertDescription className="text-cyan-200">
                            Your plan resets on the 1st of each month. Upgrade anytime to get more videos and tokens!
                          </AlertDescription>
                        </Alert>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Upgrade Options */}
                {!isUnlimited && (
                  <Card className="bg-white/10 border-white/20">
                    <CardHeader>
                      <CardTitle className="text-white">Upgrade Options</CardTitle>
                      <CardDescription className="text-cyan-200">
                        Choose a plan that fits your needs
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid md:grid-cols-3 gap-4">
                        {(Object.keys(SUBSCRIPTION_PLANS) as UserRole[])
                          .filter(role => role !== "FREE" && role !== "ADMIN" && role !== userTier)
                          .map((role) => {
                            const plan = SUBSCRIPTION_PLANS[role];
                            return (
                              <div
                                key={role}
                                className="p-6 bg-white/5 rounded-lg border border-white/20 hover:border-cyan-400/50 transition-colors"
                              >
                                <div className="mb-4">
                                  <h3 className="text-xl font-bold text-white mb-1">{plan.name}</h3>
                                  <div className="text-3xl font-bold text-cyan-400 mb-2">
                                    ${plan.monthlyPrice}
                                    <span className="text-sm text-white/60">/month</span>
                                  </div>
                                </div>
                                <ul className="space-y-2 mb-6">
                                  <li className="text-white/80 flex items-start gap-2">
                                    <span className="text-cyan-400">✓</span>
                                    {plan.monthlyVideos} videos/month
                                  </li>
                                  <li className="text-white/80 flex items-start gap-2">
                                    <span className="text-cyan-400">✓</span>
                                    {plan.monthlyTokens.toLocaleString()} tokens/month
                                  </li>
                                </ul>
                                <Button
                                  onClick={() => handleUpgrade(role)}
                                  className="w-full bg-cyan-500 hover:bg-cyan-600 text-white"
                                >
                                  Upgrade to {plan.name}
                                </Button>
                              </div>
                            );
                          })}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>

            {/* Usage History Tab */}
            <TabsContent value="history">
              <Card className="bg-white/10 border-white/20">
                <CardHeader>
                  <CardTitle className="text-white">Usage History</CardTitle>
                  <CardDescription className="text-cyan-200">
                    Your recent token usage and video generations
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {transactions.length === 0 ? (
                    <div className="text-center py-12">
                      <p className="text-white/60">No usage history yet</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {transactions.map((tx) => (
                        <div
                          key={tx.id}
                          className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10"
                        >
                          <div>
                            <div className="text-white font-medium">{tx.action}</div>
                            <div className="text-sm text-white/60">
                              {new Date(tx.createdAt).toLocaleDateString()} at{" "}
                              {new Date(tx.createdAt).toLocaleTimeString()}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-white font-semibold">
                              -{tx.cost} {tx.type === "video" ? "video" : "tokens"}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </>
  );
}