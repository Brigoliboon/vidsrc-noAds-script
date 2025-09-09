const axios = require("axios");
const cheerio = require("cheerio");

module.exports = async (req, res) => {
  // CORS headers
  const origin = req.headers.origin;
  const allowedOrigins = new Set([
    "http://localhost:5173",
    "https://vidsrc-no-ads-script.vercel.app",
    "https://streamio-nu.vercel.app/"
  ]);
  if (origin && allowedOrigins.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  }
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  // Preflight
  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  const { url } = req.query;

  if (!url || !url.startsWith("https://vidsrc.in/embed/")) {
    return res.status(400).json({ error: "Invalid or missing URL" });
  }

  try {
    const response = await axios.get(url, {
      headers: {
        "User-Agent": "Mozilla/5.0",
      },
    });

    const $ = cheerio.load(response.data);

    const iframe = $("iframe").first();

    if (!iframe.length) {
      return res.status(404).json({ error: "No iframe found" });
    }

    // Get the iframe src URL
    const iframeSrc = iframe.attr("src");
    
    if (!iframeSrc) {
      return res.status(404).json({ error: "No iframe src found" });
    }
    
    // Extract ID from the original URL (e.g., tt0944947 from the embed URL)
    const urlParts = url.split('/');
    const id = urlParts[urlParts.length - 2] || urlParts[urlParts.length - 1] || "unknown";
    
    // Return JSON response with id and src
    res.setHeader("Content-Type", "application/json");
    res.json({
      id: id,
      src: iframeSrc
    });
  } catch (error) {
    console.error("Proxy error:", error.message);
    res.status(500).json({ error: "Error processing URL." });
  }
};
