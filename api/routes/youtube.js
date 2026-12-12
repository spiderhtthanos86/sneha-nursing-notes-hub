const express = require("express");

const router = express.Router();

const DEFAULT_CHANNEL_ID = "UCMyHE7Ih6jkNhC40ryf3FGg";
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

let cache = {
  channelId: "",
  fetchedAt: 0,
  videos: [],
};

function decodeXmlEntities(str) {
  return String(str || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'");
}

function parseYouTubeFeed(xml, limit = 4) {
  const entries = [
    ...String(xml || "").matchAll(
      /<entry>[\s\S]*?<yt:videoId>([^<]+)<\/yt:videoId>[\s\S]*?<title>([\s\S]*?)<\/title>[\s\S]*?<published>([^<]+)<\/published>[\s\S]*?<\/entry>/g
    ),
  ];

  return entries.slice(0, limit).map((match) => {
    const id = match[1].trim();
    return {
      id,
      title: decodeXmlEntities(match[2].trim()),
      publishedAt: match[3].trim(),
      url: `https://www.youtube.com/watch?v=${id}`,
      thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    };
  });
}

/**
 * GET /api/youtube
 * Fetches the latest 4 videos from Sneha e-Medical Classes' public YouTube RSS feed.
 * Zero cost, no API key required, cached for 15 minutes.
 */
router.get("/", async (_req, res) => {
  const channelId = (process.env.YOUTUBE_CHANNEL_ID || DEFAULT_CHANNEL_ID).trim();
  const now = Date.now();

  if (
    cache.channelId === channelId &&
    cache.videos.length > 0 &&
    now - cache.fetchedAt < CACHE_TTL_MS
  ) {
    res.set("Cache-Control", "public, s-maxage=900, stale-while-revalidate=1800");
    return res.json({ videos: cache.videos, cached: true });
  }

  try {
    const feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(
      channelId
    )}`;
    const response = await fetch(feedUrl, {
      headers: { "User-Agent": "SnehaNursingNotesHub/1.0" },
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      throw new Error(`YouTube feed returned HTTP ${response.status}`);
    }

    const xml = await response.text();
    const videos = parseYouTubeFeed(xml, 4);

    if (videos.length > 0) {
      cache = { channelId, fetchedAt: now, videos };
    }

    res.set("Cache-Control", "public, s-maxage=900, stale-while-revalidate=1800");
    return res.json({ videos });
  } catch (err) {
    console.error("YouTube feed error:", err.message);
    return res.json({ videos: cache.videos || [] });
  }
});

module.exports = router;
