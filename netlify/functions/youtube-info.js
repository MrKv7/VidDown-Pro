/* ============================================
   YouTube Info Function - Fixed Bot Detection
   Uses multiple fallback methods
   Ktec Solutions - Kavindu Nilanga Lyr
   ============================================ */

const fetch = require("node-fetch");

exports.handler = async (event, context) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Content-Type": "application/json",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: "" };
  }

  try {
    const params =
      event.httpMethod === "POST"
        ? JSON.parse(event.body || "{}")
        : event.queryStringParameters || {};

    const { url } = params;

    if (!url) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: "URL is required" }),
      };
    }

    // Extract video ID
    const videoId = extractYouTubeId(url);
    if (!videoId) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: "Invalid YouTube URL. Could not extract video ID." }),
      };
    }

    console.log("Fetching YouTube info for:", videoId);

    // Try multiple methods in order
    let result = null;

    // Method 1: YouTube oEmbed + noembed (basic info)
    result = await tryOEmbedMethod(videoId);
    console.log("oEmbed result:", result ? "success" : "failed");

    // Method 2: YouTube InnerTube API (no auth required)
    const innerTubeData = await tryInnerTubeAPI(videoId);
    if (innerTubeData) {
      result = { ...result, ...innerTubeData };
      console.log("InnerTube result: success");
    }

    // Method 3: noembed fallback
    if (!result || !result.title) {
      result = await tryNoEmbedAPI(videoId);
      console.log("noembed result:", result ? "success" : "failed");
    }

    if (!result) {
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({
          error: "Could not fetch video info. The video may be private or unavailable.",
        }),
      };
    }

    // Get download formats using InnerTube
    const formats = await getVideoFormats(videoId);

    const responseData = {
      success: true,
      platform: "youtube",
      videoId,
      title: result.title || "YouTube Video",
      description: result.description || "",
      thumbnail:
        result.thumbnail ||
        `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
      thumbnails: [
        `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
        `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
        `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`,
      ],
      duration: result.duration || "Unknown",
      durationSeconds: result.durationSeconds || 0,
      viewCount: result.viewCount || "N/A",
      likeCount: result.likeCount || "N/A",
      author: result.author || "Unknown",
      channelId: result.channelId || "",
      publishDate: result.publishDate || "",
      keywords: result.keywords || [],
      formats: formats.videoFormats || [],
      audioFormats: formats.audioFormats || [],
      url: url,
      embedUrl: `https://www.youtube.com/embed/${videoId}`,
    };

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(responseData),
    };
  } catch (error) {
    console.error("YouTube info error:", error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: "Server error: " + error.message,
      }),
    };
  }
};

// ============ EXTRACT VIDEO ID ============
function extractYouTubeId(url) {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/watch\?.*&v=)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) return match[1];
  }
  return null;
}

// ============ METHOD 1: oEmbed ============
async function tryOEmbedMethod(videoId) {
  try {
    const oEmbedUrl = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`;
    const response = await fetch(oEmbedUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
      },
      timeout: 8000,
    });

    if (!response.ok) return null;

    const data = await response.json();
    return {
      title: data.title,
      author: data.author_name,
      thumbnail: data.thumbnail_url,
    };
  } catch (e) {
    console.log("oEmbed failed:", e.message);
    return null;
  }
}

// ============ METHOD 2: noembed ============
async function tryNoEmbedAPI(videoId) {
  try {
    const response = await fetch(
      `https://noembed.com/embed?url=https://www.youtube.com/watch?v=${videoId}`,
      { timeout: 8000 }
    );

    if (!response.ok) return null;
    const data = await response.json();

    if (data.error) return null;

    return {
      title: data.title,
      author: data.author_name,
      thumbnail: data.thumbnail_url || `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
    };
  } catch (e) {
    console.log("noembed failed:", e.message);
    return null;
  }
}

// ============ METHOD 3: YouTube InnerTube API ============
async function tryInnerTubeAPI(videoId) {
  try {
    const payload = {
      context: {
        client: {
          clientName: "ANDROID",
          clientVersion: "18.11.34",
          androidSdkVersion: 30,
          userAgent: "com.google.android.youtube/18.11.34 (Linux; U; Android 11) gzip",
          hl: "en",
          gl: "US",
          utcOffsetMinutes: 0,
        },
      },
      videoId: videoId,
    };

    const response = await fetch(
      "https://www.youtube.com/youtubei/v1/player?key=AIzaSyAO_FJ2SlqU8Q4STEHLGCilw_Y9_11qcW8",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "com.google.android.youtube/18.11.34 (Linux; U; Android 11) gzip",
          "X-YouTube-Client-Name": "3",
          "X-YouTube-Client-Version": "18.11.34",
          Origin: "https://www.youtube.com",
          Referer: "https://www.youtube.com/",
        },
        body: JSON.stringify(payload),
        timeout: 15000,
      }
    );

    if (!response.ok) {
      console.log("InnerTube response not ok:", response.status);
      return null;
    }

    const data = await response.json();

    if (!data.videoDetails) {
      console.log("No videoDetails in InnerTube response");
      return null;
    }

    const details = data.videoDetails;
    const microformat = data.microformat?.playerMicroformatRenderer;

    // Get best thumbnail
    const thumbs = details.thumbnail?.thumbnails || [];
    const bestThumb =
      thumbs.sort((a, b) => (b.width || 0) - (a.width || 0))[0]?.url ||
      `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;

    return {
      title: details.title,
      author: details.author,
      channelId: details.channelId,
      description: details.shortDescription,
      viewCount: details.viewCount
        ? parseInt(details.viewCount).toLocaleString()
        : "N/A",
      durationSeconds: parseInt(details.lengthSeconds) || 0,
      duration: formatDuration(parseInt(details.lengthSeconds) || 0),
      thumbnail: bestThumb,
      isLive: details.isLive || false,
      keywords: details.keywords || [],
      publishDate:
        microformat?.publishDate ||
        microformat?.uploadDate ||
        "",
      likeCount: "N/A",
    };
  } catch (e) {
    console.log("InnerTube failed:", e.message);
    return null;
  }
}

// ============ GET VIDEO FORMATS ============
async function getVideoFormats(videoId) {
  const emptyResult = { videoFormats: getDefaultFormats(videoId), audioFormats: getDefaultAudioFormats(videoId) };

  try {
    // Try Android client for stream URLs
    const payload = {
      context: {
        client: {
          clientName: "ANDROID",
          clientVersion: "18.11.34",
          androidSdkVersion: 30,
          userAgent: "com.google.android.youtube/18.11.34 (Linux; U; Android 11) gzip",
          hl: "en",
          gl: "US",
        },
      },
      videoId: videoId,
      params: "2AMBCgIQBg==",
    };

    const response = await fetch(
      "https://www.youtube.com/youtubei/v1/player?key=AIzaSyAO_FJ2SlqU8Q4STEHLGCilw_Y9_11qcW8",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "com.google.android.youtube/18.11.34 (Linux; U; Android 11) gzip",
          "X-YouTube-Client-Name": "3",
          "X-YouTube-Client-Version": "18.11.34",
          Origin: "https://www.youtube.com",
        },
        body: JSON.stringify(payload),
        timeout: 15000,
      }
    );

    if (!response.ok) return emptyResult;

    const data = await response.json();
    const streamingData = data.streamingData;

    if (!streamingData) return emptyResult;

    const formats = streamingData.formats || [];
    const adaptiveFormats = streamingData.adaptiveFormats || [];
    const allFormats = [...formats, ...adaptiveFormats];

    const videoFormats = [];
    const audioFormats = [];

    const seen = new Set();

    for (const fmt of allFormats) {
      if (!fmt.url && !fmt.signatureCipher) continue;

      const mimeType = fmt.mimeType || "";
      const hasVideo = mimeType.includes("video");
      const hasAudio = mimeType.includes("audio") || fmt.audioQuality;

      if (hasVideo && fmt.qualityLabel) {
        const key = fmt.qualityLabel;
        if (!seen.has(key)) {
          seen.add(key);
          videoFormats.push({
            itag: fmt.itag,
            quality: fmt.qualityLabel,
            container: mimeType.includes("mp4") ? "mp4" : mimeType.includes("webm") ? "webm" : "mp4",
            fps: fmt.fps,
            width: fmt.width,
            height: fmt.height,
            hasVideo: true,
            hasAudio: fmt.audioQuality ? true : false,
            contentLength: fmt.contentLength,
            url: fmt.url || null,
            bitrate: fmt.bitrate,
          });
        }
      }

      if (!hasVideo && hasAudio && fmt.audioQuality) {
        const audioKey = `audio_${fmt.audioBitrate || fmt.audioQuality}`;
        if (!seen.has(audioKey)) {
          seen.add(audioKey);
          audioFormats.push({
            itag: fmt.itag,
            audioBitrate: fmt.audioBitrate,
            audioQuality: fmt.audioQuality,
            container: mimeType.includes("mp4") ? "m4a" : "webm",
            contentLength: fmt.contentLength,
            url: fmt.url || null,
          });
        }
      }
    }

    // Sort video formats by quality
    const qualityOrder = {
      "2160p": 1, "1440p": 2, "1080p": 3, "720p": 4,
      "480p": 5, "360p": 6, "240p": 7, "144p": 8,
    };

    videoFormats.sort((a, b) => {
      const aQ = qualityOrder[a.quality] || 10;
      const bQ = qualityOrder[b.quality] || 10;
      return aQ - bQ;
    });

    audioFormats.sort((a, b) => (b.audioBitrate || 0) - (a.audioBitrate || 0));

    // If we got real stream URLs, use them
    if (videoFormats.length > 0 || audioFormats.length > 0) {
      return { videoFormats, audioFormats };
    }

    return emptyResult;
  } catch (e) {
    console.log("Format fetch failed:", e.message);
    return emptyResult;
  }
}

// ============ DEFAULT FORMATS (Y2mate style links) ============
function getDefaultFormats(videoId) {
  return [
    { itag: "137", quality: "1080p", container: "mp4", hasVideo: true, hasAudio: false, url: null },
    { itag: "136", quality: "720p", container: "mp4", hasVideo: true, hasAudio: false, url: null },
    { itag: "135", quality: "480p", container: "mp4", hasVideo: true, hasAudio: false, url: null },
    { itag: "134", quality: "360p", container: "mp4", hasVideo: true, hasAudio: true, url: null },
    { itag: "133", quality: "240p", container: "mp4", hasVideo: true, hasAudio: false, url: null },
    { itag: "160", quality: "144p", container: "mp4", hasVideo: true, hasAudio: false, url: null },
  ];
}

function getDefaultAudioFormats(videoId) {
  return [
    { itag: "140", audioBitrate: 128, audioQuality: "AUDIO_QUALITY_MEDIUM", container: "m4a", url: null },
    { itag: "139", audioBitrate: 48, audioQuality: "AUDIO_QUALITY_LOW", container: "m4a", url: null },
  ];
}

// ============ HELPERS ============
function formatDuration(seconds) {
  if (!seconds) return "0:00";
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${mins}:${String(secs).padStart(2, "0")}`;
}