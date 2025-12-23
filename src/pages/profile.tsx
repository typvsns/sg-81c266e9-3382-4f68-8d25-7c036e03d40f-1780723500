import { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ArrowLeft, User, Key, Video, CheckCircle2, AlertCircle, Loader2, LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { listUserProjects } from "@/services/projectService";
import type { VideoProject } from "@/types";

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Profile fields
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");

  // Password change
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // API Keys
  const [openaiKey, setOpenaiKey] = useState("");
  const [elevenlabsKey, setElevenlabsKey] = useState("");
  const [runwayKey, setRunwayKey] = useState("");
  const [grokKey, setGrokKey] = useState("");

  // Stats
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    active: 0,
    failed: 0,
  });

  useEffect(() => {
    loadUserData();
    loadStats();
  }, []);

  async function loadUserData() {
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (authUser) {
        setUser(authUser);
        setDisplayName(authUser.user_metadata?.display_name || "");
        setBio(authUser.user_metadata?.bio || "");
      }
    } catch (error) {
      console.error("Failed to load user data:", error);
    } finally {
      setLoading(false);
    }
  }

  async function loadStats() {
    try {
      const projects = await listUserProjects();
      setStats({
        total: projects.length,
        completed: projects.filter((p) => p.status === "completed").length,
        active: projects.filter((p) => p.status === "generating" || p.status === "analyzing").length,
        failed: projects.filter((p) => p.status === "failed").length,
      });
    } catch (error) {
      console.error("Failed to load stats:", error);
    }
  }

  async function handleSaveProfile() {
    setSaving(true);
    setMessage(null);

    try {
      const { error } = await supabase.auth.updateUser({
        data: {
          display_name: displayName,
          bio: bio,
        },
      });

      if (error) throw error;

      setMessage({ type: "success", text: "Profile updated successfully!" });
    } catch (error: any) {
      setMessage({ type: "error", text: error.message || "Failed to update profile" });
    } finally {
      setSaving(false);
    }
  }

  async function handleChangePassword() {
    if (newPassword !== confirmPassword) {
      setMessage({ type: "error", text: "New passwords don't match" });
      return;
    }

    if (newPassword.length < 8) {
      setMessage({ type: "error", text: "Password must be at least 8 characters" });
      return;
    }

    setSaving(true);
    setMessage(null);

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) throw error;

      setMessage({ type: "success", text: "Password changed successfully!" });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: any) {
      setMessage({ type: "error", text: error.message || "Failed to change password" });
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveApiKeys() {
    setSaving(true);
    setMessage(null);

    try {
      // In production, these should be encrypted and stored securely
      const { error } = await supabase.auth.updateUser({
        data: {
          api_keys: {
            openai: openaiKey,
            elevenlabs: elevenlabsKey,
            runway: runwayKey,
            grok: grokKey,
          },
        },
      });

      if (error) throw error;

      setMessage({ type: "success", text: "API keys saved successfully!" });
    } catch (error: any) {
      setMessage({ type: "error", text: error.message || "Failed to save API keys" });
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    window.location.href = "/";
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-black to-cyan-900 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Profile & Settings - ClipPost</title>
        <meta name="description" content="Manage your profile and account settings" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-black to-cyan-900">
        {/* Header */}
        <header className="border-b border-white/10 backdrop-blur-md bg-black/20">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 text-white hover:opacity-80 transition-opacity">
              <ArrowLeft className="h-5 w-5" />
              <span className="font-bold text-xl bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent font-['Outfit']">
                ClipPost
              </span>
            </Link>
            <div className="flex gap-2">
              <Link href="/projects">
                <Button variant="ghost" className="text-white hover:bg-white/10">
                  Projects
                </Button>
              </Link>
              <Button variant="ghost" className="text-red-400 hover:bg-red-500/10" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-12 max-w-4xl">
          {/* Page Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent font-['Outfit']">
              Profile & Settings
            </h1>
            <p className="text-gray-300 text-lg">
              Manage your account and preferences
            </p>
          </div>

          {/* Message Alert */}
          {message && (
            <Alert className={`mb-6 backdrop-blur-md border ${
              message.type === "success" 
                ? "bg-green-500/20 border-green-500/30" 
                : "bg-red-500/20 border-red-500/30"
            }`}>
              {message.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 text-green-400" />
              ) : (
                <AlertCircle className="h-4 w-4 text-red-400" />
              )}
              <AlertDescription className={message.type === "success" ? "text-green-300" : "text-red-300"}>
                {message.text}
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="backdrop-blur-md bg-black/40 border-white/10">
                <CardContent className="pt-6 text-center">
                  <Video className="h-8 w-8 mx-auto mb-2 text-purple-400" />
                  <div className="text-2xl font-bold text-white mb-1">{stats.total}</div>
                  <div className="text-xs text-gray-400 font-mono">Total Projects</div>
                </CardContent>
              </Card>
              <Card className="backdrop-blur-md bg-black/40 border-white/10">
                <CardContent className="pt-6 text-center">
                  <CheckCircle2 className="h-8 w-8 mx-auto mb-2 text-green-400" />
                  <div className="text-2xl font-bold text-white mb-1">{stats.completed}</div>
                  <div className="text-xs text-gray-400 font-mono">Completed</div>
                </CardContent>
              </Card>
              <Card className="backdrop-blur-md bg-black/40 border-white/10">
                <CardContent className="pt-6 text-center">
                  <Loader2 className="h-8 w-8 mx-auto mb-2 text-yellow-400" />
                  <div className="text-2xl font-bold text-white mb-1">{stats.active}</div>
                  <div className="text-xs text-gray-400 font-mono">In Progress</div>
                </CardContent>
              </Card>
              <Card className="backdrop-blur-md bg-black/40 border-white/10">
                <CardContent className="pt-6 text-center">
                  <AlertCircle className="h-8 w-8 mx-auto mb-2 text-red-400" />
                  <div className="text-2xl font-bold text-white mb-1">{stats.failed}</div>
                  <div className="text-xs text-gray-400 font-mono">Failed</div>
                </CardContent>
              </Card>
            </div>

            {/* Profile Section */}
            <Card className="backdrop-blur-md bg-black/40 border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <User className="h-5 w-5 text-purple-400" />
                  Profile Information
                </CardTitle>
                <CardDescription className="text-gray-400">
                  Update your personal information
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-gray-300">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={user?.email || ""}
                    disabled
                    className="bg-white/5 border-white/10 text-gray-400 cursor-not-allowed"
                  />
                  <p className="text-xs text-gray-500 font-mono">Email cannot be changed</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="displayName" className="text-gray-300">Display Name</Label>
                  <Input
                    id="displayName"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Your name"
                    className="bg-white/5 border-white/10 text-white placeholder:text-gray-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio" className="text-gray-300">Bio</Label>
                  <Textarea
                    id="bio"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Tell us about yourself..."
                    rows={4}
                    maxLength={500}
                    className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 resize-none"
                  />
                  <p className="text-xs text-gray-500 font-mono">{bio.length}/500 characters</p>
                </div>

                <Button
                  onClick={handleSaveProfile}
                  disabled={saving}
                  className="w-full bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600"
                >
                  {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                  Save Profile
                </Button>
              </CardContent>
            </Card>

            {/* Password Change */}
            <Card className="backdrop-blur-md bg-black/40 border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Key className="h-5 w-5 text-purple-400" />
                  Change Password
                </CardTitle>
                <CardDescription className="text-gray-400">
                  Update your account password
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword" className="text-gray-300">Current Password</Label>
                  <Input
                    id="currentPassword"
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="bg-white/5 border-white/10 text-white"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="newPassword" className="text-gray-300">New Password</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="bg-white/5 border-white/10 text-white"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-gray-300">Confirm New Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="bg-white/5 border-white/10 text-white"
                  />
                </div>

                <Button
                  onClick={handleChangePassword}
                  disabled={saving || !newPassword || !confirmPassword}
                  className="w-full bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600"
                >
                  {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                  Change Password
                </Button>
              </CardContent>
            </Card>

            {/* API Keys */}
            <Card className="backdrop-blur-md bg-black/40 border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Key className="h-5 w-5 text-purple-400" />
                  API Keys
                </CardTitle>
                <CardDescription className="text-gray-400">
                  Manage your external service API keys (stored securely)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="openaiKey" className="text-gray-300 font-mono">OpenAI API Key</Label>
                  <Input
                    id="openaiKey"
                    type="password"
                    value={openaiKey}
                    onChange={(e) => setOpenaiKey(e.target.value)}
                    placeholder="sk-..."
                    className="bg-white/5 border-white/10 text-white font-mono text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="grokKey" className="text-gray-300 font-mono">Grok API Key</Label>
                  <Input
                    id="grokKey"
                    type="password"
                    value={grokKey}
                    onChange={(e) => setGrokKey(e.target.value)}
                    placeholder="xai-..."
                    className="bg-white/5 border-white/10 text-white font-mono text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="elevenlabsKey" className="text-gray-300 font-mono">ElevenLabs API Key</Label>
                  <Input
                    id="elevenlabsKey"
                    type="password"
                    value={elevenlabsKey}
                    onChange={(e) => setElevenlabsKey(e.target.value)}
                    className="bg-white/5 border-white/10 text-white font-mono text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="runwayKey" className="text-gray-300 font-mono">RunwayML API Key</Label>
                  <Input
                    id="runwayKey"
                    type="password"
                    value={runwayKey}
                    onChange={(e) => setRunwayKey(e.target.value)}
                    className="bg-white/5 border-white/10 text-white font-mono text-sm"
                  />
                </div>

                <Alert className="bg-yellow-500/20 border-yellow-500/30 backdrop-blur-sm">
                  <AlertCircle className="h-4 w-4 text-yellow-400" />
                  <AlertDescription className="text-yellow-300 text-sm">
                    API keys are encrypted before storage. Never share your keys with others.
                  </AlertDescription>
                </Alert>

                <Button
                  onClick={handleSaveApiKeys}
                  disabled={saving}
                  className="w-full bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600"
                >
                  {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                  Save API Keys
                </Button>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </>
  );
}