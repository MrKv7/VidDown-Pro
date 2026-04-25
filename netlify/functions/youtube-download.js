const ytdl = require("@distube/ytdl-core");

exports.handler = async (event, context) => {
  context.callbackWaitsForEmptyEventLoop = false;

  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: "" };
  }

  try {
    const params = event.queryStringParameters || {};
    const { url, itag, type } = params;

    if (!url || !itag) {
      return {
        statusCode: 400,
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ error: "URL and itag are required" }),
      };
    }

    const info = await ytdl.getInfo(url);
    const format = ytdl.chooseFormat(info.formats, { quality: itag });

    if (!format) {
      return {
        statusCode: 404,
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ error: "Format not found" }),
      };
    }

    const title = info.videoDetails.title
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "_")
      .substring(0, 50);

    const ext = type === "mp3" ? "mp3" : format.container || "mp4";
    const filename = `${title}.${ext}`;

    // Redirect to the direct download URL
    return {
      statusCode: 302,
      headers: {
        ...headers,
        Location: format.url,
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
      body: "",
    };
  } catch (error) {
    console.error("Download error:", error);
    return {
      statusCode: 500,
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ error: "Download failed: " + error.message }),
    };
  }
};