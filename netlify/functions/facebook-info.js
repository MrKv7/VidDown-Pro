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

    // Validate Facebook URL
    const fbRegex =
      /(?:https?:\/\/)?(?:www\.|m\.|web\.)?facebook\.com\/(?:video\.php\?v=|watch\/\?v=|[\w.]+\/videos\/|reel\/|watch\?v=|stories\/)(\d+|[\w-]+)/i;
    const fbShortRegex = /(?:https?:\/\/)?fb\.watch\/[\w-]+/i;

    if (!fbRegex.test(url) && !fbShortRegex.test(url)) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: "Invalid Facebook video URL" }),
      };
    }

    // Use Facebook's oEmbed API
    const oEmbedUrl = `https://www.facebook.com/plugins/video/oembed.json/?url=${encodeURIComponent(url)}`;

    const response = await fetch(oEmbedUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        Accept: "application/json",
      },
      timeout: 10000,
    });

    let videoInfo = {};

    if (response.ok) {
      const data = await response.json();
      videoInfo = {
        title: data.title || "Facebook Video",
        author: data.author_name || "Unknown",
        thumbnail: data.thumbnail_url || null,
        width: data.thumbnail_width,
        height: data.thumbnail_height,
      };
    }

    // Scrape the Facebook page for more info
    const pageResponse = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.5",
        "Accept-Encoding": "gzip, deflate",
        Connection: "keep-alive",
        "Upgrade-Insecure-Requests": "1",
      },
      timeout: 15000,
    });

    if (pageResponse.ok) {
      const html = await pageResponse.text();

      // Extract title
      const titleMatch =
        html.match(/<title[^>]*>([^<]+)<\/title>/i) ||
        html.match(/"og:title"[^>]*content="([^"]+)"/i);
      if (titleMatch && !videoInfo.title) {
        videoInfo.title = titleMatch[1]
          .replace(" | Facebook", "")
          .replace(" | Watch", "");
      }

      // Extract description
      const descMatch =
        html.match(/"og:description"[^>]*content="([^"]+)"/i) ||
        html.match(/content="([^"]{20,})"[^>]*property="og:description"/i);
      if (descMatch) {
        videoInfo.description = descMatch[1];
      }

      // Extract thumbnail
      const thumbMatch =
        html.match(/"og:image"[^>]*content="([^"]+)"/i) ||
        html.match(/content="([^"]+)"[^>]*property="og:image"/i);
      if (thumbMatch && !videoInfo.thumbnail) {
        videoInfo.thumbnail = thumbMatch[1].replace(/&amp;/g, "&");
      }

      // Try to find SD and HD video URLs
      const hdMatch = html.match(/"hd_src":"([^"]+)"/);
      const sdMatch = html.match(/"sd_src":"([^"]+)"/);

      if (hdMatch || sdMatch) {
        videoInfo.downloadUrls = {
          hd: hdMatch ? hdMatch[1].replace(/\\/g, "") : null,
          sd: sdMatch ? sdMatch[1].replace(/\\/g, "") : null,
        };
      }
    }

    // Use third-party API as fallback for download URLs
    if (!videoInfo.downloadUrls) {
      try {
        const apiResponse = await fetch(
          `https://facebook-reel-and-video-downloader.p.rapidapi.com/app/main.php?url=${encodeURIComponent(url)}`,
          {
            headers: {
              "X-RapidAPI-Key": process.env.RAPIDAPI_KEY || "",
              "X-RapidAPI-Host":
                "facebook-reel-and-video-downloader.p.rapidapi.com",
            },
          }
        );

        if (apiResponse.ok) {
          const apiData = await apiResponse.json();
          if (apiData.success) {
            videoInfo.downloadUrls = {
              hd: apiData.links?.["Download High Quality"] || null,
              sd: apiData.links?.["Download Low Quality"] || null,
            };
          }
        }
      } catch (apiError) {
        console.log("API fallback failed:", apiError.message);
      }
    }

    const responseData = {
      success: true,
      platform: "facebook",
      title: videoInfo.title || "Facebook Video",
      author: videoInfo.author || "Unknown",
      description: videoInfo.description || "",
      thumbnail: videoInfo.thumbnail || null,
      downloadUrls: videoInfo.downloadUrls || null,
      originalUrl: url,
      note: videoInfo.downloadUrls
        ? null
        : "Please use the direct link to download",
    };

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(responseData),
    };
  } catch (error) {
    console.error("Facebook error:", error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: "Failed to fetch Facebook video info: " + error.message,
      }),
    };
  }
};