import { SignJWT, jwtVerify } from "jose";

function secret(env) {
  if (!env.JWT_SECRET) throw new Error("JWT_SECRET is not configured");
  return new TextEncoder().encode(env.JWT_SECRET);
}

export async function signToken(payload, env) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret(env));
}

export async function verifyToken(token, env) {
  const { payload } = await jwtVerify(token, secret(env));
  return payload;
}

/**
 * Middleware: extracts Bearer token, verifies it, attaches user to request.
 * Returns a 401 Response on failure, or calls next() on success.
 */
export function withAuth(handler) {
  return async (request, env, ctx) => {
    const auth = request.headers.get("Authorization") || "";
    const [scheme, token] = auth.split(" ");
    if (scheme !== "Bearer" || !token) {
      return json({ message: "Authentication required" }, 401);
    }
    try {
      request.user = await verifyToken(token, env);
    } catch {
      return json({ message: "Session is invalid or expired" }, 401);
    }
    return handler(request, env, ctx);
  };
}

// Re-export for convenience
export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
