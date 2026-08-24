const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const pool = require("../config/postgres");
const auth = require("../middleware/auth");

const router = express.Router();
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post("/register", async (req, res) => {
  const username = String(req.body.username || "").trim();
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");

  if (username.length < 2) return res.status(400).json({ message: "Username must be at least 2 characters" });
  if (!EMAIL_PATTERN.test(email)) return res.status(400).json({ message: "Enter a valid email address" });
  if (password.length < 6) return res.status(400).json({ message: "Password must be at least 6 characters" });

  try {
    const existingUser = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
    if (existingUser.rows[0]) return res.status(409).json({ message: "An account already uses this email" });

    const hashedPassword = await bcrypt.hash(password, 12);
    const result = await pool.query(
      `INSERT INTO users (username, email, password)
       VALUES ($1, $2, $3)
       RETURNING id, username, email, created_at`,
      [username, email, hashedPassword]
    );
    res.status(201).json({ message: "Account created", user: result.rows[0] });
  } catch (error) {
    console.error("Registration failed:", error.message);
    res.status(500).json({ message: "Could not create account" });
  }
});

router.post("/login", async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  if (!email || !password) return res.status(400).json({ message: "Email and password are required" });
  if (!process.env.JWT_SECRET) return res.status(500).json({ message: "Server authentication is not configured" });

  try {
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
    const user = result.rows[0];
    const validPassword = user ? await bcrypt.compare(password, user.password) : false;
    if (!validPassword) return res.status(401).json({ message: "Invalid email or password" });

    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.json({
      message: "Login successful",
      token,
      user: { id: user.id, username: user.username, email: user.email, avatar: user.avatar, bio: user.bio },
    });
  } catch (error) {
    console.error("Login failed:", error.message);
    res.status(500).json({ message: "Could not sign in" });
  }
});

router.get("/profile", auth, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, username, email, avatar, bio, created_at FROM users WHERE id = $1",
      [req.user.id]
    );
    if (!result.rows[0]) return res.status(404).json({ message: "User not found" });
    res.json(result.rows[0]);
  } catch (error) {
    console.error("Profile load failed:", error.message);
    res.status(500).json({ message: "Could not load profile" });
  }
});

router.put("/profile", auth, async (req, res) => {
  const username = String(req.body.username || "").trim();
  const avatar = String(req.body.avatar || "").trim() || null;
  const bio = String(req.body.bio || "").trim() || null;
  if (username.length < 2) return res.status(400).json({ message: "Username must be at least 2 characters" });
  if (bio && bio.length > 280) return res.status(400).json({ message: "Bio must be 280 characters or fewer" });
  if (avatar && avatar.length > 900_000) return res.status(400).json({ message: "Profile photo is too large" });
  if (avatar && !/^https?:\/\//i.test(avatar) && !/^data:image\/(jpeg|png|webp);base64,/i.test(avatar)) {
    return res.status(400).json({ message: "Profile photo must be an image URL or uploaded image" });
  }

  try {
    const existing = await pool.query("SELECT id FROM users WHERE LOWER(username) = LOWER($1) AND id != $2", [username, req.user.id]);
    if (existing.rows[0]) return res.status(409).json({ message: "Username already taken" });

    const result = await pool.query(
      `UPDATE users SET username=$1, avatar=$2, bio=$3 WHERE id=$4
       RETURNING id, username, email, avatar, bio, created_at`,
      [username, avatar, bio, req.user.id]
    );
    if (!result.rows[0]) return res.status(404).json({ message: "User not found" });
    res.json({ message: "Profile updated", user: result.rows[0] });
  } catch (error) {
    console.error("Profile update failed:", error.message);
    res.status(500).json({ message: "Could not update profile" });
  }
});

router.put("/profile/password", auth, async (req, res) => {
  const currentPassword = String(req.body.currentPassword || "");
  const newPassword = String(req.body.newPassword || "");
  if (!currentPassword || newPassword.length < 6) {
    return res.status(400).json({ message: "Provide your current password and a new password of at least 6 characters" });
  }

  try {
    const result = await pool.query("SELECT password FROM users WHERE id = $1", [req.user.id]);
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(currentPassword, user.password))) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await pool.query("UPDATE users SET password = $1 WHERE id = $2", [hashedPassword, req.user.id]);
    res.json({ message: "Password updated" });
  } catch (error) {
    console.error("Password update failed:", error.message);
    res.status(500).json({ message: "Could not update password" });
  }
});

module.exports = router;
