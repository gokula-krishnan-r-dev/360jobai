/**
 * sitemap-notify — Supabase Edge Function
 *
 * Notifies search engines that the 360JobAI sitemaps have been updated.
 * Performs two actions in parallel:
 *
 *   1. Google Search Console (GSC) — submits/refreshes the sitemap index via
 *      the Webmasters v3 API using a Google service account JWT.
 *
 *   2. IndexNow — pings Bing and Yandex with the updated sitemap URLs so
 *      they crawl and index them immediately.
 *
 * ── Invocation ───────────────────────────────────────────────────────────
 *   POST /functions/v1/sitemap-notify
 *   Authorization: Bearer <service_role_key>
 *   Content-Type: application/json
 *   Body (optional):
 *     {
 *       "sitemaps": ["https://360jobai.com/sitemap.xml"],   // override list
 *       "urls":     ["https://360jobai.com/jobs/abc-123"]   // IndexNow URLs
 *     }
 *
 * ── Required Secrets ─────────────────────────────────────────────────────
 *   INDEXNOW_KEY             — UUID key (must match public/indexnow.txt)
 *   GSC_SERVICE_ACCOUNT_JSON — Google service account JSON (stringified)
 *
 * ── IndexNow key file ────────────────────────────────────────────────────
 *   public/indexnow.txt must contain exactly the INDEXNOW_KEY value.
 *   keyLocation = https://360jobai.com/indexnow.txt
 */

const SITE_URL = "https://360jobai.com";
const SITE_URL_ENCODED = encodeURIComponent(`${SITE_URL}/`);

const DEFAULT_SITEMAPS = [
  `${SITE_URL}/sitemap.xml`,
  `${SITE_URL}/sitemap-static.xml`,
  `${SITE_URL}/sitemap-jobs.xml`,
  `${SITE_URL}/sitemap-freelance.xml`,
  `${SITE_URL}/sitemap-freelancers.xml`,
];

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

// ── JWT helpers for Google OAuth2 ─────────────────────────────────────────

function base64url(data: ArrayBuffer | Uint8Array): string {
  const bytes = data instanceof ArrayBuffer ? new Uint8Array(data) : data;
  let str = "";
  for (const b of bytes) str += String.fromCharCode(b);
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
}

function encodeJson(obj: object): string {
  return base64url(new TextEncoder().encode(JSON.stringify(obj)));
}

/** Convert PEM private key string → CryptoKey for RS256 signing */
async function importPrivateKey(pem: string): Promise<CryptoKey> {
  // Strip PEM headers and decode base64
  const b64 = pem
    .replace(/-----BEGIN PRIVATE KEY-----/, "")
    .replace(/-----END PRIVATE KEY-----/, "")
    .replace(/\s+/g, "");
  const der = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  return crypto.subtle.importKey(
    "pkcs8",
    der.buffer,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
}

/** Create a signed JWT for Google service account OAuth2 */
async function createServiceAccountJwt(
  clientEmail: string,
  privateKey: string,
  scope: string,
): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = encodeJson({ alg: "RS256", typ: "JWT" });
  const payload = encodeJson({
    iss: clientEmail,
    scope,
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  });
  const signingInput = `${header}.${payload}`;
  const key = await importPrivateKey(privateKey);
  const sig = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    key,
    new TextEncoder().encode(signingInput),
  );
  return `${signingInput}.${base64url(sig)}`;
}

/** Exchange service account JWT for a Google access token */
async function getGoogleAccessToken(
  clientEmail: string,
  privateKey: string,
): Promise<string> {
  const jwt = await createServiceAccountJwt(
    clientEmail,
    privateKey,
    "https://www.googleapis.com/auth/webmasters",
  );
  const resp = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }),
  });
  const json = await resp.json() as { access_token?: string; error?: string };
  if (!resp.ok || !json.access_token) {
    throw new Error(`Google OAuth2 failed: ${json.error ?? resp.statusText}`);
  }
  return json.access_token;
}

// ── GSC sitemap submission ────────────────────────────────────────────────

async function submitSitemapToGSC(
  accessToken: string,
  sitemapUrl: string,
): Promise<{ url: string; ok: boolean; status: number }> {
  const feedpath = encodeURIComponent(sitemapUrl);
  const apiUrl =
    `https://www.googleapis.com/webmasters/v3/sites/${SITE_URL_ENCODED}/sitemaps/${feedpath}`;
  const resp = await fetch(apiUrl, {
    method: "PUT",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  return { url: sitemapUrl, ok: resp.ok, status: resp.status };
}

// ── IndexNow ping ─────────────────────────────────────────────────────────

interface IndexNowResult {
  engine: string;
  ok: boolean;
  status: number;
}

async function pingIndexNow(
  key: string,
  urlList: string[],
): Promise<IndexNowResult[]> {
  const body = JSON.stringify({
    host: "360jobai.com",
    key,
    keyLocation: `${SITE_URL}/indexnow.txt`,
    urlList,
  });

  const engines = [
    { name: "Bing", url: "https://www.bing.com/indexnow" },
    { name: "Yandex", url: "https://yandex.com/indexnow" },
    { name: "IndexNow", url: "https://api.indexnow.org/indexnow" },
  ];

  return Promise.all(
    engines.map(async ({ name, url }) => {
      try {
        const resp = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json; charset=utf-8" },
          body,
        });
        return { engine: name, ok: resp.status === 200 || resp.status === 202, status: resp.status };
      } catch (e) {
        console.warn(`[sitemap-notify] IndexNow ${name} error:`, e);
        return { engine: name, ok: false, status: 0 };
      }
    }),
  );
}

// ── Main handler ──────────────────────────────────────────────────────────

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "POST only" }), {
      status: 405,
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  }

  try {
    // Parse optional body overrides
    let sitemaps = DEFAULT_SITEMAPS;
    let urls: string[] = DEFAULT_SITEMAPS;
    try {
      const body = await req.json() as { sitemaps?: string[]; urls?: string[] };
      if (Array.isArray(body.sitemaps) && body.sitemaps.length > 0) sitemaps = body.sitemaps;
      if (Array.isArray(body.urls) && body.urls.length > 0) urls = body.urls;
    } catch {
      // No body or invalid JSON — use defaults
    }

    const indexNowKey = Deno.env.get("INDEXNOW_KEY");
    const gscJson = Deno.env.get("GSC_SERVICE_ACCOUNT_JSON");

    const results: Record<string, unknown> = {
      timestamp: new Date().toISOString(),
      sitemaps_submitted: [] as unknown[],
      indexnow: [] as unknown[],
      errors: [] as string[],
    };

    // ── 1. Google Search Console ──────────────────────────────────────────
    if (gscJson) {
      try {
        const sa = JSON.parse(gscJson) as { client_email: string; private_key: string };
        const token = await getGoogleAccessToken(sa.client_email, sa.private_key);
        const gscResults = await Promise.all(
          sitemaps.map(url => submitSitemapToGSC(token, url)),
        );
        results.sitemaps_submitted = gscResults;
        const failed = gscResults.filter(r => !r.ok);
        if (failed.length > 0) {
          (results.errors as string[]).push(
            `GSC failed for: ${failed.map(r => `${r.url} (${r.status})`).join(", ")}`,
          );
        }
        console.log("[sitemap-notify] GSC results:", JSON.stringify(gscResults));
      } catch (e) {
        const msg = `GSC error: ${(e as Error).message}`;
        (results.errors as string[]).push(msg);
        console.error("[sitemap-notify]", msg);
      }
    } else {
      results.gsc_skipped = "GSC_SERVICE_ACCOUNT_JSON not configured";
      console.warn("[sitemap-notify] GSC_SERVICE_ACCOUNT_JSON not set — skipping GSC submission");
    }

    // ── 2. IndexNow ───────────────────────────────────────────────────────
    if (indexNowKey) {
      try {
        // IndexNow allows max 10,000 URLs per request; send sitemap URLs only
        const indexNowUrls = urls.slice(0, 10_000);
        const indexNowResults = await pingIndexNow(indexNowKey, indexNowUrls);
        results.indexnow = indexNowResults;
        console.log("[sitemap-notify] IndexNow results:", JSON.stringify(indexNowResults));
      } catch (e) {
        const msg = `IndexNow error: ${(e as Error).message}`;
        (results.errors as string[]).push(msg);
        console.error("[sitemap-notify]", msg);
      }
    } else {
      results.indexnow_skipped = "INDEXNOW_KEY not configured";
      console.warn("[sitemap-notify] INDEXNOW_KEY not set — skipping IndexNow ping");
    }

    const hasErrors = (results.errors as string[]).length > 0;
    return new Response(JSON.stringify(results, null, 2), {
      status: hasErrors ? 207 : 200, // 207 Multi-Status when some succeeded + some failed
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("[sitemap-notify] fatal error:", err);
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  }
});
