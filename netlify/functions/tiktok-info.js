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

    // Validate TikTok URL
    const ttRegex =
      /(?:https?:\/\/)?(?:www\.|vm\.|m\.)?tiktok\.com\/@[\w.-]+\/video\/\d+|(?:https?:\/\/)?(?:www\.|vm\.)?tiktok\.com\/\w+/i;
    if (!ttRegex.test(url)) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: "Invalid TikTok URL" }),
      };
    }

    // Resolve short URL if needed
    let resolvedUrl = url;
    if (url.includes("vm.tiktok.com") || url.match(/tiktok\.com\/[A-Za-z0-9]+$/)) {
      try {
        const res = await fetch(url, {
          redirect: "follow",
          headers: {
            "User-Agent":
              "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15",
          },
        });
        resolvedUrl = res.url;
      } catch (e) {
        console.log("URL resolution failed:", e.message);
      }
    }

    // Use TikTok oEmbed API for basic info
    const oEmbedUrl = `https://www.tiktok.com/oembed?url=${encodeURIComponent(resolvedUrl)}`;
    let videoInfo = {};

    try {
      const oEmbedResponse = await fetch(oEmbedUrl, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
        timeout: 10000,
      });

      if (oEmbedResponse.ok) {
        const data = await oEmbedResponse.json();
        videoInfo = {
          title: data.title || "TikTok Video",
          author: data.author_name || "Unknown",
          authorUrl: data.author_url || "",
          thumbnail: data.thumbnail_url || null,
          thumbnailWidth: data.thumbnail_width,
          thumbnailHeight: data.thumbnail_height,
        };
      }
    } catch (e) {
      console.log("oEmbed failed:", e.message);
    }

    // Use SnapTik or SSSTik API to get no-watermark download URL
    let downloadUrl = null;
    let noWatermarkUrl = null;

    try {
      // Using tikwm.com API (free, no watermark)
      const tikwmResponse = await fetch(
        `https://www.tikwm.com/api/?url=${encodeURIComponent(resolvedUrl)}&hd=1`,
        {
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
            Accept: "application/json",
          },
          timeout: 15000,
        }
      );

      if (tikwmResponse.ok) {
        const tikData = await tikwmResponse.json();

        if (tikData.code === 0 && tikData.data) {
          const data = tikData.data;
          noWatermarkUrl = data.play || data.wmplay || null;
          downloadUrl = data.hdplay || data.play || null;

          videoInfo = {
            ...videoInfo,
            title: data.title || videoInfo.title || "TikTok Video",
            author: data.author?.nickname || videoInfo.author || "Unknown",
            authorId: data.author?.unique_id || "",
            authorAvatar: data.author?.avatar || "",
            thumbnail: data.cover || videoInfo.thumbnail,
            duration: data.duration
              ? formatDuration(data.duration)
              : videoInfo.duration,
            durationSeconds: data.duration || 0,
            playCount: data.play_count
              ? formatNumber(data.play_count)
              : "N/A",
            likeCount: data.digg_count
              ? formatNumber(data.digg_count)
              : "N/A",
            commentCount: data.comment_count
              ? formatNumber(data.comment_count)
              : "N/A",
            shareCount: data.share_count
              ? formatNumber(data.share_count)
              : "N/A",
            downloadUrls: {
              noWatermark: noWatermarkUrl,
              hd: downloadUrl,
              watermark: data.wmplay || null,
              music: data.music || null,
            },
          };
        }
      }
    } catch (e) {
      console.log("TikWM API failed:", e.message);
    }

    // Fallback to scraping if API fails
    if (!downloadUrl) {
      videoInfo.note =
        "Download URL extraction failed. Please try again or use an alternative method.";
    }

    const responseData = {
      success: true,
      platform: "tiktok",
      title: videoInfo.title || "TikTok Video",
      author: videoInfo.author || "Unknown",
      authorId: videoInfo.authorId || "",
      authorAvatar: videoInfo.authorAvatar || "",
      thumbnail: videoInfo.thumbnail || null,
      duration: videoInfo.duration || "Unknown",
      durationSeconds: videoInfo.durationSeconds || 0,
      stats: {
        plays: videoInfo.playCount || "N/A",
        likes: videoInfo.likeCount || "N/A",
        comments: videoInfo.commentCount || "N/A",
        shares: videoInfo.shareCount || "N/A",
      },
      downloadUrls: videoInfo.downloadUrls || null,
      originalUrl: url,
      note: videoInfo.note || null,
    };

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(responseData),
    };
  } catch (error) {
    console.error("TikTok error:", error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: "Failed to fetch TikTok video info: " + error.message,
      }),
    };
  }
};

function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function formatNumber(num) {
  if (!num) return "N/A";
  const n = parseInt(num);
  if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
  if (n >= 1000) return (n / 1000).toFixed(1) + "K";
  return n.toLocaleString();
}