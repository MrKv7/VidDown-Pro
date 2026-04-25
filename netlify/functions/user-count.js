// Simple in-memory counter (resets on cold start)
// For production, use Netlify KV or FaunaDB
let searchCount = 500; // Starting count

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

  if (event.httpMethod === "POST") {
    searchCount++;
  }

  return {
    statusCode: 200,
    headers,
    body: JSON.stringify({
      count: searchCount,
      formatted: searchCount.toLocaleString(),
    }),
  };
};