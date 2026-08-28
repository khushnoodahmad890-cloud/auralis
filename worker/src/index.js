import { Router } from "itty-router";
import { getDb } from "./db.js";
import { json } from "./auth.js";

import { usersRouter } from "./routes/users.js";
import { songsRouter } from "./routes/songs.js";
import { playlistsRouter } from "./routes/playlists.js";
import { uploadsRouter } from "./routes/uploads.js";

const router = Router();

function getAllowedOrigins(env) {
  return (env.CLIENT_ORIGIN || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function isAllowedOrigin(origin, env) {
  if (!origin) return false;

  const allowed = getAllowedOrigins(env);

  // Exact origins configured in CLIENT_ORIGIN
  if (allowed.includes(origin)) {
    return true;
  }

  // Allow Cloudflare Pages deployment URLs for Auralis.
  // Example:
  // https://b5b28f20.auralis-8ju.pages.dev
  try {
    const url = new URL(origin);

    return (
      url.protocol === "https:" &&
      url.hostname.endsWith(".auralis-8ju.pages.dev")
    );
  } catch {
    return false;
  }
}

function corsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";

  const headers = {
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
  };

  if (isAllowedOrigin(origin, env)) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Vary"] = "Origin";
  }

  return headers;
}

function withCors(response, request, env) {
  const headers = new Headers(response.headers);

  for (const [key, value] of Object.entries(corsHeaders(request, env))) {
    headers.set(key, value);
  }

  return new Response(response.body, {
    status: response.status,
    headers,
  });
}

router.get("/", () =>
  json({
    name: "Auralis API",
    status: "online",
  })
);

router.get("/api/health", async (_request, env) => {
  try {
    const sql = getDb(env);

    await sql`SELECT 1`;

    return json({
      status: "ok",
      database: "connected",
    });
  } catch (error) {
    console.error("Health check failed:", error.message);

    return json(
      {
        status: "degraded",
        database: "unavailable",
      },
      503
    );
  }
});

router.all("/api/users/*", (request, env, ctx) =>
  usersRouter.fetch(request, env, ctx)
);

router.all("/api/songs/*", (request, env, ctx) =>
  songsRouter.fetch(request, env, ctx)
);

router.all("/api/playlists/*", (request, env, ctx) =>
  playlistsRouter.fetch(request, env, ctx)
);

router.all("/api/uploads/*", (request, env, ctx) =>
  uploadsRouter.fetch(request, env, ctx)
);

router.all("*", () =>
  json(
    {
      message: "Route not found",
    },
    404
  )
);

export default {
  async fetch(request, env, ctx) {
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders(request, env),
      });
    }

    try {
      const response = await router.fetch(request, env, ctx);

      return withCors(
        response || json({ message: "Route not found" }, 404),
        request,
        env
      );
    } catch (error) {
      console.error("Unhandled worker error:", error);

      return withCors(
        json(
          {
            message: "Unexpected server error",
          },
          500
        ),
        request,
        env
      );
    }
  },
};
