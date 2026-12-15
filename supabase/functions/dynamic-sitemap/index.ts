/**
 * dynamic-sitemap — Supabase Edge Function
 *
 * Live XML sitemap generator for 360JobAI. Serves real-time XML directly to
 * crawlers or returns a JSON summary for monitoring.
 *
 * GET /functions/v1/dynamic-sitemap?type=jobs        → XML: active job listings
 * GET /functions/v1/dynamic-sitemap?type=freelance    → XML: open freelance projects
 * GET /functions/v1/dynamic-sitemap?type=freelancers  → XML: public freelancer profiles
 * GET /functions/v1/dynamic-sitemap?type=all          → XML: all entity types combined
 * GET /functions/v1/dynamic-sitemap?type=index        → XML: sitemap index
 * GET /functions/v1/dynamic-sitemap                   → JSON: summary with URL counts
 *
 * Cached for 1 hour (Cache-Control: public, max-age=3600).
 * Uses SUPABASE_SERVICE_ROLE_KEY to bypass RLS.
 */

import { createClient } from "npm:@supabase/supabase-js@2";

const SITE_URL = "https://360jobai.com";
const PAGE_SIZE = 1000;
const MAX_ROWS = 50_000; // sitemap spec limit per file

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

const XML_HEADERS = {
  ...CORS_HEADERS,
  "Content-Type": "application/xml; charset=utf-8",
  "Cache-Control": "public, max-age=3600, s-maxage=3600",
};

const JSON_HEADERS = {
  ...CORS_HEADERS,
  "Content-Type": "application/json",
  "Cache-Control": "public, max-age=3600",
};

// ── Helpers ────────────────────────────────────────────────────────────────

function toDateStr(ts: string | null | undefined): string {
  if (!ts) return new Date().toISOString().slice(0, 10);
  return new Date(ts).toISOString().slice(0, 10);
}

function escXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function urlEntry(loc: string, lastmod: string, changefreq: string, priority: string): string {
  return [
    "  <url>",
    `    <loc>${escXml(loc)}</loc>`,
    `    <lastmod>${lastmod}</lastmod>`,
    `    <changefreq>${changefreq}</changefreq>`,
    `    <priority>${priority}</priority>`,
    "  </url>",
  ].join("\n");
}

function wrapUrlset(entries: string[], comment: string): string {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<!-- ${comment} -->`,
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    '        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"',
    '        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9',
    '                            http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">',
    "",
    ...entries,
    "",
    "</urlset>",
  ].join("\n");
}

// Paginated fetch — handles tables with more than PAGE_SIZE rows
async function fetchAll(
  supabase: ReturnType<typeof createClient>,
  table: string,
  select: string,
  filters: Array<[string, string]> = [],
  extraFilter?: (q: ReturnType<ReturnType<typeof createClient>["from"]>) => typeof q,
): Promise<Array<Record<string, string>>> {
  const rows: Array<Record<string, string>> = [];
  let offset = 0;
  while (rows.length < MAX_ROWS) {
    let q = supabase.from(table).select(select)
      .order("updated_at", { ascending: false })
      .range(offset, offset + PAGE_SIZE - 1);
    for (const [col, val] of filters) q = q.eq(col, val);
    if (extraFilter) q = extraFilter(q) as typeof q;
    const { data, error } = await q;
    if (error) throw new Error(`${table}: ${error.message}`);
    rows.push(...(data as Array<Record<string, string>>));
    if ((data?.length ?? 0) < PAGE_SIZE) break;
    offset += PAGE_SIZE;
  }
  return rows;
}

// ── Main handler ───────────────────────────────────────────────────────────

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS_HEADERS });
  if (req.method !== "GET") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: JSON_HEADERS });
  }

  const url = new URL(req.url);
  const type = url.searchParams.get("type") ?? "";
  const today = new Date().toISOString().slice(0, 10);

  // ── ?type=index — sitemap index XML ────────────────────────────────────
  if (type === "index") {
    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      `<!-- 360JobAI Sitemap Index — Generated: ${today} -->`,
      '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      `  <sitemap><loc>${SITE_URL}/sitemap-static.xml</loc><lastmod>${today}</lastmod></sitemap>`,
      `  <sitemap><loc>${SITE_URL}/sitemap-jobs.xml</loc><lastmod>${today}</lastmod></sitemap>`,
      `  <sitemap><loc>${SITE_URL}/sitemap-freelance.xml</loc><lastmod>${today}</lastmod></sitemap>`,
      `  <sitemap><loc>${SITE_URL}/sitemap-freelancers.xml</loc><lastmod>${today}</lastmod></sitemap>`,
      "</sitemapindex>",
    ].join("\n");
    return new Response(xml, { status: 200, headers: { ...XML_HEADERS, "X-Sitemap-Type": "index" } });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false } },
    );

    // ── ?type=jobs ──────────────────────────────────────────────────────
    if (type === "jobs") {
      const jobs = await fetchAll(supabase, "jobs", "id,updated_at", [["status", "active"]]);
      const xml = wrapUrlset(
        jobs.map(r => urlEntry(`${SITE_URL}/jobs/${r.id}`, toDateStr(r.updated_at), "weekly", "0.8")),
        `360JobAI Jobs Sitemap — ${jobs.length} active jobs — ${today}`,
      );
      return new Response(xml, { status: 200, headers: { ...XML_HEADERS, "X-Sitemap-Count": String(jobs.length) } });
    }

    // ── ?type=freelance ─────────────────────────────────────────────────
    if (type === "freelance") {
      const fps = await fetchAll(
        supabase, "freelance_projects", "id,updated_at",
        [["status", "open"]],
        q => q.gte("deadline", today),
      );
      const xml = wrapUrlset(
        fps.map(r => urlEntry(`${SITE_URL}/freelance/${r.id}`, toDateStr(r.updated_at), "weekly", "0.7")),
        `360JobAI Freelance Sitemap — ${fps.length} open projects — ${today}`,
      );
      return new Response(xml, { status: 200, headers: { ...XML_HEADERS, "X-Sitemap-Count": String(fps.length) } });
    }

    // ── ?type=freelancers ───────────────────────────────────────────────
    if (type === "freelancers") {
      const fls = await fetchAll(supabase, "profiles", "id,updated_at");
      const xml = wrapUrlset(
        fls.map(r => urlEntry(`${SITE_URL}/freelancer/${r.id}`, toDateStr(r.updated_at), "monthly", "0.6")),
        `360JobAI Freelancer Profiles Sitemap — ${fls.length} profiles — ${today}`,
      );
      return new Response(xml, { status: 200, headers: { ...XML_HEADERS, "X-Sitemap-Count": String(fls.length) } });
    }

    // ── ?type=all — combined XML (jobs + freelance + freelancers) ───────
    if (type === "all") {
      const [jobs, fps, fls] = await Promise.all([
        fetchAll(supabase, "jobs", "id,updated_at", [["status", "active"]]),
        fetchAll(supabase, "freelance_projects", "id,updated_at", [["status", "open"]], q => q.gte("deadline", today)),
        fetchAll(supabase, "profiles", "id,updated_at"),
      ]);
      const entries = [
        ...jobs.map(r => urlEntry(`${SITE_URL}/jobs/${r.id}`, toDateStr(r.updated_at), "weekly", "0.8")),
        ...fps.map(r => urlEntry(`${SITE_URL}/freelance/${r.id}`, toDateStr(r.updated_at), "weekly", "0.7")),
        ...fls.map(r => urlEntry(`${SITE_URL}/freelancer/${r.id}`, toDateStr(r.updated_at), "monthly", "0.6")),
      ];
      const total = entries.length;
      const xml = wrapUrlset(entries, `360JobAI Full Sitemap — ${total} URLs — ${today}`);
      return new Response(xml, { status: 200, headers: { ...XML_HEADERS, "X-Sitemap-Count": String(total) } });
    }

    // ── Default: JSON summary ───────────────────────────────────────────
    const [jobCount, fpCount, flCount] = await Promise.all([
      supabase.from("jobs").select("id", { count: "exact", head: true }).eq("status", "active"),
      supabase.from("freelance_projects").select("id", { count: "exact", head: true })
        .eq("status", "open").gte("deadline", today),
      supabase.from("profiles").select("id", { count: "exact", head: true }),
    ]);

    const summary = {
      generated: today,
      jobs: jobCount.count ?? 0,
      freelance_projects: fpCount.count ?? 0,
      freelancer_profiles: flCount.count ?? 0,
      total_entity_urls: (jobCount.count ?? 0) + (fpCount.count ?? 0) + (flCount.count ?? 0),
      endpoints: {
        jobs:        `${SITE_URL}/sitemap-jobs.xml`,
        freelance:   `${SITE_URL}/sitemap-freelance.xml`,
        freelancers: `${SITE_URL}/sitemap-freelancers.xml`,
        static:      `${SITE_URL}/sitemap-static.xml`,
        index:       `${SITE_URL}/sitemap.xml`,
        live_all:    `${req.url.split("?")[0]}?type=all`,
        live_jobs:   `${req.url.split("?")[0]}?type=jobs`,
      },
    };

    console.log("[dynamic-sitemap] summary:", JSON.stringify(summary));
    return new Response(JSON.stringify(summary, null, 2), {
      status: 200,
      headers: { ...JSON_HEADERS, "X-Sitemap-Total": String(summary.total_entity_urls) },
    });

  } catch (err) {
    console.error("[dynamic-sitemap] error:", err);
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: JSON_HEADERS,
    });
  }
});
