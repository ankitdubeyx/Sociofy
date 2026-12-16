import { siteConfig, type InstaFeedItem } from "@/lib/siteConfig";

interface InstagramGraphItem {
  id: string;
  caption?: string;
  media_type?: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_url?: string;
  thumbnail_url?: string;
  permalink?: string;
  timestamp?: string;
}

interface BeholdFeedItem {
  id?: string;
  caption?: string;
  prunedCaption?: string;
  mediaType?: string;
  mediaUrl?: string;
  thumbnailUrl?: string;
  sizes?: {
    medium?: { mediaUrl?: string };
    large?: { mediaUrl?: string };
  };
  permalink?: string;
  timestamp?: string;
}

function formatPostDate(iso?: string): string {
  if (!iso) return "@sociofy.online";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "@sociofy.online";
  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function mapGraphPosts(items: InstagramGraphItem[]): InstaFeedItem[] {
  return items
    .map((item): InstaFeedItem | null => {
      const media =
        item.media_type === "VIDEO"
          ? item.thumbnail_url || item.media_url
          : item.media_url || item.thumbnail_url;
      if (!media) return null;
      const caption = (item.caption || "New post from @sociofy.online").trim();
      return {
        id: item.id,
        image: media,
        alt: caption.slice(0, 120),
        category: item.media_type === "VIDEO" ? "Reel" : "Instagram",
        caption,
        likesLabel: "Instagram",
        dateLabel: formatPostDate(item.timestamp),
        permalink: item.permalink || siteConfig.instaFeeds.followUrl,
      };
    })
    .filter((item): item is InstaFeedItem => Boolean(item))
    .slice(0, 6);
}

function mapBeholdPosts(raw: BeholdFeedItem[]): InstaFeedItem[] {
  return raw
    .map((item, idx): InstaFeedItem | null => {
      const media =
        item.sizes?.medium?.mediaUrl ||
        item.sizes?.large?.mediaUrl ||
        item.thumbnailUrl ||
        item.mediaUrl;
      if (!media) return null;
      const caption = (item.prunedCaption || item.caption || "New post from @sociofy.online").trim();
      return {
        id: item.id || `live-${idx}`,
        image: media,
        alt: caption.slice(0, 120),
        category: item.mediaType === "VIDEO" ? "Reel" : "Instagram",
        caption,
        likesLabel: "Instagram",
        dateLabel: formatPostDate(item.timestamp),
        permalink: item.permalink || siteConfig.instaFeeds.followUrl,
      };
    })
    .filter((item): item is InstaFeedItem => Boolean(item))
    .slice(0, 6);
}

export async function getInstagramPosts(): Promise<{
  posts: InstaFeedItem[];
  isLive: boolean;
  source: "graph" | "feed_url" | "fallback";
}> {
  const feedUrl = process.env.INSTAGRAM_FEED_URL?.trim();
  const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN?.trim();
  const userId = process.env.INSTAGRAM_USER_ID?.trim() || "me";

  if (feedUrl) {
    try {
      const res = await fetch(feedUrl, {
        next: { revalidate: 300 },
      });
      if (res.ok) {
        const json = (await res.json()) as BeholdFeedItem[] | { posts?: BeholdFeedItem[] };
        const arr = Array.isArray(json) ? json : Array.isArray(json.posts) ? json.posts : [];
        const mapped = mapBeholdPosts(arr);
        if (mapped.length > 0) {
          return { posts: mapped, isLive: true, source: "feed_url" };
        }
      }
    } catch {
      // Fall through to Graph API or local fallback
    }
  }

  if (accessToken) {
    try {
      const url = new URL(`https://graph.instagram.com/v21.0/${encodeURIComponent(userId)}/media`);
      url.searchParams.set(
        "fields",
        "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp"
      );
      url.searchParams.set("limit", "6");
      url.searchParams.set("access_token", accessToken);

      const res = await fetch(url.toString(), {
        next: { revalidate: 300 },
      });
      if (res.ok) {
        const json = (await res.json()) as { data?: InstagramGraphItem[] };
        if (Array.isArray(json.data)) {
          const mapped = mapGraphPosts(json.data);
          if (mapped.length > 0) {
            return { posts: mapped, isLive: true, source: "graph" };
          }
        }
      }
    } catch {
      // Fall back safely when upstream API fails
    }
  }

  return {
    posts: siteConfig.instaFeeds.posts.slice(0, 6),
    isLive: false,
    source: "fallback",
  };
}
