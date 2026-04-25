const ytdl = require("@distube/ytdl-core");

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
        ? JSON.parse(event.body)
        : event.queryStringParameters;

    const { url } = params;

    if (!url) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: "URL is required" }),
      };
    }

    if (!ytdl.validateURL(url)) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: "Invalid YouTube URL" }),
      };
    }

    const info = await ytdl.getInfo(url, {
      requestOptions: {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
      },
    });

    const videoDetails = info.videoDetails;

    // Get available formats
    const formats = info.formats
      .filter((f) => f.qualityLabel || f.audioQuality)
      .map((f) => ({
        itag: f.itag,
        quality: f.qualityLabel || "Audio Only",
        container: f.container,
        codecs: f.codecs,
        contentLength: f.contentLength,
        hasVideo: f.hasVideo,
        hasAudio: f.hasAudio,
        fps: f.fps,
        audioBitrate: f.audioBitrate,
        audioQuality: f.audioQuality,
      }))
      .filter(
        (f, index, self) =>
          index === self.findIndex((t) => t.quality === f.quality)
      )
      .sort((a, b) => {
        const qualityOrder = {
          "2160p": 1,
          "1440p": 2,
          "1080p": 3,
          "720p": 4,
          "480p": 5,
          "360p": 6,
          "240p": 7,
          "144p": 8,
          "Audio Only": 9,
        };
        return (qualityOrder[a.quality] || 10) - (qualityOrder[b.quality] || 10);
      });

    // MP3/Audio formats
    const audioFormats = info.formats
      .filter((f) => f.hasAudio && !f.hasVideo)
      .map((f) => ({
        itag: f.itag,
        audioBitrate: f.audioBitrate,
        container: f.container,
        audioQuality: f.audioQuality,
        contentLength: f.contentLength,
      }))
      .sort((a, b) => (b.audioBitrate || 0) - (a.audioBitrate || 0));

    const responseData = {
      success: true,
      platform: "youtube",
      videoId: videoDetails.videoId,
      title: videoDetails.title,
      description: videoDetails.shortDescription || videoDetails.description,
      thumbnail:
        videoDetails.thumbnails[videoDetails.thumbnails.length - 1]?.url,
      duration: formatDuration(videoDetails.lengthSeconds),
      durationSeconds: videoDetails.lengthSeconds,
      viewCount: formatNumber(videoDetails.viewCount),
      author: videoDetails.author?.name,
      publishDate: videoDetails.publishDate,
      keywords: videoDetails.keywords?.slice(0, 10),
      formats: formats,
      audioFormats: audioFormats,
      url: url,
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
        error: "Failed to fetch video info: " + error.message,
      }),
    };
  }
};

function formatDuration(seconds) {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function formatNumber(num) {
  if (!num) return "N/A";
  return parseInt(num).toLocaleString();
}