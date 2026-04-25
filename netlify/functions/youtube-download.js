/* ============================================
   YouTube Download Handler - Fixed
   Uses direct stream URLs + y2mate fallback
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
    const params = event.queryStringParameters || {};
    const { url, itag, directUrl, quality, type } = params;

    // If we have a direct stream URL, redirect to it
    if (directUrl) {
      return {
        statusCode: 302,
        headers: {
          ...headers,
          "Content-Type": "text/plain",
          Location: decodeURIComponent(directUrl),
        },
        body: "",
      };
    }

    if (!url) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: "URL is required" }),
      };
    }

    const videoId = extractYouTubeId(url);
    if (!videoId) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: "Invalid YouTube URL" }),
      };
    }

    // Try to get direct stream URL from InnerTube
    const streamUrl = await getStreamUrl(videoId, itag, type);

    if (streamUrl) {
      return {
        statusCode: 302,
        headers: {
          ...headers,
          "Content-Type": "text/plain",
          Location: streamUrl,
        },
        body: "",
      };
    }

    // Fallback: return info about external downloaders
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: false,
        message: "Direct stream not available. Use external service.",
        fallbackUrls: {
          y2mate: `https://www.y2mate.com/youtube/${videoId}`,
          ssyoutube: `https://ssyoutube.com/watch?v=${videoId}`,
          savefrom: `https://en.savefrom.net/1-how-to-download-youtube-video/`,
        },
      }),
    };
  } catch (error) {
    console.error("Download error:", error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: "Download failed: " + error.message }),
    };
  }
};

async function getStreamUrl(videoId, itag, type) {
  try {
    const isAudio = type === "mp3" || type === "audio";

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
        },
        body: JSON.stringify(payload),
        timeout: 15000,
      }
    );

    if (!response.ok) return null;

    const data = await response.json();
    const streamingData = data.streamingData;
    if (!streamingData) return null;

    const allFormats = [
      ...(streamingData.formats || []),
      ...(streamingData.adaptiveFormats || []),
    ];

    // Find by itag first
    if (itag) {
      const format = allFormats.find((f) => String(f.itag) === String(itag));
      if (format?.url) return format.url;
    }

    // For audio/MP3
    if (isAudio) {
      const audioFormat = allFormats
        .filter((f) => f.mimeType?.includes("audio") && f.url)
        .sort((a, b) => (b.audioBitrate || 0) - (a.audioBitrate || 0))[0];
      if (audioFormat?.url) return audioFormat.url;
    }

    // Fallback: best video with audio
    const videoFormat = allFormats
      .filter((f) => f.mimeType?.includes("video") && f.audioQuality && f.url)
      .sort((a, b) => (b.height || 0) - (a.height || 0))[0];

    return videoFormat?.url || null;
  } catch (e) {
    console.log("Stream URL error:", e.message);
    return null;
  }
}

function extractYouTubeId(url) {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/watch\?.*&v=)([a-zA-Z0-9_-]{11})/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m?.[1]) return m[1];
  }
  return null;
}