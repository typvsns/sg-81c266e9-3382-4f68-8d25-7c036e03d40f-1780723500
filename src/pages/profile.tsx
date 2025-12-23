import { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  User, 
  Mail, 
  Bell, 
  Palette, 
  Mic, 
  ArrowLeft,
  Save,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { userProfileSchema, type UserProfileInput } from "@/lib/validation";

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfileInput>({
    fullName: "",
    email: "",
    notificationsEnabled: true,
    defaultImageStyle: "cinematic",
    defaultVoiceoverStyle: "professional"
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof UserProfileInput, string>>>({});

  const handleSave = async () => {
    try {
      // Validate input
      const validatedData = userProfileSchema.parse(profile);
      setErrors({});
      setIsLoading(true);

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // TODO: Save to Supabase profiles table
      console.log("Saving profile:", validatedData);
      
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3000);
    } catch (error) {
      if (error instanceof Error && "errors" in error) {
        const zodError = error as any;
        const fieldErrors: Partial<Record<keyof UserProfileInput, string>> = {};
        zodError.errors.forEach((err: any) => {
          if (err.path[0]) {
            fieldErrors[err.path[0] as keyof UserProfileInput] = err.message;
          }
        });
        setErrors(fieldErrors);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const updateField = <K extends keyof UserProfileInput>(
    field: K,
    value: UserProfileInput[K]
  ) => {
    setProfile(prev => ({ ...prev, [field]: value }));
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  return (
    <>
      <Head>
        <title>Profile & Settings - ClipPost</title>
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-cyan-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </Link>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-cyan-600 bg-clip-text text-transparent mb-2">
                Profile & Settings
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Manage your account preferences and default settings
              </p>
            </div>
          </div>

          {isSaved && (
            <Alert className="mb-6 border-green-500 bg-green-50 dark:bg-green-900/20">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              <AlertDescription className="text-green-700 dark:text-green-400">
                Your profile has been saved successfully!
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-6">
            {/* Personal Information */}
            <Card className="p-6 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-purple-600" />
                Personal Information
              </h2>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    type="text"
                    placeholder="Enter your full name"
                    value={profile.fullName || ""}
                    onChange={(e) => updateField("fullName", e.target.value)}
                    className={errors.fullName ? "border-red-500" : ""}
                  />
                  {errors.fullName && (
                    <p className="text-sm text-red-500 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="your.email@example.com"
                    value={profile.email || ""}
                    onChange={(e) => updateField("email", e.target.value)}
                    className={errors.email ? "border-red-500" : ""}
                  />
                  {errors.email && (
                    <p className="text-sm text-red-500 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>
            </Card>

            {/* Notifications */}
            <Card className="p-6 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Bell className="w-5 h-5 text-purple-600" />
                Notifications
              </h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="notifications">Email Notifications</Label>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Receive updates about your video generation projects
                    </p>
                  </div>
                  <Switch
                    id="notifications"
                    checked={profile.notificationsEnabled}
                    onCheckedChange={(checked) => updateField("notificationsEnabled", checked)}
                  />
                </div>
              </div>
            </Card>

            {/* Default Preferences */}
            <Card className="p-6 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm">
              <h2 className="text-xl font-semibold mb-4">Default Preferences</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                Set your preferred defaults for new projects
              </p>
              
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="defaultImageStyle" className="flex items-center gap-2">
                    <Palette className="w-4 h-4 text-purple-600" />
                    Default Image Style
                  </Label>
                  <Select
                    value={profile.defaultImageStyle}
                    onValueChange={(value: any) => updateField("defaultImageStyle", value)}
                  >
                    <SelectTrigger id="defaultImageStyle">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cinematic">Cinematic</SelectItem>
                      <SelectItem value="minimal">Minimal</SelectItem>
                      <SelectItem value="vibrant">Vibrant</SelectItem>
                      <SelectItem value="documentary">Documentary</SelectItem>
                      <SelectItem value="animated">Animated</SelectItem>
                      <SelectItem value="artistic">Artistic</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="defaultVoiceoverStyle" className="flex items-center gap-2">
                    <Mic className="w-4 h-4 text-purple-600" />
                    Default Voiceover Style
                  </Label>
                  <Select
                    value={profile.defaultVoiceoverStyle}
                    onValueChange={(value: any) => updateField("defaultVoiceoverStyle", value)}
                  >
                    <SelectTrigger id="defaultVoiceoverStyle">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="professional">Professional</SelectItem>
                      <SelectItem value="energetic">Energetic</SelectItem>
                      <SelectItem value="calm">Calm</SelectItem>
                      <SelectItem value="dramatic">Dramatic</SelectItem>
                      <SelectItem value="casual">Casual</SelectItem>
                      <SelectItem value="authoritative">Authoritative</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </Card>

            {/* Save Button */}
            <div className="flex justify-end gap-4">
              <Link href="/">
                <Button variant="outline">
                  Cancel
                </Button>
              </Link>
              <Button
                onClick={handleSave}
                disabled={isLoading}
                className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white"
              >
                {isLoading ? (
                  "Saving..."
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}