import { z } from "zod";

// Video URL validation schema
export const videoUrlSchema = z.object({
  url: z.string()
    .min(1, "Please enter a video URL")
    .refine((url) => {
      try {
        const urlObj = new URL(url);
        const validDomains = [
          "youtube.com",
          "youtu.be",
          "instagram.com",
          "tiktok.com",
          "www.youtube.com",
          "www.instagram.com",
          "www.tiktok.com"
        ];
        return validDomains.some(domain => urlObj.hostname.includes(domain));
      } catch {
        return false;
      }
    }, "Please enter a valid YouTube, Instagram, or TikTok URL"),
  platform: z.enum(["youtube", "instagram", "tiktok"], {
    required_error: "Please select a platform"
  })
});

// Script validation schema
export const scriptSchema = z.object({
  script: z.string()
    .min(10, "Script must be at least 10 characters")
    .max(5000, "Script must not exceed 5000 characters")
});

// Style options validation schema
export const styleOptionsSchema = z.object({
  imageStyle: z.enum([
    "cinematic",
    "minimal",
    "vibrant",
    "documentary",
    "animated",
    "artistic"
  ]),
  voiceoverStyle: z.enum([
    "professional",
    "energetic",
    "calm",
    "dramatic",
    "casual",
    "authoritative"
  ]),
  music: z.enum([
    "upbeat",
    "ambient",
    "epic",
    "chill",
    "corporate",
    "none"
  ]),
  captionStyle: z.object({
    style: z.enum(["bold", "minimal", "outline", "shadow"]),
    position: z.enum(["top", "center", "bottom"]),
    size: z.enum(["small", "medium", "large"])
  })
});

// User profile validation schema
export const userProfileSchema = z.object({
  fullName: z.string()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must not exceed 100 characters")
    .optional(),
  email: z.string()
    .email("Please enter a valid email address")
    .optional(),
  notificationsEnabled: z.boolean().optional(),
  defaultImageStyle: z.enum([
    "cinematic",
    "minimal",
    "vibrant",
    "documentary",
    "animated",
    "artistic"
  ]).optional(),
  defaultVoiceoverStyle: z.enum([
    "professional",
    "energetic",
    "calm",
    "dramatic",
    "casual",
    "authoritative"
  ]).optional()
});

export type VideoUrlInput = z.infer<typeof videoUrlSchema>;
export type ScriptInput = z.infer<typeof scriptSchema>;
export type StyleOptionsInput = z.infer<typeof styleOptionsSchema>;
export type UserProfileInput = z.infer<typeof userProfileSchema>;