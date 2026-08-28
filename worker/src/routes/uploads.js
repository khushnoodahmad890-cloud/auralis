import { Router } from "itty-router";
import { withAuth, json } from "../auth.js";

export const uploadsRouter = Router({ base: "/api/uploads" });

/**
 * Cloudflare Workers have no local filesystem.
 * For production file uploads use Cloudflare R2:
 *   1. Create an R2 bucket in your Cloudflare dashboard.
 *   2. Bind it in wrangler.toml: [[r2_buckets]] binding = "MEDIA" bucket_name = "auralis-media"
 *   3. Uncomment the R2 upload code below.
 *
 * Until then the client's "URL mode" (linking to an existing audio URL) works
 * without any server-side file handling — just skip the file upload step.
 */
uploadsRouter.post("/music", withAuth(async (request, env) => {
  // ── R2 upload (uncomment after binding MEDIA bucket) ─────────────────────
  // const form   = await request.formData();
  // const audio  = form.get("audio");
  // const cover  = form.get("cover");
  //
  // if (!audio) return json({ message: "Choose an audio file" }, 400);
  //
  // const audioKey = `music/${crypto.randomUUID()}.${audio.name.split(".").pop()}`;
  // await env.MEDIA.put(audioKey, audio.stream(), { httpMetadata: { contentType: audio.type } });
  //
  // let coverUrl = null;
  // if (cover) {
  //   const coverKey = `covers/${crypto.randomUUID()}.${cover.name.split(".").pop()}`;
  //   await env.MEDIA.put(coverKey, cover.stream(), { httpMetadata: { contentType: cover.type } });
  //   coverUrl = `/uploads/${coverKey}`;
  // }
  //
  // return json({ audio: `/uploads/${audioKey}`, cover: coverUrl }, 201);
  // ─────────────────────────────────────────────────────────────────────────

  return json(
    {
      message:
        "File upload requires Cloudflare R2. Use URL mode in the Auralis client to link an existing audio URL, or set up an R2 bucket (see worker/src/routes/uploads.js).",
    },
    501
  );
}));
