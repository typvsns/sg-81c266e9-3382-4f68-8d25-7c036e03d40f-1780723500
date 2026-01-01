export const platformOptions = [
    { value: "youtube", label: "YouTube" },
    { value: "instagram", label: "Instagram" },
    { value: "tiktok", label: "TikTok" },
    { value: "youtube_shorts", label: "YouTube Shorts" },
] as const;

export type PlatformValue = (typeof platformOptions)[number]["value"];

export const aspectOptions = [
    { value: "9:16", label: "Vertical (9:16)", hint: "TikTok, Reels" },
    { value: "16:9", label: "Horizontal (16:9)", hint: "YouTube" },
    { value: "1:1", label: "Square (1:1)", hint: "Instagram" },
] as const;

export type AspectValue = (typeof aspectOptions)[number]["value"];

export const toneOptions = [
    { value: "friendly", label: "Friendly" },
    { value: "interesting", label: "Interesting" },
    { value: "formal", label: "Formal" },
    { value: "educational", label: "Educational" },
    { value: "funny", label: "Funny" },
    { value: "inspirational", label: "Inspirational" },
    { value: "scary", label: "Scary" },
] as const;

export type ToneValue = (typeof toneOptions)[number]["value"];

export const durationOptions = [
    { value: 30, label: "30 seconds" },
    { value: 45, label: "45 seconds" },
    { value: 60, label: "1 min" },
    { value: 90, label: "1.5 mins" },
    { value: 180, label: "3 mins" },
    { value: 300, label: "5 mins (max)" },
] as const;

export type DurationValue = (typeof durationOptions)[number]["value"];

export const styleOptions = [
    { value: "cinematic", label: "Cinematic", hint: "Movie quality visuals with dramatic lighting" },
    { value: "minimal", label: "Minimal", hint: "Clean, modern aesthetic with simplicity" },
    { value: "vibrant", label: "Vibrant", hint: "Bold, energetic colors that pop" },
    { value: "documentary", label: "Documentary", hint: "Authentic, realistic style like pro photography" },
    { value: "animated", label: "Animated", hint: "3D animation look with Pixar like feel" },
    { value: "artistic", label: "Artistic", hint: "Creative, expressive visuals with flair" },
    { value: "anime", label: "Anime", hint: "Japanese animation style with bold lines" },
    { value: "scary", label: "Scary", hint: "Dark, horror inspired visuals with shadows" },
    { value: "watercolor", label: "Watercolor", hint: "Soft, painted watercolor look" },
    { value: "pixel_art", label: "Pixel Art", hint: "Retro 8 bit style video game look" },
    { value: "tattoo_flash", label: "Tattoo Flash", hint: "Bold traditional tattoo style outlines" },
    { value: "classic_movie", label: "Classic Movie", hint: "Vintage cinema look with film grain" },
] as const;

export type StyleValue = (typeof styleOptions)[number]["value"];

export const videoTypeOptions = [
    { value: "history", label: "History" },
    { value: "art", label: "Art" },
    { value: "science", label: "Science" },
    { value: "fun_facts", label: "Fun Facts" },
    { value: "motivational", label: "Motivational" },
    { value: "how_to", label: "How To" },
    { value: "travel", label: "Travel" },
    { value: "life_hacks", label: "Life Hacks" },
    { value: "fitness", label: "Fitness" },
    { value: "fantasy", label: "Fantasy" },
    { value: "cooking", label: "Cooking" },
] as const;

export type VideoTypeValue = (typeof videoTypeOptions)[number]["value"];