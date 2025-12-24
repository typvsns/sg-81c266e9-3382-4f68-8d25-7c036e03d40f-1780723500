import { useState, useEffect, useCallback } from "react";
import Head from "next/head";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ArrowLeft, 
  User, 
  Settings, 
  Bell, 
  AlertCircle, 
  Edit2, 
  Save, 
  LogOut,
  CreditCard,
  Coins,
  Video,
  Image as ImageIcon,
  Calendar,
  Mail,
  Lock,
  Shield,
  Upload,
  Crown,
  TrendingUp
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useRouter } from "next/router";
import { signOut } from "@/services/authService";
import type { Database } from "@/integrations/supabase/types";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];
type Subscription = Database["public"]["Tables"]["subscriptions"]["Row"];
type TokenUsage = Database["public"]["Tables"]["token_usage"]["Row"];

interface UserTokens {
  video_tokens: number;
  image_tokens: number;
  total_videos_generated: number;
  total_images_generated: number;
}

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [tokens, setTokens] = useState<UserTokens | null>(null);
  const [recentUsage, setRecentUsage] = useState<TokenUsage[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");
  
  // Edit form state
  const [fullName, setFullName] = useState("");
  const [bio, setBio] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string>("");

  // Password change state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  const loadUserData = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        router.push("/auth/signin");
        return;
      }

      // Load profile
      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (profileData) {
        setProfile(profileData);
        setFullName(profileData.full_name || "");
        setBio(profileData.bio || "");
        setAvatarPreview(profileData.avatar_url || "");
      }

      // Load subscription
      const { data: subData } = await supabase
        .from("subscriptions")
        .select("*")
        .eq("user_id", user.id)
        .eq("status", "active")
        .single();

      setSubscription(subData);

      // Load token balance
      const { data: tokenData } = await supabase
        .from("user_tokens")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (tokenData) {
        setTokens({
          video_tokens: tokenData.video_tokens,
          image_tokens: tokenData.image_tokens,
          total_videos_generated: tokenData.total_videos_generated,
          total_images_generated: tokenData.total_images_generated,
        });
      }

      // Load recent token usage
      const { data: usageData } = await supabase
        .from("token_usage")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(10);

      setRecentUsage(usageData || []);

    } catch (error) {
      console.error("Error loading user data:", error);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadUserData();
  }, [loadUserData]);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      let avatarUrl = profile?.avatar_url;

      // Upload avatar if file selected
      if (avatarFile) {
        const fileExt = avatarFile.name.split(".").pop();
        const fileName = `${user.id}-${Date.now()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from("avatars")
          .upload(fileName, avatarFile, { upsert: true });

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from("avatars")
          .getPublicUrl(fileName);

        avatarUrl = publicUrl;
      }

      // Update profile
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: fullName,
          bio: bio,
          avatar_url: avatarUrl,
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id);

      if (error) throw error;

      setProfile((prev) => prev ? { ...prev, full_name: fullName, bio, avatar_url: avatarUrl } : null);
      setAvatarPreview(avatarUrl || "");
      setIsEditing(false);
      setAvatarFile(null);
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("Failed to update profile");
    } finally {
      setSaving(false);
    }
  }

  async function handlePasswordChange(e: React.FormEvent) {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    if (newPassword.length < 8) {
      alert("Password must be at least 8 characters");
      return;
    }

    setChangingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) throw error;

      alert("Password updated successfully");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      console.error("Error updating password:", error);
      alert("Failed to update password");
    } finally {
      setChangingPassword(false);
    }
  }

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }

  async function handleLogout() {
    const { error } = await signOut();
    if (!error) {
      router.push("/");
    }
  }

  const getSubscriptionBadge = () => {
    if (!subscription) {
      return <Badge variant="secondary">Free Plan</Badge>;
    }
    
    const statusColors = {
      active: "default",
      canceled: "secondary",
      past_due: "destructive",
    } as const;

    return (
      <Badge variant={statusColors[subscription.status] || "secondary"}>
        {subscription.plan_name} - {subscription.status}
      </Badge>
    );
  };

  if (loading) {
    return (
      <>
        <Head>
          <title>Profile - Revidify</title>
        </Head>
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500" />
        </div>
      </>
    );
  }

  return (
    <>
      <Head>
        <title>Profile Management - Revidify</title>
      </Head>

      <div className="min-h-screen pb-24">
        {/* Header */}
        <header className="border-b border-white/20 bg-neutral-900 backdrop-blur-md sticky top-0 z-20">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <ArrowLeft className="h-5 w-5 text-white" />
              <span className="font-bold text-xl text-white font-['Outfit']">
                Revidify
              </span>
            </Link>
            <div className="flex gap-2">
              <Link href="/projects">
                <Button variant="ghost" className="text-white hover:bg-white/10">Projects</Button>
              </Link>
              <Button variant="ghost" className="text-red-300 hover:text-red-200 hover:bg-white/10" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <main className="container mx-auto px-4 py-8 flex-grow">
            <div className="max-w-6xl mx-auto space-y-8">
              {/* Page Header */}
              <div className="text-center space-y-3">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-cyan-600 bg-clip-text text-transparent font-['Outfit']">
                  Profile Management
                </h1>
                <p className="text-gray-400 text-lg">Manage your account, subscription, and preferences</p>
              </div>

              {/* Profile Header Card */}
              <Card className="border-purple-500/20 bg-gradient-to-br from-purple-500/5 to-cyan-500/5">
                <CardContent className="pt-6">
                  <div className="flex flex-col md:flex-row items-center gap-6">
                    <Avatar className="w-32 h-32 border-4 border-purple-500/20">
                      <AvatarImage src={avatarPreview || undefined} />
                      <AvatarFallback className="text-4xl bg-gradient-to-br from-purple-500 to-cyan-500 text-white">
                        {profile?.full_name?.charAt(0) || profile?.email?.charAt(0) || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 text-center md:text-left space-y-3">
                      <div>
                        <h2 className="text-3xl font-bold text-white">
                          {profile?.full_name || "No name set"}
                        </h2>
                        <p className="text-gray-400 flex items-center gap-2 justify-center md:justify-start mt-1">
                          <Mail className="h-4 w-4" />
                          {profile?.email}
                        </p>
                      </div>
                      <div className="flex gap-2 justify-center md:justify-start">
                        {getSubscriptionBadge()}
                        {subscription && subscription.plan_name !== "Free" && (
                          <Badge variant="outline" className="border-yellow-500/50 text-yellow-500">
                            <Crown className="h-3 w-3 mr-1" />
                            Premium
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <div className="grid grid-cols-2 gap-4 text-center">
                        <div className="bg-purple-500/10 rounded-lg p-3 border border-purple-500/20">
                          <div className="text-2xl font-bold text-purple-400">{tokens?.total_videos_generated || 0}</div>
                          <div className="text-xs text-gray-400">Videos</div>
                        </div>
                        <div className="bg-cyan-500/10 rounded-lg p-3 border border-cyan-500/20">
                          <div className="text-2xl font-bold text-cyan-400">{tokens?.total_images_generated || 0}</div>
                          <div className="text-xs text-gray-400">Images</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Tabs Navigation */}
              <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                <TabsList className="grid w-full grid-cols-2 lg:grid-cols-5 bg-white/5">
                  <TabsTrigger value="profile" className="gap-2">
                    <User className="h-4 w-4" />
                    Profile
                  </TabsTrigger>
                  <TabsTrigger value="subscription" className="gap-2">
                    <CreditCard className="h-4 w-4" />
                    Subscription
                  </TabsTrigger>
                  <TabsTrigger value="tokens" className="gap-2">
                    <Coins className="h-4 w-4" />
                    Tokens
                  </TabsTrigger>
                  <TabsTrigger value="security" className="gap-2">
                    <Shield className="h-4 w-4" />
                    Security
                  </TabsTrigger>
                  <TabsTrigger value="settings" className="gap-2">
                    <Settings className="h-4 w-4" />
                    Settings
                  </TabsTrigger>
                </TabsList>

                {/* Profile Tab */}
                <TabsContent value="profile" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <User className="w-5 h-5" />
                        Personal Information
                      </CardTitle>
                      <CardDescription>
                        Update your profile information and avatar
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      {isEditing ? (
                        <form onSubmit={handleSaveProfile} className="space-y-6">
                          {/* Avatar Upload */}
                          <div className="space-y-4">
                            <Label>Profile Picture</Label>
                            <div className="flex items-center gap-6">
                              <Avatar className="w-24 h-24">
                                <AvatarImage src={avatarPreview || undefined} />
                                <AvatarFallback className="text-2xl">
                                  {profile?.full_name?.charAt(0) || "U"}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1">
                                <Label htmlFor="avatar" className="cursor-pointer">
                                  <div className="flex items-center gap-2 px-4 py-2 bg-purple-500/10 border border-purple-500/20 rounded-lg hover:bg-purple-500/20 transition-colors w-fit">
                                    <Upload className="h-4 w-4" />
                                    <span>Upload New Avatar</span>
                                  </div>
                                  <Input
                                    id="avatar"
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={handleAvatarChange}
                                  />
                                </Label>
                                <p className="text-xs text-gray-500 mt-2">
                                  JPG, PNG or GIF. Max size 2MB.
                                </p>
                              </div>
                            </div>
                          </div>

                          <Separator />

                          {/* Full Name */}
                          <div className="space-y-2">
                            <Label htmlFor="fullName">Full Name</Label>
                            <Input
                              id="fullName"
                              value={fullName}
                              onChange={(e) => setFullName(e.target.value)}
                              placeholder="Enter your full name"
                              className="bg-white/5"
                            />
                          </div>

                          {/* Bio */}
                          <div className="space-y-2">
                            <Label htmlFor="bio">Bio</Label>
                            <Textarea
                              id="bio"
                              value={bio}
                              onChange={(e) => setBio(e.target.value)}
                              placeholder="Tell us about yourself"
                              rows={4}
                              className="bg-white/5"
                            />
                            <p className="text-xs text-gray-500">
                              Brief description for your profile. Max 500 characters.
                            </p>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex gap-3">
                            <Button
                              type="submit"
                              disabled={saving}
                              className="bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600"
                            >
                              {saving ? (
                                <>
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                                  Saving...
                                </>
                              ) : (
                                <>
                                  <Save className="w-4 h-4 mr-2" />
                                  Save Changes
                                </>
                              )}
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => {
                                setIsEditing(false);
                                setFullName(profile?.full_name || "");
                                setBio(profile?.bio || "");
                                setAvatarPreview(profile?.avatar_url || "");
                                setAvatarFile(null);
                              }}
                              disabled={saving}
                            >
                              Cancel
                            </Button>
                          </div>
                        </form>
                      ) : (
                        <div className="space-y-6">
                          {/* Display Mode */}
                          <div className="grid gap-6 md:grid-cols-2">
                            <div className="space-y-2">
                              <Label className="text-gray-400">Full Name</Label>
                              <p className="text-lg font-medium text-white">
                                {profile?.full_name || "Not set"}
                              </p>
                            </div>
                            <div className="space-y-2">
                              <Label className="text-gray-400">Email</Label>
                              <p className="text-lg font-medium text-white">{profile?.email}</p>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label className="text-gray-400">Bio</Label>
                            <p className="text-gray-300 leading-relaxed">
                              {profile?.bio || "No bio added yet"}
                            </p>
                          </div>

                          <div className="space-y-2">
                            <Label className="text-gray-400">Member Since</Label>
                            <p className="text-lg font-medium text-white flex items-center gap-2">
                              <Calendar className="h-4 w-4" />
                              {profile?.created_at
                                ? new Date(profile.created_at).toLocaleDateString("en-US", {
                                    year: "numeric",
                                    month: "long",
                                    day: "numeric",
                                  })
                                : "Unknown"}
                            </p>
                          </div>

                          <Button
                            onClick={() => setIsEditing(true)}
                            className="bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600"
                          >
                            <Edit2 className="w-4 h-4 mr-2" />
                            Edit Profile
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Subscription Tab */}
                <TabsContent value="subscription" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <CreditCard className="w-5 h-5" />
                        Subscription Plan
                      </CardTitle>
                      <CardDescription>
                        Manage your subscription and billing
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      {subscription ? (
                        <div className="space-y-6">
                          <div className="bg-gradient-to-r from-purple-500/10 to-cyan-500/10 border border-purple-500/20 rounded-lg p-6 space-y-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <h3 className="text-2xl font-bold text-white">{subscription.plan_name}</h3>
                                <p className="text-gray-400">Active subscription</p>
                              </div>
                              {getSubscriptionBadge()}
                            </div>
                            <Separator />
                            <div className="grid gap-4 md:grid-cols-2">
                              <div className="space-y-1">
                                <Label className="text-gray-400">Billing Cycle</Label>
                                <p className="text-lg font-medium text-white capitalize">
                                  {subscription.billing_cycle}
                                </p>
                              </div>
                              <div className="space-y-1">
                                <Label className="text-gray-400">Next Billing Date</Label>
                                <p className="text-lg font-medium text-white">
                                  {subscription.current_period_end
                                    ? new Date(subscription.current_period_end).toLocaleDateString()
                                    : "N/A"}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="flex gap-3">
                            <Button variant="outline" disabled>
                              Change Plan
                            </Button>
                            <Button variant="outline" disabled>
                              Cancel Subscription
                            </Button>
                          </div>
                          <p className="text-sm text-gray-500">
                            Subscription management coming soon
                          </p>
                        </div>
                      ) : (
                        <div className="text-center py-12 space-y-4">
                          <div className="w-16 h-16 bg-purple-500/10 rounded-full flex items-center justify-center mx-auto">
                            <Crown className="w-8 h-8 text-purple-500" />
                          </div>
                          <div className="space-y-2">
                            <h3 className="text-xl font-bold text-white">No Active Subscription</h3>
                            <p className="text-gray-400">
                              Upgrade to a premium plan to unlock unlimited features
                            </p>
                          </div>
                          <Button
                            className="bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600"
                            disabled
                          >
                            <Crown className="w-4 h-4 mr-2" />
                            Upgrade to Premium (Coming Soon)
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Tokens Tab */}
                <TabsContent value="tokens" className="space-y-6">
                  <div className="grid gap-6 md:grid-cols-2">
                    {/* Video Tokens */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Video className="w-5 h-5 text-purple-500" />
                          Video Tokens
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="text-center py-4">
                          <div className="text-5xl font-bold bg-gradient-to-r from-purple-600 to-purple-400 bg-clip-text text-transparent">
                            {tokens?.video_tokens || 0}
                          </div>
                          <p className="text-gray-400 mt-2">Available tokens</p>
                        </div>
                        <Separator />
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-400">Total Generated</span>
                            <span className="font-medium text-white">{tokens?.total_videos_generated || 0}</span>
                          </div>
                          <Progress value={(tokens?.total_videos_generated || 0) % 100} className="h-2" />
                        </div>
                        <Button className="w-full" variant="outline" disabled>
                          <Coins className="w-4 h-4 mr-2" />
                          Buy More Tokens
                        </Button>
                      </CardContent>
                    </Card>

                    {/* Image Tokens */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <ImageIcon className="w-5 h-5 text-cyan-500" />
                          Image Tokens
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="text-center py-4">
                          <div className="text-5xl font-bold bg-gradient-to-r from-cyan-600 to-cyan-400 bg-clip-text text-transparent">
                            {tokens?.image_tokens || 0}
                          </div>
                          <p className="text-gray-400 mt-2">Available tokens</p>
                        </div>
                        <Separator />
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-400">Total Generated</span>
                            <span className="font-medium text-white">{tokens?.total_images_generated || 0}</span>
                          </div>
                          <Progress value={(tokens?.total_images_generated || 0) % 100} className="h-2" />
                        </div>
                        <Button className="w-full" variant="outline" disabled>
                          <Coins className="w-4 h-4 mr-2" />
                          Buy More Tokens
                        </Button>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Recent Usage */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="w-5 h-5" />
                        Recent Token Usage
                      </CardTitle>
                      <CardDescription>
                        Your last 10 token transactions
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {recentUsage.length > 0 ? (
                        <div className="space-y-3">
                          {recentUsage.map((usage) => (
                            <div
                              key={usage.id}
                              className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10"
                            >
                              <div className="flex items-center gap-3">
                                {usage.operation_type === "video_generation" ? (
                                  <div className="w-10 h-10 bg-purple-500/20 rounded-full flex items-center justify-center">
                                    <Video className="w-5 h-5 text-purple-500" />
                                  </div>
                                ) : (
                                  <div className="w-10 h-10 bg-cyan-500/20 rounded-full flex items-center justify-center">
                                    <ImageIcon className="w-5 h-5 text-cyan-500" />
                                  </div>
                                )}
                                <div>
                                  <p className="font-medium text-white capitalize">
                                    {usage.operation_type.replace("_", " ")}
                                  </p>
                                  <p className="text-sm text-gray-400">
                                    {new Date(usage.created_at).toLocaleDateString()}
                                  </p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="font-bold text-lg text-white">
                                  -{usage.tokens_used}
                                </p>
                                <p className="text-xs text-gray-400">tokens</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-12 text-gray-400">
                          <Coins className="w-12 h-12 mx-auto mb-4 opacity-20" />
                          <p>No token usage yet</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Security Tab */}
                <TabsContent value="security" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Lock className="w-5 h-5" />
                        Change Password
                      </CardTitle>
                      <CardDescription>
                        Update your password to keep your account secure
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <form onSubmit={handlePasswordChange} className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="currentPassword">Current Password</Label>
                          <Input
                            id="currentPassword"
                            type="password"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            placeholder="Enter current password"
                            className="bg-white/5"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="newPassword">New Password</Label>
                          <Input
                            id="newPassword"
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Enter new password"
                            className="bg-white/5"
                          />
                          <p className="text-xs text-gray-500">
                            Must be at least 8 characters
                          </p>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="confirmPassword">Confirm New Password</Label>
                          <Input
                            id="confirmPassword"
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Confirm new password"
                            className="bg-white/5"
                          />
                        </div>
                        <Button
                          type="submit"
                          disabled={changingPassword || !newPassword || !confirmPassword}
                          className="bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600"
                        >
                          {changingPassword ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                              Updating...
                            </>
                          ) : (
                            <>
                              <Shield className="w-4 h-4 mr-2" />
                              Update Password
                            </>
                          )}
                        </Button>
                      </form>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Shield className="w-5 h-5" />
                        Security Information
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between p-4 border rounded-lg bg-green-500/5 border-green-500/20">
                        <div className="space-y-1">
                          <p className="font-medium text-white">Email Verified</p>
                          <p className="text-sm text-gray-400">Your email address is verified</p>
                        </div>
                        <Badge className="bg-green-500/20 text-green-500">Verified</Badge>
                      </div>
                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="space-y-1">
                          <p className="font-medium text-white">Two-Factor Authentication</p>
                          <p className="text-sm text-gray-400">Add an extra layer of security</p>
                        </div>
                        <Button variant="outline" size="sm" disabled>
                          Coming Soon
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Settings Tab */}
                <TabsContent value="settings" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Bell className="w-5 h-5" />
                        Notification Preferences
                      </CardTitle>
                      <CardDescription>
                        Manage how you receive updates and notifications
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="space-y-1">
                          <p className="font-medium text-white">Email Notifications</p>
                          <p className="text-sm text-gray-400">
                            Receive updates about your projects
                          </p>
                        </div>
                        <Button variant="outline" size="sm" disabled>
                          Coming Soon
                        </Button>
                      </div>
                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="space-y-1">
                          <p className="font-medium text-white">Marketing Emails</p>
                          <p className="text-sm text-gray-400">
                            Receive news and special offers
                          </p>
                        </div>
                        <Button variant="outline" size="sm" disabled>
                          Coming Soon
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Danger Zone */}
                  <Card className="border-red-500/20 bg-red-500/5">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-red-500">
                        <AlertCircle className="w-5 h-5" />
                        Danger Zone
                      </CardTitle>
                      <CardDescription>
                        Irreversible account actions
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-4">
                        <p className="text-sm text-gray-400">
                          Once you delete your account, there is no going back. All your data,
                          projects, and generated content will be permanently deleted.
                        </p>
                        <Button
                          variant="destructive"
                          onClick={() => alert("Account deletion coming soon")}
                          disabled
                        >
                          <AlertCircle className="w-4 h-4 mr-2" />
                          Delete Account
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          </main>
        </div>

        {/* Footer */}
        <footer className="fixed bottom-0 left-0 right-0 bg-neutral-900 backdrop-blur-sm border-t border-white/10 py-4 z-10">
          <div className="container mx-auto px-4 text-center text-sm text-gray-400">
            © {new Date().getFullYear()} Revidify. Transform videos with AI.
          </div>
        </footer>
      </div>
    </>
  );
}