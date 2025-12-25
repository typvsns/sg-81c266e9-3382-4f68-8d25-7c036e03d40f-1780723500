import { supabase } from "@/integrations/supabase/client";
import type { UserBalance, TokenUsageRecord } from "@/types";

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
    
    if (user) {
      await supabase.from("profiles").insert({
        id: userId,
        email: user.email,
        full_name: user.user_metadata?.full_name || user.user_metadata?.name || null,
        avatar_url: user.user_metadata?.avatar_url || user.user_metadata?.picture || null,
      });
    }
  }
}

/**
 * Get user's current token balance
 */
export async function getUserBalance(): Promise<UserBalance> {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error("User not authenticated");
  }

  // Ensure profile exists first
  await ensureProfile(user.id);

  const { data, error } = await supabase
    .from("user_tokens")
    .select("video_tokens, image_tokens")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error && error.code !== "PGRST116") {
    throw error;
  }

  // If no token record exists, create one
  if (!data) {
    const { error: createError } = await supabase
      .from("user_tokens")
      .insert({
        user_id: user.id,
        video_tokens: 0,
        image_tokens: 0,
        total_videos_generated: 0,
        total_images_generated: 0,
      })
      .select("*")
      .single();

    if (createError) {
      console.error("Error creating user tokens:", createError);
      throw createError;
    }

    return {
      videoTokens: 0,
      imageTokens: 0,
    };
  }

  return {
    videoTokens: data.video_tokens,
    imageTokens: data.image_tokens,
  };
}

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

    const balance = await getUserBalance();
    if (!balance) {
      return { success: false, newBalance: 0, error: "Failed to fetch balance" };
    }

    const currentBalance = type === "video" ? balance.videos : balance.tokens;
    
    if (currentBalance < cost) {
      return {
        success: false,
        newBalance: currentBalance,
        error: `Insufficient ${type === "video" ? "videos" : "tokens"}. Need ${cost}, have ${currentBalance}`,
      };
    }

    const newBalance = currentBalance - cost;
    const columnToUpdate = type === "video" ? "video_tokens" : "image_tokens";

    const { error: updateError } = await supabase
      .from("user_tokens")
      .update({ [columnToUpdate]: newBalance })
      .eq("user_id", user.id);

    if (updateError) {
      console.error("Error updating balance:", updateError);
      return { success: false, newBalance: currentBalance, error: "Failed to update balance" };
    }

    const { error: logError } = await supabase.from("token_usage").insert({
      user_id: user.id,
      operation_type: action,
      tokens_used: cost,
      metadata: (metadata || {}) as unknown as Json,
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