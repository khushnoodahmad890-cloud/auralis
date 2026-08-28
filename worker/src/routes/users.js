import { Router } from "itty-router";
import bcrypt from "bcryptjs";
import { getDb } from "../db.js";
import { signToken, withAuth, json } from "../auth.js";

export const usersRouter = Router({ base: "/api/users" });

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ── Register ──────────────────────────────────────────────────────────────────
usersRouter.post("/register", async (request, env) => {
  let body;
  try { body = await request.json(); } catch { return json({ message: "Invalid JSON" }, 400); }

  const username = String(body.username || "").trim();
  const email    = String(body.email    || "").trim().toLowerCase();
  const password = String(body.password || "");

  if (username.length < 2)         return json({ message: "Username must be at least 2 characters" }, 400);
  if (!EMAIL_RE.test(email))       return json({ message: "Enter a valid email address" }, 400);
  if (password.length < 6)         return json({ message: "Password must be at least 6 characters" }, 400);

  try {
    const sql = getDb(env);
    const existing = await sql`SELECT id FROM users WHERE email = ${email}`;
    if (existing.length) return json({ message: "An account already uses this email" }, 409);

    const hash = await bcrypt.hash(password, 12);
    const rows = await sql`
      INSERT INTO users (username, email, password)
      VALUES (${username}, ${email}, ${hash})
      RETURNING id, username, email, created_at
    `;
    return json({ message: "Account created", user: rows[0] }, 201);
  } catch (err) {
    console.error("Registration failed:", err.message);
    return json({ message: "Could not create account" }, 500);
  }
});

// ── Login ─────────────────────────────────────────────────────────────────────
usersRouter.post("/login", async (request, env) => {
  let body;
  try { body = await request.json(); } catch { return json({ message: "Invalid JSON" }, 400); }

  const email    = String(body.email    || "").trim().toLowerCase();
  const password = String(body.password || "");
  if (!email || !password) return json({ message: "Email and password are required" }, 400);

  try {
    const sql = getDb(env);
    const rows = await sql`SELECT * FROM users WHERE email = ${email}`;
    const user = rows[0];
    const valid = user ? await bcrypt.compare(password, user.password) : false;
    if (!valid) return json({ message: "Invalid email or password" }, 401);

    const token = await signToken({ id: user.id, email: user.email }, env);
    return json({
      message: "Login successful",
      token,
      user: { id: user.id, username: user.username, email: user.email, avatar: user.avatar, bio: user.bio },
    });
  } catch (err) {
    console.error("Login failed:", err.message);
    return json({ message: "Could not sign in" }, 500);
  }
});

// ── Get profile ───────────────────────────────────────────────────────────────
usersRouter.get("/profile", withAuth(async (request, env) => {
  try {
    const sql = getDb(env);
    const rows = await sql`
      SELECT id, username, email, avatar, bio, created_at
      FROM users WHERE id = ${request.user.id}
    `;
    if (!rows[0]) return json({ message: "User not found" }, 404);
    return json(rows[0]);
  } catch (err) {
    console.error("Profile load failed:", err.message);
    return json({ message: "Could not load profile" }, 500);
  }
}));

// ── Update profile ────────────────────────────────────────────────────────────
usersRouter.put("/profile", withAuth(async (request, env) => {
  let body;
  try { body = await request.json(); } catch { return json({ message: "Invalid JSON" }, 400); }

  const username = String(body.username || "").trim();
  const avatar   = String(body.avatar   || "").trim() || null;
  const bio      = String(body.bio      || "").trim() || null;

  if (username.length < 2) return json({ message: "Username must be at least 2 characters" }, 400);
  if (bio && bio.length > 280) return json({ message: "Bio must be 280 characters or fewer" }, 400);
  if (avatar && avatar.length > 900_000) return json({ message: "Profile photo is too large" }, 400);
  if (avatar && !/^https?:\/\//i.test(avatar) && !/^data:image\/(jpeg|png|webp);base64,/i.test(avatar)) {
    return json({ message: "Profile photo must be an image URL or base64 data URI" }, 400);
  }

  try {
    const sql = getDb(env);
    const taken = await sql`
      SELECT id FROM users
      WHERE LOWER(username) = LOWER(${username}) AND id != ${request.user.id}
    `;
    if (taken.length) return json({ message: "Username already taken" }, 409);

    const rows = await sql`
      UPDATE users SET username=${username}, avatar=${avatar}, bio=${bio}
      WHERE id=${request.user.id}
      RETURNING id, username, email, avatar, bio, created_at
    `;
    if (!rows[0]) return json({ message: "User not found" }, 404);
    return json({ message: "Profile updated", user: rows[0] });
  } catch (err) {
    console.error("Profile update failed:", err.message);
    return json({ message: "Could not update profile" }, 500);
  }
}));

// ── Change password ───────────────────────────────────────────────────────────
usersRouter.put("/profile/password", withAuth(async (request, env) => {
  let body;
  try { body = await request.json(); } catch { return json({ message: "Invalid JSON" }, 400); }

  const currentPassword = String(body.currentPassword || "");
  const newPassword     = String(body.newPassword     || "");
  if (!currentPassword || newPassword.length < 6) {
    return json({ message: "Provide your current password and a new password of at least 6 characters" }, 400);
  }

  try {
    const sql = getDb(env);
    const rows = await sql`SELECT password FROM users WHERE id = ${request.user.id}`;
    const user = rows[0];
    if (!user || !(await bcrypt.compare(currentPassword, user.password))) {
      return json({ message: "Current password is incorrect" }, 400);
    }
    const hash = await bcrypt.hash(newPassword, 12);
    await sql`UPDATE users SET password = ${hash} WHERE id = ${request.user.id}`;
    return json({ message: "Password updated" });
  } catch (err) {
    console.error("Password update failed:", err.message);
    return json({ message: "Could not update password" }, 500);
  }
}));
