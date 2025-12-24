import { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, User, Settings, Bell, AlertCircle, Edit2, Save, LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useRouter } from "next/router";
import { signOut } from "@/services/authService";

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  // Edit form state
  const [fullName, setFullName] = useState("");
  const [bio, setBio] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        // Redirect to sign in if not authenticated
        router.push("/auth/signin");
        return;
      }
      
      const userProfile = {
        email: user.email,
        full_name: user.user_metadata?.full_name || user.user_metadata?.display_name || "",
        bio: user.user_metadata?.bio || "",
        avatar_url: user.user_metadata?.avatar_url,
        created_at: user.created_at,
      };
      
      setProfile(userProfile);
      setFullName(userProfile.full_name);
      setBio(userProfile.bio);
    } catch (error) {
      console.error("Error loading profile:", error);
      router.push("/auth/signin");
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    
    try {
      const { error } = await supabase.auth.updateUser({
        data: {
          full_name: fullName,
          bio: bio,
        }
      });

      if (error) throw error;
      
      setProfile((prev: any) => ({ ...prev, full_name: fullName, bio }));
      setIsEditing(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("Failed to update profile");
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    const { error } = await signOut();
    if (!error) {
      router.push("/");
    }
  }

  return (
    <>
      <Head>
        <title>Profile Settings - ClipPost</title>
      </Head>

      <div className="min-h-screen pb-24">
        {/* Header */}
        <header className="border-b border-white/20 bg-white/10 backdrop-blur-md sticky top-0 z-20">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <ArrowLeft className="h-5 w-5 text-white" />
              <span className="font-bold text-xl text-white font-['Outfit']">
                ClipPost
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
          <main className="container mx-auto px-4 py-8 pb-24 flex-grow">
            <div className="max-w-4xl mx-auto space-y-8">
              {/* Page Title */}
              <div className="text-center space-y-2">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-cyan-600 bg-clip-text text-transparent font-['Outfit']">
                  Profile Settings
                </h1>
                <p className="text-gray-300">Manage your account and preferences</p>
              </div>

              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500" />
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Profile Card */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <User className="w-5 h-5" />
                        Profile Information
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      {/* Avatar Section */}
                      <div className="flex items-center gap-6">
                        <Avatar className="w-24 h-24">
                          <AvatarImage src={profile?.avatar_url || undefined} />
                          <AvatarFallback className="text-2xl">
                            {profile?.full_name?.charAt(0) || profile?.email?.charAt(0) || "U"}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 space-y-2">
                          <h3 className="font-semibold text-lg">
                            {profile?.full_name || "No name set"}
                          </h3>
                          <p className="text-sm text-gray-600">{profile?.email}</p>
                          <Button variant="outline" size="sm" disabled>
                            Change Avatar (Coming Soon)
                          </Button>
                        </div>
                      </div>

                      {/* Edit Form */}
                      {isEditing ? (
                        <form onSubmit={handleSaveProfile} className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="fullName">Full Name</Label>
                            <Input
                              id="fullName"
                              value={fullName}
                              onChange={(e) => setFullName(e.target.value)}
                              placeholder="Enter your full name"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="bio">Bio</Label>
                            <Textarea
                              id="bio"
                              value={bio}
                              onChange={(e) => setBio(e.target.value)}
                              placeholder="Tell us about yourself"
                              rows={4}
                            />
                          </div>
                          <div className="flex gap-2">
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
                              onClick={() => setIsEditing(false)}
                              disabled={saving}
                            >
                              Cancel
                            </Button>
                          </div>
                        </form>
                      ) : (
                        <div className="space-y-4">
                          <div>
                            <Label className="text-gray-600">Bio</Label>
                            <p className="mt-1 text-gray-900">
                              {profile?.bio || "No bio added yet"}
                            </p>
                          </div>
                          <Button
                            onClick={() => setIsEditing(true)}
                            variant="outline"
                          >
                            <Edit2 className="w-4 h-4 mr-2" />
                            Edit Profile
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Account Settings Card */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Settings className="w-5 h-5" />
                        Account Settings
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="space-y-1">
                          <p className="font-medium">Email Address</p>
                          <p className="text-sm text-gray-600">{profile?.email}</p>
                        </div>
                        <Badge variant="secondary">Verified</Badge>
                      </div>
                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="space-y-1">
                          <p className="font-medium">Account Created</p>
                          <p className="text-sm text-gray-600">
                            {profile?.created_at
                              ? new Date(profile.created_at).toLocaleDateString(
                                  "en-US",
                                  {
                                    year: "numeric",
                                    month: "long",
                                    day: "numeric",
                                  }
                                )
                              : "Unknown"}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Preferences Card */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Bell className="w-5 h-5" />
                        Preferences
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <p className="font-medium">Email Notifications</p>
                          <p className="text-sm text-gray-600">
                            Receive updates about your projects
                          </p>
                        </div>
                        <Button variant="outline" size="sm" disabled>
                          Coming Soon
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Danger Zone */}
                  <Card className="border-red-200">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-red-600">
                        <AlertCircle className="w-5 h-5" />
                        Danger Zone
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <p className="text-sm text-gray-600">
                          Once you delete your account, there is no going back. Please
                          be certain.
                        </p>
                        <Button
                          variant="destructive"
                          onClick={() => alert("Account deletion coming soon")}
                          disabled
                        >
                          Delete Account
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          </main>

          {/* Footer - Anchored at bottom */}
          <footer className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-sm border-t border-gray-200 py-4 z-10">
            <div className="container mx-auto px-4 text-center text-sm text-gray-600">
              © {new Date().getFullYear()} ClipPost. Transform videos with AI.
            </div>
          </footer>
        </div>
      </div>
    </>
  );
}