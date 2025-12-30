import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];
type ProfileUpdate = Database["public"]["Tables"]["profiles"]["Update"];
type Subscription = Database["public"]["Tables"]["subscriptions"]["Row"];
type UserTokens = Database["public"]["Tables"]["user_tokens"]["Row"];
type TokenUsage = Database["public"]["Tables"]["token_usage"]["Row"];

export interface ProfileData {
  profile: Profile | null;
  subscription: Subscription | null;
  tokens: UserTokens | null;
  recentUsage: TokenUsage[];
}

/**
 * Ensure user has a profile - create if doesn't exist
 */
export async function ensureProfile(): Promise<Profile> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      throw new Error("User not authenticated");
    }

    // Check if profile exists
    const { data: existingProfile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    if (existingProfile) {
      return existingProfile;
    }

    // Create profile if it doesn't exist
    const { data: newProfile, error } = await supabase
      .from("profiles")
      .insert({
        id: user.id,
        email: user.email,
        full_name: user.user_metadata?.full_name || user.user_metadata?.name || null,
        avatar_url: user.user_metadata?.avatar_url || user.user_metadata?.picture || null,
      })
      .select()
      .single();

    if (error) throw error;
    if (!newProfile) throw new Error("Failed to create profile");

    return newProfile;
  } catch (error) {
    console.error("Error ensuring profile:", error);
    throw error;
  }
}

/**
 * Get complete profile data for the current user
 */
export async function getProfileData(): Promise<ProfileData> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      throw new Error("User not authenticated");
    }

    // Ensure profile exists first
    await ensureProfile();

    // Load profile
    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    // Load subscription
    const { data: subscription } = await supabase
      .from("subscriptions")
      .select("*")
      .eq("user_id", user.id)
      .eq("status", "active")
      .maybeSingle();

    // Load token balance
    const { data: tokens } = await supabase
      .from("user_tokens")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    // Load recent token usage
    const { data: recentUsage } = await supabase
      .from("token_usage")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(10);

    return {
      profile: profile || null,
      subscription: subscription || null,
      tokens: tokens || null,
      recentUsage: recentUsage || [],
    };
  } catch (error) {
    console.error("Error loading profile data:", error);
    throw error;
  }
}

/**
 * Update user profile information
 */
export async function updateProfile(updates: ProfileUpdate): Promise<Profile> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      throw new Error("User not authenticated");
    }

    const { data, error } = await supabase
      .from("profiles")
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id)
      .select()
      .single();

    if (error) throw error;
    if (!data) throw new Error("Failed to update profile");

    return data;
  } catch (error) {
    console.error("Error updating profile:", error);
    throw error;
  }
}

/**
 * Upload user avatar to Supabase Storage
 */
export async function uploadAvatar(
  userId: string,
  file: File
): Promise<{ url: string | null; error: Error | null }> {
  try {
    const fileExt = file.name.split(".").pop();
    const fileName = `${userId}-${Date.now()}.${fileExt}`;
    const filePath = `${fileName}`;

    const { data, error } = await supabase.storage
      .from("general")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: true,
      });

    if (error) {
      console.error("Error uploading avatar:", error);
      return { url: null, error };
    }

    // Get public URL
    const { data: publicUrlData } = supabase.storage
      .from("general")
      .getPublicUrl(data.path);

    return { url: publicUrlData.publicUrl, error: null };
  } catch (error) {
    console.error("Error uploading avatar:", error);
    return { url: null, error: error as Error };
  }
}

/**
 * Get user's token balance
 */
export async function getTokenBalance(): Promise<UserTokens | null> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      throw new Error("User not authenticated");
    }

    // Ensure profile exists first
    await ensureProfile();

    const { data, error } = await supabase
      .from("user_tokens")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error && error.code !== "PGRST116") throw error;
    return data;
  } catch (error) {
    console.error("Error getting token balance:", error);
    throw error;
  }
}

/**
 * Deduct tokens for a specific operation
 */
export async function deductTokens(
  operationType: "video_generation" | "image_generation",
  tokensUsed: number,
  projectId?: string
): Promise<void> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      throw new Error("User not authenticated");
    }

    // Ensure profile exists first
    await ensureProfile();

    // Record token usage
    const { error: usageError } = await supabase
      .from("token_usage")
      .insert({
        user_id: user.id,
        operation_type: operationType,
        tokens_used: tokensUsed,
        project_id: projectId,
      });

    if (usageError) throw usageError;

    // Update user token balance
    const tokenField = operationType === "video_generation" ? "video_tokens" : "image_tokens";
    const countField = operationType === "video_generation" 
      ? "total_videos_generated" 
      : "total_images_generated";

    const { error: updateError } = await supabase.rpc("deduct_user_tokens", {
      p_user_id: user.id,
      p_token_field: tokenField,
      p_count_field: countField,
      p_amount: tokensUsed,
    });

    if (updateError) throw updateError;
  } catch (error) {
    console.error("Error deducting tokens:", error);
    throw error;
  }
}

/**
 * Get user's subscription details
 */
export async function getSubscription(): Promise<Subscription | null> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      throw new Error("User not authenticated");
    }

    const { data, error } = await supabase
      .from("subscriptions")
      .select("*")
      .eq("user_id", user.id)
      .eq("status", "active")
      .maybeSingle();

    if (error && error.code !== "PGRST116") throw error;
    return data;
  } catch (error) {
    console.error("Error getting subscription:", error);
    throw error;
  }
}

/**
 * Check if user has sufficient tokens for an operation
 */
export async function checkTokenAvailability(
  operationType: "video_generation" | "image_generation",
  requiredTokens: number
): Promise<boolean> {
  try {
    const tokens = await getTokenBalance();
    
    if (!tokens) return false;

    if (operationType === "video_generation") {
      return tokens.video_tokens >= requiredTokens;
    } else {
      return tokens.image_tokens >= requiredTokens;
    }
  } catch (error) {
    console.error("Error checking token availability:", error);
    return false;
  }
}