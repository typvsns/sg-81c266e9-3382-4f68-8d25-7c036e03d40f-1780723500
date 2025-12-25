import { supabase } from "@/integrations/supabase/client";
import type { UserBalance, TokenTransaction } from "@/types";
import type { Database } from "@/integrations/supabase/types";

type Json = Database["public"]["Tables"]["token_usage"]["Insert"]["metadata"];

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
      // We use upsert here to avoid race conditions if multiple requests try to create profile
      await supabase.from("profiles").upsert({
        id: userId,
        email: user.email,
        full_name: user.user_metadata?.full_name || user.user_metadata?.name || null,
        avatar_url: user.user_metadata?.avatar_url || user.user_metadata?.picture || null,
      }, { onConflict: 'id' });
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
      // If insert fails (e.g. race condition), try fetching again
      const { data: retryData } = await supabase
        .from("user_tokens")
        .select("video_tokens, image_tokens")
        .eq("user_id", user.id)
        .maybeSingle();
        
      if (retryData) {
        return {
          videos: retryData.video_tokens,
          tokens: retryData.image_tokens,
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
    tokens: data.image_tokens,
    videosRollover: 0, // Defaulting to 0 as these columns might not exist in DB yet
    tokensRollover: 0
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
    
    // Check balance based on type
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

    // Cast metadata to compatible Json type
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
      balanceBefore: 0, // These would need to be tracked in the DB to be accurate
      balanceAfter: 0,
      metadata: (row.metadata as Record<string, unknown>) || {},
      createdAt: row.created_at || new Date().toISOString(),
    }));
  } catch (error) {
    console.error("Error fetching token transactions:", error);
    return [];
  }
}