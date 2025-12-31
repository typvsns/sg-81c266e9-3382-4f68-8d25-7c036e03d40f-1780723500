export const platformOptions = [
    { value: "youtube", label: "YouTube" },
    { value: "tiktok", label: "TikTok" },
    { value: "instagram", label: "Instagram" },
] as const;

export type PlatformValue = (typeof platformOptions)[number]["value"];