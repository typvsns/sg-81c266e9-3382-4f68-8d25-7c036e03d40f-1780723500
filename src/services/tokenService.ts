import { supabase } from "@/integrations/supabase/client";
import type { UserBalance, TokenTransaction, UserRole, SubscriptionPlan } from "@/types";
import type { Database } from "@/integrations/supabase/types";
import { SUBSCRIPTION_PLANS } from "@/types";

type Json = Database["public"]["Tables"]["token_usage"]["Insert"]["metadata"];

/**
 * Get user's current role/tier
 */
export async function getUserRole(): Promise<UserRole> {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    return "FREE";
  }

  const { data } = await supabase
    .from("profiles")
    .select("user_role")
    .eq("id", user.id)
    .maybeSingle();

  return (data?.user_role as UserRole) || "FREE";
}

/**
 * Get user's tier configuration with limits
 */
export async function getUserTier(): Promise<{ role: UserRole; plan: SubscriptionPlan }> {
  const role = await getUserRole();
  return {
    role,
    plan: SUBSCRIPTION_PLANS[role],
  };
}

/**
 * Check if user is admin
 */
export async function isAdmin(): Promise<boolean> {
  const role = await getUserRole();
  return role === "ADMIN";
}

/**
 * Get subscription plan details for user's current tier
 */
export async function getUserPlan(): Promise<SubscriptionPlan> {
  const role = await getUserRole();
  return SUBSCRIPTION_PLANS[role];
}

/**
 * Check if user has unlimited tokens (ADMIN)
 */
export async function hasUnlimitedTokens(): Promise<boolean> {
  return await isAdmin();
}

/**
 * Check if user can generate a video (has videos remaining)
 */
export async function canGenerateVideo(): Promise<boolean> {
  const admin = await isAdmin();
  if (admin) return true; // ADMIN has unlimited

  const balance = await getUserBalance();
  return balance.videos > 0;
}

/**
 * Check if user can use tokens (has tokens remaining)
 */
export async function canUseTokens(amount: number): Promise<boolean> {
  const admin = await isAdmin();
  if (admin) return true; // ADMIN has unlimited

  const balance = await getUserBalance();
  return balance.tokens >= amount;
}

/**
 * Get tier limits for any role
 */
export function getTierLimits(role: UserRole): SubscriptionPlan {
  return SUBSCRIPTION_PLANS[role];
}

/**
 * Ensure user has a profile before creating token records
 */
async function ensureProfile(userId: string): Promise<void> {
  const { data: existingProfile } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", userId)
    .maybeSingle();

  if (!existingProfile) {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (user && user.id === userId) {
      await supabase.from("profiles").upsert({
        id: userId,
        email: user.email,
        full_name: user.user_metadata?.full_name || user.user_metadata?.name || null,
        avatar_url: user.user_metadata?.avatar_url || user.user_metadata?.picture || null,
        user_role: "FREE", // Default to FREE tier
      }, { onConflict: 'id' });
    }
  }
}

/**
 * Get user's current token balance
 * @param userId Optional user ID. If not provided, uses current session user.
 */
export async function getUserBalance(userId?: string): Promise<UserBalance> {
  let targetUserId = userId;

  if (!targetUserId) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return {
        videos: 0,
        tokens: 0,
        videosRollover: 0,
        tokensRollover: 0
      };
    }
    targetUserId = user.id;
  }

  // Check if user is admin (unlimited tokens)
  const { data: profile } = await supabase
    .from("profiles")
    .select("user_role")
    .eq("id", targetUserId)
    .maybeSingle();
    
  if (profile?.user_role === "ADMIN") {
    return {
      videos: -1, // -1 indicates unlimited
      tokens: -1, // -1 indicates unlimited
      videosRollover: 0,
      tokensRollover: 0
    };
  }

  await ensureProfile(targetUserId);

  const { data, error } = await supabase
    .from("user_tokens")
    .select("video_tokens, tokens")
    .eq("user_id", targetUserId)
    .maybeSingle();

  if (error && error.code !== "PGRST116") {
    throw error;
  }

  if (!data) {
    const { error: createError } = await supabase
      .from("user_tokens")
      .insert({
        user_id: targetUserId,
        video_tokens: 0,
        tokens: 0,
        total_videos_generated: 0,
        total_images_generated: 0,
      })
      .select("video_tokens, tokens")
      .single();

    if (createError) {
      // Retry fetch in case of race condition
      const { data: retryData } = await supabase
        .from("user_tokens")
        .select("video_tokens, tokens")
        .eq("user_id", targetUserId)
        .maybeSingle();
        
      if (retryData) {
        return {
          videos: retryData.video_tokens,
          tokens: retryData.tokens ?? 0,
          videosRollover: 0,
          tokensRollover: 0
        };
      }
      
      console.error("Error creating user tokens:", createError);
      throw createError;
    }

    return {
      videos: 0,
      tokens: 0,
      videosRollover: 0,
      tokensRollover: 0
    };
  }

  return {
    videos: data.video_tokens,
    tokens: data.tokens ?? 0,
    videosRollover: 0,
    tokensRollover: 0
  };
}

/**
 * Deduct tokens from user's balance
 * ADMIN users have unlimited tokens and won't be deducted
 */
export async function deductTokens(
  action: string,
  cost: number,
  type: "video" | "token",
  metadata?: Record<string, unknown>
): Promise<{ success: boolean; newBalance: number; error?: string }> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, newBalance: 0, error: "User not authenticated" };
    }

    // ADMIN users have unlimited tokens - skip deduction but log usage
    const admin = await isAdmin();
    if (admin) {
      const jsonMetadata = (metadata || {}) as unknown as Json;
      
      await supabase.from("token_usage").insert({
        user_id: user.id,
        operation_type: action,
        tokens_used: cost,
        metadata: jsonMetadata,
      });

      return { success: true, newBalance: -1 }; // -1 indicates unlimited
    }

    const balance = await getUserBalance(user.id);
    const currentBalance = type === "video" ? balance.videos : balance.tokens;
    
    if (currentBalance < cost) {
      return {
        success: false,
        newBalance: currentBalance,
        error: `Insufficient ${type === "video" ? "videos" : "tokens"}. Need ${cost}, have ${currentBalance}`,
      };
    }

    const newBalance = currentBalance - cost;
    const columnToUpdate = type === "video" ? "video_tokens" : "tokens";

    const { error: updateError } = await supabase
      .from("user_tokens")
      .update({ [columnToUpdate]: newBalance })
      .eq("user_id", user.id);

    if (updateError) {
      console.error("Error updating balance:", updateError);
      return { success: false, newBalance: currentBalance, error: "Failed to update balance" };
    }

    const jsonMetadata = (metadata || {}) as unknown as Json;

    const { error: logError } = await supabase.from("token_usage").insert({
      user_id: user.id,
      operation_type: action,
      tokens_used: cost,
      metadata: jsonMetadata,
    });

    if (logError) {
      console.error("Error logging token usage:", logError);
    }

    return { success: true, newBalance };
  } catch (error) {
    console.error("Error deducting tokens:", error);
    return { success: false, newBalance: 0, error: "Unexpected error occurred" };
  }
}

/**
 * Get user's token transaction history
 */
export async function getTokenTransactions(limit = 10): Promise<TokenTransaction[]> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const { data } = await supabase
      .from("token_usage")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(limit);

    return (data || []).map(row => ({
      id: row.id,
      userId: row.user_id,
      action: row.operation_type,
      cost: row.tokens_used,
      type: row.operation_type.includes("video") ? "video" : "token",
      balanceBefore: 0,
      balanceAfter: 0,
      metadata: (row.metadata as Record<string, unknown>) || {},
      createdAt: row.created_at || new Date().toISOString(),
    }));
  } catch (error) {
    console.error("Error fetching token transactions:", error);
    return [];
  }
}

/**
 * Update user's subscription tier/role
 * Admin only function
 */
export async function updateUserRole(userId: string, newRole: UserRole): Promise<boolean> {
  try {
    const admin = await isAdmin();
    if (!admin) {
      console.error("Only admins can update user roles");
      return false;
    }

    const { error } = await supabase
      .from("profiles")
      .update({ user_role: newRole })
      .eq("id", userId);

    if (error) {
      console.error("Error updating user role:", error);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Error updating user role:", error);
    return false;
  }
}

/**
 * Allocate monthly tokens based on subscription plan
 * Should be called by a cron job/scheduled function
 */
export async function allocateMonthlyTokens(userId: string): Promise<boolean> {
  try {
    const { data } = await supabase
      .from("profiles")
      .select("user_role")
      .eq("id", userId)
      .single();

    if (!data || data.user_role === "ADMIN") {
      return true; // ADMIN doesn't need allocation
    }

    const plan = SUBSCRIPTION_PLANS[data.user_role as UserRole];
    
    // Note: This updates the unified tokens column now
    const { error } = await supabase
      .from("user_tokens")
      .update({
        video_tokens: plan.monthlyVideos,
        tokens: plan.monthlyTokens,
      })
      .eq("user_id", userId);

    if (error) {
      console.error("Error allocating monthly tokens:", error);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Error allocating monthly tokens:", error);
    return false;
  }
}

/**
 * Token cost constants for operations
 */
export const TOKEN_COSTS = {
  IMAGE_REGEN: 5,
  ANIMATION_5SEC: 30,
  ANIMATION_10SEC: 60,
} as const;

/**
 * Calculate token cost for an operation
 */
export function calculateTokenCost(
  operation: "image_regen" | "animation",
  duration?: number
): number {
  if (operation === "image_regen") {
    return TOKEN_COSTS.IMAGE_REGEN;
  }
  
  if (operation === "animation") {
    if (!duration) return TOKEN_COSTS.ANIMATION_5SEC;
    return duration <= 5 ? TOKEN_COSTS.ANIMATION_5SEC : TOKEN_COSTS.ANIMATION_10SEC;
  }
  
  return 0;
}

/**
 * Check if user has enough tokens for an operation
 */
export async function canAffordOperation(
  operation: "image_regen" | "animation",
  duration?: number
): Promise<{ canAfford: boolean; cost: number; currentBalance: number }> {
  const cost = calculateTokenCost(operation, duration);
  const balance = await getUserBalance();
  
  return {
    canAfford: balance.tokens >= cost,
    cost,
    currentBalance: balance.tokens,
  };
}

/**
 * Deduct tokens for image regeneration
 */
export async function deductImageRegenTokens(
  sceneId: string,
  metadata?: Record<string, unknown>
): Promise<{ success: boolean; newBalance: number; error?: string }> {
  return deductTokens(
    "image_regeneration",
    TOKEN_COSTS.IMAGE_REGEN,
    "token",
    { sceneId, ...metadata }
  );
}

/**
 * Deduct tokens for animation
 */
export async function deductAnimationTokens(
  sceneId: string,
  duration: number,
  metadata?: Record<string, unknown>
): Promise<{ success: boolean; newBalance: number; error?: string }> {
  const cost = calculateTokenCost("animation", duration);
  return deductTokens(
    "scene_animation",
    cost,
    "token",
    { sceneId, duration, ...metadata }
  );
}

/**
 * Get formatted token cost display
 */
export function getTokenCostDisplay(
  operation: "image_regen" | "animation",
  duration?: number
): string {
  const cost = calculateTokenCost(operation, duration);
  return `${cost} tokens`;
}