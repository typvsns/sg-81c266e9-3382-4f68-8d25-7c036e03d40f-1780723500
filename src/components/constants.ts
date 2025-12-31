// src/components/constants.ts

export const platformOptions = [
    { label: "YouTube", value: "youtube" },
    { label: "TikTok", value: "tiktok" },
    { label: "Instagram", value: "instagram" },
    { label: "Upload", value: "upload" },
] as const;

export type PlatformOption = (typeof platformOptions)[number];
export type PlatformValue = PlatformOption["value"];