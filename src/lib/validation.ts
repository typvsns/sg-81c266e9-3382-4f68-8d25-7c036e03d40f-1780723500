export function isValidYouTubeUrl(url: string): boolean {
  const patterns = [
    /^(https?:\/\/)?(www\.)?youtube\.com\/watch\?v=[\w-]+/,
    /^(https?:\/\/)?(www\.)?youtu\.be\/[\w-]+/,
    /^(https?:\/\/)?(www\.)?youtube\.com\/shorts\/[\w-]+/,
  ];
  return patterns.some(pattern => pattern.test(url));
}

export function isValidInstagramUrl(url: string): boolean {
  const patterns = [
    /^(https?:\/\/)?(www\.)?instagram\.com\/(p|reel|reels)\/[\w-]+/,
  ];
  return patterns.some(pattern => pattern.test(url));
}

export function isValidTikTokUrl(url: string): boolean {
  const patterns = [
    /^(https?:\/\/)?(www\.)?(vm\.)?tiktok\.com\/@[\w.-]+\/video\/\d+/,
    /^(https?:\/\/)?(www\.)?(vm\.)?tiktok\.com\/[\w-]+/,
  ];
  return patterns.some(pattern => pattern.test(url));
}

export function isValidVideoUrl(url: string, platform?: string): boolean {
  if (!url) return false;
  
  if (platform) {
    switch (platform) {
      case "youtube":
      case "youtube-shorts":
        return isValidYouTubeUrl(url);
      case "instagram":
        return isValidInstagramUrl(url);
      case "tiktok":
        return isValidTikTokUrl(url);
      default:
        return false;
    }
  }
  
  return (
    isValidYouTubeUrl(url) ||
    isValidInstagramUrl(url) ||
    isValidTikTokUrl(url)
  );
}

export function getPlatformFromUrl(url: string): string | null {
  if (isValidYouTubeUrl(url)) {
    if (url.includes("/shorts/")) {
      return "youtube-shorts";
    }
    return "youtube";
  }
  if (isValidInstagramUrl(url)) return "instagram";
  if (isValidTikTokUrl(url)) return "tiktok";
  return null;
}

export function validateDuration(duration: number): boolean {
  return duration > 0 && duration <= 300;
}

export function validateContentInstructions(text: string): boolean {
  return text.length <= 2000;
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) {
    return `${seconds}s`;
  }
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  if (remainingSeconds === 0) {
    return `${minutes}m`;
  }
  return `${minutes}m ${remainingSeconds}s`;
}

export function estimateReadTime(text: string): number {
  const wordsPerMinute = 150;
  const words = text.trim().split(/\s+/).length;
  return Math.ceil(words / wordsPerMinute);
}

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(word => word.length > 0).length;
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + "...";
}