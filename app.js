// server.js
const express = import("express");
const geoip = import("geoip-country");


const PORT = process.env.PORT || 3000;

const app = express();


// Utility function to safely extract client IP
function getClientIp(req) {
  let ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "";

  // Handle comma-separated IPs (from proxies)
  if (ip.includes(",")) {
    ip = ip.split(",")[0].trim();
  }

  // Normalize IPv6 localhost (::1) or IPv4-mapped IPv6 (::ffff:127.0.0.1)
  if (ip.startsWith("::ffff:")) {
    ip = ip.substring(7);
  } else if (ip === "::1") {
    ip = "127.0.0.1";
  }

  return ip;
}

// Route: root
app.get("/", (req, res) => {
  try {
    const ip = getClientIp(req);
    console.log(ip);

    if (!ip) {
      return res.status(400).json({ error: "Unable to determine client IP" });
    }

    const geo = geoip.lookup(ip);
    console.log(geo);

    res.json({
      ip,
      country: geo ? geo.country : null,
      info: geo || "Unknown",
    });
  } catch (err) {
    console.error("GeoIP lookup failed:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// error handling middleware
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Something went wrong" });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
