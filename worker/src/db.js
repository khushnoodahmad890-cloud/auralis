import { neon } from "@neondatabase/serverless";

/**
 * Returns a Neon SQL tagged-template function bound to the request's
 * DATABASE_URL secret. We create one per request to stay compatible
 * with the Workers stateless model.
 *
 * Usage:
 *   const sql = getDb(env);
 *   const rows = await sql`SELECT * FROM songs`;
 */
export function getDb(env) {
  if (!env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured");
  }
  return neon(env.DATABASE_URL);
}
