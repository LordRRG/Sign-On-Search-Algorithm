import express from "express";
import path from "path";
import fs from "fs";
import Fuse from "fuse.js";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = 3000;

// Serve static files
app.use(express.static("public"));

// Load video filenames from /public/videos
const videoDir = path.join(__dirname, "public/videos");
const videoFiles = fs.readdirSync(videoDir).map(f => f.replace(".mp4", ""));

// Setup Fuse.js
const fuse = new Fuse(videoFiles, {
  includeScore: true,
  threshold: 0.4 // lower = stricter matching, higher = fuzzier
});

// Search API
app.get("/search", (req, res) => {
  const query = req.query.word?.toLowerCase();
  if (!query) return res.status(400).send("No word provided");

  // Exact match first
  if (videoFiles.includes(query)) {
    return res.json({ found: true, file: `/videos/${query}.mp4` });
  }

  // Fuzzy search
  const result = fuse.search(query);
  if (result.length > 0) {
    const bestMatch = result[0].item;
    return res.json({ found: true, file: `/videos/${bestMatch}.mp4` });
  }

  // Not found at all
  res.json({ found: false });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
