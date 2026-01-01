/* eslint-disable @typescript-eslint/no-empty-object-type */
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      profiles: {
        Row: {
          avatar_url: string | null
          billing_cycle: string | null
          billing_period_end: string | null
          billing_period_start: string | null
          bio: string | null
          created_at: string | null
          email: string | null
          full_name: string | null
          id: string
          plan_id: string | null
          stripe_customer_id: string | null
          subscription_plan: string | null
          subscription_status: string | null
          tokens_remaining: number | null
          tokens_rollover: number | null
          updated_at: string | null
          user_role: Database["public"]["Enums"]["user_role"]
          videos_remaining: number | null
          videos_rollover: number | null
        }
        Insert: {
          avatar_url?: string | null
          billing_cycle?: string | null
          billing_period_end?: string | null
          billing_period_start?: string | null
          bio?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          plan_id?: string | null
          stripe_customer_id?: string | null
          subscription_plan?: string | null
          subscription_status?: string | null
          tokens_remaining?: number | null
          tokens_rollover?: number | null
          updated_at?: string | null
          user_role?: Database["public"]["Enums"]["user_role"]
          videos_remaining?: number | null
          videos_rollover?: number | null
        }
        Update: {
          avatar_url?: string | null
          billing_cycle?: string | null
          billing_period_end?: string | null
          billing_period_start?: string | null
          bio?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          plan_id?: string | null
          stripe_customer_id?: string | null
          subscription_plan?: string | null
          subscription_status?: string | null
          tokens_remaining?: number | null
          tokens_rollover?: number | null
          updated_at?: string | null
          user_role?: Database["public"]["Enums"]["user_role"]
          videos_remaining?: number | null
          videos_rollover?: number | null
        }
        Relationships: []
      }
      subscription_plans: {
        Row: {
          created_at: string | null
          features: Json | null
          id: string
          is_active: boolean | null
          monthly_image_tokens: number
          monthly_price_usd: number
          monthly_video_tokens: number
          plan_name: string
          updated_at: string | null
          user_role: Database["public"]["Enums"]["user_role"]
          yearly_price_usd: number
        }
        Insert: {
          created_at?: string | null
          features?: Json | null
          id?: string
          is_active?: boolean | null
          monthly_image_tokens: number
          monthly_price_usd: number
          monthly_video_tokens: number
          plan_name: string
          updated_at?: string | null
          user_role: Database["public"]["Enums"]["user_role"]
          yearly_price_usd: number
        }
        Update: {
          created_at?: string | null
          features?: Json | null
          id?: string
          is_active?: boolean | null
          monthly_image_tokens?: number
          monthly_price_usd?: number
          monthly_video_tokens?: number
          plan_name?: string
          updated_at?: string | null
          user_role?: Database["public"]["Enums"]["user_role"]
          yearly_price_usd?: number
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          billing_cycle: string | null
          created_at: string | null
          current_period_end: string | null
          current_period_start: string | null
          id: string
          plan_name: string | null
          plan_type: string
          status: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          tokens_remaining: number
          tokens_total: number
          tokens_used: number
          updated_at: string | null
          user_id: string
        }
        Insert: {
          billing_cycle?: string | null
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          plan_name?: string | null
          plan_type: string
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          tokens_remaining?: number
          tokens_total?: number
          tokens_used?: number
          updated_at?: string | null
          user_id: string
        }
        Update: {
          billing_cycle?: string | null
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          plan_name?: string | null
          plan_type?: string
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          tokens_remaining?: number
          tokens_total?: number
          tokens_used?: number
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      token_usage: {
        Row: {
          created_at: string | null
          id: string
          metadata: Json | null
          operation_type: string
          project_id: string | null
          tokens_used: number
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          metadata?: Json | null
          operation_type: string
          project_id?: string | null
          tokens_used: number
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          metadata?: Json | null
          operation_type?: string
          project_id?: string | null
          tokens_used?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "token_usage_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "video_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      user_tokens: {
        Row: {
          created_at: string | null
          id: string
          image_tokens: number | null
          tokens: number | null
          total_images_generated: number | null
          total_videos_generated: number | null
          updated_at: string | null
          user_id: string
          video_tokens: number | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          image_tokens?: number | null
          tokens?: number | null
          total_images_generated?: number | null
          total_videos_generated?: number | null
          updated_at?: string | null
          user_id: string
          video_tokens?: number | null
        }
        Update: {
          created_at?: string | null
          id?: string
          image_tokens?: number | null
          tokens?: number | null
          total_images_generated?: number | null
          total_videos_generated?: number | null
          updated_at?: string | null
          user_id?: string
          video_tokens?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "user_tokens_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      video_projects: {
        Row: {
          aspect_ratio: string | null
          caption_style: Json | null
          created_at: string | null
          error_message: string | null
          generated_script: string | null
          generation_job_id: string | null
          id: string
          image_style: string | null
          metadata: Json | null
          music: string | null
          original_script: string | null
          output_url: string | null
          platform: string
          progress: number | null
          scenes: Json | null
          source_url: string
          status: string | null
          updated_at: string | null
          user_id: string | null
          voiceover_style: string | null
        }
        Insert: {
          aspect_ratio?: string | null
          caption_style?: Json | null
          created_at?: string | null
          error_message?: string | null
          generated_script?: string | null
          generation_job_id?: string | null
          id?: string
          image_style?: string | null
          metadata?: Json | null
          music?: string | null
          original_script?: string | null
          output_url?: string | null
          platform: string
          progress?: number | null
          scenes?: Json | null
          source_url: string
          status?: string | null
          updated_at?: string | null
          user_id?: string | null
          voiceover_style?: string | null
        }
        Update: {
          aspect_ratio?: string | null
          caption_style?: Json | null
          created_at?: string | null
          error_message?: string | null
          generated_script?: string | null
          generation_job_id?: string | null
          id?: string
          image_style?: string | null
          metadata?: Json | null
          music?: string | null
          original_script?: string | null
          output_url?: string | null
          platform?: string
          progress?: number | null
          scenes?: Json | null
          source_url?: string
          status?: string | null
          updated_at?: string | null
          user_id?: string | null
          voiceover_style?: string | null
        }
        Relationships: []
      }
      video_projects_enhanced: {
        Row: {
          art_style: string | null
          aspect_ratio: string | null
          background_music_type: string | null
          background_music_url: string | null
          caption_settings: Json | null
          caption_style: Json | null
          content_instructions: string | null
          created_at: string | null
          custom_music_prompt: string | null
          error_message: string | null
          final_script: string | null
          final_video_url: string | null
          generated_script: string | null
          generation_job_id: string | null
          generation_status_message: string | null
          hooks: Json | null
          id: string
          image_style: string | null
          metadata: Json | null
          music: string | null
          original_script: string | null
          output_url: string | null
          platform: string | null
          preview_video_url: string | null
          progress: number | null
          scene_transition: string | null
          scenes: Json | null
          scripts: Json | null
          selected_hook_index: number | null
          selected_script_index: number | null
          source_transcript: string | null
          source_url: string | null
          status: string | null
          still_image_motion: string | null
          target_duration: number | null
          tokens_used: number | null
          tone: string | null
          updated_at: string | null
          user_id: string | null
          video_description: string | null
          video_dimensions: string | null
          video_duration: string | null
          video_thumbnail: string | null
          video_title: string | null
          video_type: string | null
          voiceover_audio_url: string | null
          voiceover_style: string | null
          voiceover_voice: string | null
        }
        Insert: {
          art_style?: string | null
          aspect_ratio?: string | null
          background_music_type?: string | null
          background_music_url?: string | null
          caption_settings?: Json | null
          caption_style?: Json | null
          content_instructions?: string | null
          created_at?: string | null
          custom_music_prompt?: string | null
          error_message?: string | null
          final_script?: string | null
          final_video_url?: string | null
          generated_script?: string | null
          generation_job_id?: string | null
          generation_status_message?: string | null
          hooks?: Json | null
          id?: string
          image_style?: string | null
          metadata?: Json | null
          music?: string | null
          original_script?: string | null
          output_url?: string | null
          platform?: string | null
          preview_video_url?: string | null
          progress?: number | null
          scene_transition?: string | null
          scenes?: Json | null
          scripts?: Json | null
          selected_hook_index?: number | null
          selected_script_index?: number | null
          source_transcript?: string | null
          source_url?: string | null
          status?: string | null
          still_image_motion?: string | null
          target_duration?: number | null
          tokens_used?: number | null
          tone?: string | null
          updated_at?: string | null
          user_id?: string | null
          video_description?: string | null
          video_dimensions?: string | null
          video_duration?: string | null
          video_thumbnail?: string | null
          video_title?: string | null
          video_type?: string | null
          voiceover_audio_url?: string | null
          voiceover_style?: string | null
          voiceover_voice?: string | null
        }
        Update: {
          art_style?: string | null
          aspect_ratio?: string | null
          background_music_type?: string | null
          background_music_url?: string | null
          caption_settings?: Json | null
          caption_style?: Json | null
          content_instructions?: string | null
          created_at?: string | null
          custom_music_prompt?: string | null
          error_message?: string | null
          final_script?: string | null
          final_video_url?: string | null
          generated_script?: string | null
          generation_job_id?: string | null
          generation_status_message?: string | null
          hooks?: Json | null
          id?: string
          image_style?: string | null
          metadata?: Json | null
          music?: string | null
          original_script?: string | null
          output_url?: string | null
          platform?: string | null
          preview_video_url?: string | null
          progress?: number | null
          scene_transition?: string | null
          scenes?: Json | null
          scripts?: Json | null
          selected_hook_index?: number | null
          selected_script_index?: number | null
          source_transcript?: string | null
          source_url?: string | null
          status?: string | null
          still_image_motion?: string | null
          target_duration?: number | null
          tokens_used?: number | null
          tone?: string | null
          updated_at?: string | null
          user_id?: string | null
          video_description?: string | null
          video_dimensions?: string | null
          video_duration?: string | null
          video_thumbnail?: string | null
          video_title?: string | null
          video_type?: string | null
          voiceover_audio_url?: string | null
          voiceover_style?: string | null
          voiceover_voice?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      consume_tokens: {
        Args: {
          p_metadata?: Json
          p_operation_type: string
          p_project_id?: string
          p_tokens: number
          p_user_id: string
        }
        Returns: boolean
      }
      deduct_user_tokens: {
        Args: {
          p_amount: number
          p_count_field: string
          p_token_field: string
          p_user_id: string
        }
        Returns: undefined
      }
      get_user_token_limits: {
        Args: { user_uuid: string }
        Returns: {
          image_limit: number
          is_unlimited: boolean
          user_role: Database["public"]["Enums"]["user_role"]
          video_limit: number
        }[]
      }
      is_user_admin: { Args: { user_uuid: string }; Returns: boolean }
    }
    Enums: {
      user_role:
        | "FREE"
        | "STARTER"
        | "PRO"
        | "ENTERPRISE"
        | "ADMIN"
        | "CREATOR"
        | "AGENCY"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      user_role: [
        "FREE",
        "STARTER",
        "PRO",
        "ENTERPRISE",
        "ADMIN",
        "CREATOR",
        "AGENCY",
      ],
    },
  },
} as const
