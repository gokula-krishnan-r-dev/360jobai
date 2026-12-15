import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
import { createRateLimiter, rateLimitResponse } from "../_shared/rateLimiter.ts";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405, headers: CORS_HEADERS });
  }

  // Rate limit: 5 registration attempts per IP per 15 minutes
  const limiter = createRateLimiter(req);
  if (!(await limiter.check("register", 5, 900))) {
    return rateLimitResponse(CORS_HEADERS);
  }

  let email: string, password: string, full_name: string, role: string;
  let phone: string | null, phone_country_code: string | null;
  let country_code: string | null, country_name: string | null;
  let state: string | null, city: string | null;
  try {
    const body = await req.json();
    email = body.email?.trim();
    password = body.password;
    full_name = body.full_name?.trim() || "";
    role = body.role === "employer" ? "employer" : "job_seeker";
    phone = body.phone?.trim() || null;
    phone_country_code = body.phone_country_code?.trim() || null;
    country_code = body.country_code?.trim() || null;
    country_name = body.country_name?.trim() || null;
    state = body.state?.trim() || null;
    city = body.city?.trim() || null;

    if (!email || !password) throw new Error("Missing email or password");
    if (password.length < 6) throw new Error("Password must be at least 6 characters");
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 400,
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // Create the auth user using admin API (bypasses email verification)
  const { data: userData, error: createError } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true, // skip email verification
    user_metadata: { full_name, role },
  });

  if (createError) {
    const alreadyExists = createError.message?.toLowerCase().includes("already") ||
      createError.message?.toLowerCase().includes("duplicate");
    return new Response(
      JSON.stringify({ error: alreadyExists ? "An account with this email already exists." : createError.message }),
      { status: 400, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
    );
  }

  const userId = userData.user?.id;
  if (!userId) {
    return new Response(JSON.stringify({ error: "Failed to create user" }), {
      status: 500,
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  }

  // Upsert the profile row with the chosen role, full_name, and contact/location.
  const { error: profileError } = await supabaseAdmin
    .from("profiles")
    .upsert(
      {
        id: userId,
        email,
        full_name,
        role,
        ...(phone          ? { phone }          : {}),
        ...(phone_country_code ? { phone_country_code } : {}),
        ...(country_code   ? { country_code }   : {}),
        ...(country_name   ? { country_name }   : {}),
        ...(state          ? { state }          : {}),
        ...(city           ? { city }           : {}),
      },
      { onConflict: "id" }
    );

  if (profileError) {
    console.error("Profile upsert failed:", profileError.message);
  }

  return new Response(JSON.stringify({ success: true, userId }), {
    status: 200,
    headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
  });
});
