const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const auth = require("../middleware/auth");

const router = express.Router();
const uploadsRoot = path.join(__dirname, "..", "uploads");
const musicDirectory = path.join(uploadsRoot, "music");
const coverDirectory = path.join(uploadsRoot, "covers");

for (const directory of [musicDirectory, coverDirectory]) {
  fs.mkdirSync(directory, { recursive: true });
}

const extensionsByMime = {
  "audio/mpeg": ".mp3",
  "audio/mp3": ".mp3",
  "audio/wav": ".wav",
  "audio/x-wav": ".wav",
  "audio/ogg": ".ogg",
  "audio/mp4": ".m4a",
  "audio/x-m4a": ".m4a",
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const storage = multer.diskStorage({
  destination(_req, file, callback) {
    callback(null, file.fieldname === "cover" ? coverDirectory : musicDirectory);
  },
  filename(_req, file, callback) {
    callback(null, `${crypto.randomUUID()}${extensionsByMime[file.mimetype] || ""}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 30 * 1024 * 1024, files: 2 },
  fileFilter(_req, file, callback) {
    const isAudio = file.fieldname === "audio" && file.mimetype.startsWith("audio/");
    const isCover = file.fieldname === "cover" && ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype);
    callback(isAudio || isCover ? null : new Error("Unsupported file type"), isAudio || isCover);
  },
});

function removeFiles(files = {}) {
  for (const file of Object.values(files).flat()) {
    if (file?.path) fs.rm(file.path, { force: true }, () => {});
  }
}

router.post("/music", auth, (req, res) => {
  upload.fields([
    { name: "audio", maxCount: 1 },
    { name: "cover", maxCount: 1 },
  ])(req, res, (error) => {
    if (error) {
      removeFiles(req.files);
      const message = error.code === "LIMIT_FILE_SIZE" ? "Files must be smaller than 30 MB" : error.message;
      return res.status(400).json({ message });
    }

    const files = req.files || {};
    const audio = files.audio?.[0];
    const cover = files.cover?.[0];
    if (!audio) {
      removeFiles(files);
      return res.status(400).json({ message: "Choose an audio file" });
    }

    return res.status(201).json({
      audio: `/uploads/music/${audio.filename}`,
      cover: cover ? `/uploads/covers/${cover.filename}` : null,
    });
  });
});

module.exports = router;
