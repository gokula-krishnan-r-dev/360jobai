import { supabase } from '@/db/supabase';

// ── Types ─────────────────────────────────────────────────────────────────────

export type BoostPlan = 'basic' | 'premium' | 'spotlight';

export interface RmsCategory {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  description: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface RmsSkill {
  id: string;
  provider_id: string;
  category_id: string;
  title: string;
  description: string;
  experience_years: number;
  hourly_price: number | null;
  daily_price: number | null;
  project_price: number | null;
  location: string | null;
  is_online: boolean;
  is_offline: boolean;
  is_available_now: boolean;
  status: 'pending' | 'active' | 'draft' | 'paused' | 'rejected';
  rejection_reason: string | null;
  avg_rating: number;
  total_reviews: number;
  total_bookings: number;
  total_earnings: number;
  tags: string[];
  // Hero banner
  banner_url: string | null;
  // Boost fields
  is_boosted: boolean;
  boost_expires_at: string | null;
  boost_plan: BoostPlan | null;
  created_at: string;
  updated_at: string;
  // Joins
  rms_categories?: RmsCategory;
  profiles?: {
    id: string;
    full_name: string | null;
    avatar_url: string | null;
    location: string | null;
    bio: string | null;
  };
}

export interface RmsPortfolio {
  id: string;
  skill_id: string;
  provider_id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  project_url: string | null;
  created_at: string;
}

export interface RmsEnquiry {
  id: string;
  skill_id: string;
  provider_id: string;
  customer_id: string;
  message: string;
  budget: number | null;
  service_type: 'hourly' | 'daily' | 'project' | null;
  status: 'pending' | 'accepted' | 'rejected' | 'cancelled';
  created_at: string;
  updated_at: string;
  rms_skills?: Pick<RmsSkill, 'id' | 'title' | 'category_id'>;
  customer?: { full_name: string | null; avatar_url: string | null };
  provider?: { full_name: string | null; avatar_url: string | null };
}

export interface RmsBooking {
  id: string;
  enquiry_id: string | null;
  skill_id: string;
  provider_id: string;
  customer_id: string;
  service_type: 'hourly' | 'daily' | 'project';
  amount: number;
  scheduled_at: string | null;
  notes: string | null;
  status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
  completed_at: string | null;
  review_id: string | null;
  created_at: string;
  updated_at: string;
  rms_skills?: Pick<RmsSkill, 'id' | 'title'>;
  customer?: { full_name: string | null; avatar_url: string | null };
  provider?: { full_name: string | null; avatar_url: string | null };
}

export interface RmsReview {
  id: string;
  booking_id: string;
  skill_id: string;
  provider_id: string;
  customer_id: string;
  rating: number;
  review_text: string | null;
  created_at: string;
  customer?: { full_name: string | null; avatar_url: string | null };
}

export interface RmsNotification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  body: string;
  data: Record<string, unknown> | null;
  is_read: boolean;
  created_at: string;
}

// ── Filters ───────────────────────────────────────────────────────────────────

export interface SkillFilters {
  search?: string;
  category_id?: string;
  is_online?: boolean;
  is_offline?: boolean;
  is_available_now?: boolean;
  min_price?: number;
  max_price?: number;
  min_rating?: number;
  location?: string;
  page?: number;
  page_size?: number;
}

// ── Categories ────────────────────────────────────────────────────────────────

export async function getCategories(): Promise<RmsCategory[]> {
  const { data, error } = await supabase
    .from('rms_categories')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  if (error) throw error;
  return (data ?? []) as RmsCategory[];
}

// ── Skills (public marketplace) ───────────────────────────────────────────────

export async function getSkills(filters: SkillFilters = {}) {
  const {
    search, category_id, is_online, is_offline, is_available_now,
    min_price, max_price, min_rating, location,
    page = 1, page_size = 12,
  } = filters;

  // Narrow to card-only fields for list/search views.
  // Full detail (bio, tags, portfolio, etc.) is fetched in getSkillById() on profile open.
  const CARD_SELECT =
    `id,title,slug,category_id,hourly_price,daily_price,project_price,` +
    `avg_rating,total_reviews,total_bookings,is_available_now,is_online,is_offline,` +
    `is_boosted,boost_plan,provider_id,status,experience_years,` +
    `rms_categories(id,name,slug,icon),` +
    `profiles!provider_id(id,full_name,avatar_url,location)`;

  let q = supabase
    .from('rms_skills')
    .select(CARD_SELECT, { count: 'exact' })
    .eq('status', 'active')
    .order('avg_rating', { ascending: false })
    .range((page - 1) * page_size, page * page_size - 1);

  if (search) q = q.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
  if (category_id) q = q.eq('category_id', category_id);
  if (is_online === true)  q = q.eq('is_online', true);
  if (is_offline === true) q = q.eq('is_offline', true);
  if (is_available_now === true) q = q.eq('is_available_now', true);
  if (min_price != null) q = q.gte('hourly_price', min_price);
  if (max_price != null) q = q.lte('hourly_price', max_price);
  if (min_rating != null) q = q.gte('avg_rating', min_rating);
  if (location) q = q.ilike('location', `%${location}%`);

  const { data, error, count } = await q;
  if (error) throw error;
  return { skills: (data ?? []) as unknown as RmsSkill[], count: count ?? 0 };
}

export async function getSkillById(id: string): Promise<RmsSkill | null> {
  const { data, error } = await supabase
    .from('rms_skills')
    .select(
      `*, rms_categories(id,name,slug,icon),
       profiles!provider_id(id,full_name,avatar_url,location,bio)`,
    )
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data as RmsSkill | null;
}

export async function getProviderSkills(providerId: string): Promise<RmsSkill[]> {
  const { data, error } = await supabase
    .from('rms_skills')
    .select('*, rms_categories(id,name,slug)')
    .eq('provider_id', providerId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as RmsSkill[];
}

export async function getMySkills(): Promise<RmsSkill[]> {
  const { data, error } = await supabase
    .from('rms_skills')
    .select('*, rms_categories(id,name,slug)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as RmsSkill[];
}

export async function upsertSkill(skill: Partial<RmsSkill> & { category_id: string; title: string; description: string }): Promise<RmsSkill> {
  const { data, error } = await supabase
    .from('rms_skills')
    .upsert(skill, { onConflict: 'id' })
    .select()
    .single();
  if (error) throw error;
  return data as RmsSkill;
}

export async function deleteSkill(id: string): Promise<void> {
  const { error } = await supabase.from('rms_skills').delete().eq('id', id);
  if (error) throw error;
}

// ── Portfolio ─────────────────────────────────────────────────────────────────

export async function getPortfolioBySkill(skillId: string): Promise<RmsPortfolio[]> {
  const { data, error } = await supabase
    .from('rms_portfolios')
    .select('*')
    .eq('skill_id', skillId)
    .order('created_at');
  if (error) throw error;
  return (data ?? []) as RmsPortfolio[];
}

export async function upsertPortfolioItem(item: Partial<RmsPortfolio> & { skill_id: string; title: string }): Promise<RmsPortfolio> {
  const { data, error } = await supabase
    .from('rms_portfolios')
    .upsert(item, { onConflict: 'id' })
    .select()
    .single();
  if (error) throw error;
  return data as RmsPortfolio;
}

export async function deletePortfolioItem(id: string): Promise<void> {
  const { error } = await supabase.from('rms_portfolios').delete().eq('id', id);
  if (error) throw error;
}

// ── Enquiries ─────────────────────────────────────────────────────────────────

export async function getMyEnquiriesAsProvider() {
  const { data, error } = await supabase
    .from('rms_enquiries')
    .select(`*, rms_skills(id,title), profiles!customer_id(full_name,avatar_url)`)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as RmsEnquiry[];
}

export async function getMyEnquiriesAsCustomer() {
  const { data, error } = await supabase
    .from('rms_enquiries')
    .select(`*, rms_skills(id,title), profiles!provider_id(full_name,avatar_url)`)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as RmsEnquiry[];
}

export async function sendEnquiry(payload: {
  skill_id: string;
  provider_id: string;
  message: string;
  budget?: number;
  service_type?: 'hourly' | 'daily' | 'project';
}): Promise<RmsEnquiry> {
  const { data, error } = await supabase
    .from('rms_enquiries')
    .insert(payload)
    .select()
    .single();
  if (error) throw error;
  return data as RmsEnquiry;
}

export async function updateEnquiryStatus(id: string, status: RmsEnquiry['status']): Promise<void> {
  const { error } = await supabase.from('rms_enquiries').update({ status }).eq('id', id);
  if (error) throw error;
}

// ── Bookings ──────────────────────────────────────────────────────────────────

export async function getMyBookingsAsCustomer() {
  const { data, error } = await supabase
    .from('rms_bookings')
    .select(`*, rms_skills(id,title), profiles!provider_id(full_name,avatar_url)`)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as RmsBooking[];
}

export async function getMyBookingsAsProvider() {
  const { data, error } = await supabase
    .from('rms_bookings')
    .select(`*, rms_skills(id,title), profiles!customer_id(full_name,avatar_url)`)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as RmsBooking[];
}

export async function createBooking(payload: {
  skill_id: string;
  provider_id: string;
  service_type: 'hourly' | 'daily' | 'project';
  amount: number;
  enquiry_id?: string;
  scheduled_at?: string;
  notes?: string;
}): Promise<RmsBooking> {
  const { data, error } = await supabase
    .from('rms_bookings')
    .insert(payload)
    .select()
    .single();
  if (error) throw error;
  return data as RmsBooking;
}

export async function updateBookingStatus(id: string, status: RmsBooking['status']): Promise<void> {
  const patch: Record<string, unknown> = { status };
  if (status === 'completed') patch.completed_at = new Date().toISOString();
  const { error } = await supabase.from('rms_bookings').update(patch).eq('id', id);
  if (error) throw error;
}

// ── Reviews ───────────────────────────────────────────────────────────────────

export async function getReviewsBySkill(skillId: string): Promise<RmsReview[]> {
  const { data, error } = await supabase
    .from('rms_reviews')
    .select(`*, profiles!customer_id(full_name,avatar_url)`)
    .eq('skill_id', skillId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as RmsReview[];
}

export async function getMyReviewsAsProvider(): Promise<RmsReview[]> {
  const { data, error } = await supabase
    .from('rms_reviews')
    .select(`*, profiles!customer_id(full_name,avatar_url), rms_skills(title)`)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as RmsReview[];
}

export async function createReview(payload: {
  booking_id: string;
  skill_id: string;
  provider_id: string;
  rating: number;
  review_text?: string;
}): Promise<RmsReview> {
  const { data, error } = await supabase
    .from('rms_reviews')
    .insert(payload)
    .select()
    .single();
  if (error) throw error;
  return data as RmsReview;
}

/**
 * Returns the current user's completed booking for a skill (if any),
 * and whether they have already reviewed it.
 * Uses a SECURITY DEFINER RPC so it works regardless of RLS on rms_bookings.
 */
export async function getBookingForReview(
  skillId: string
): Promise<{ booking_id: string; already_reviewed: boolean } | null> {
  const { data, error } = await supabase
    .rpc('get_completed_booking_for_review', { p_skill_id: skillId });
  if (error) throw error;
  const rows = Array.isArray(data) ? data : [];
  return rows.length > 0 ? (rows[0] as { booking_id: string; already_reviewed: boolean }) : null;
}

// ── Notifications ─────────────────────────────────────────────────────────────

export async function getRmsNotifications(): Promise<RmsNotification[]> {
  const { data, error } = await supabase
    .from('rms_notifications')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) throw error;
  return (data ?? []) as RmsNotification[];
}

export async function markRmsNotificationRead(id: string): Promise<void> {
  const { error } = await supabase.from('rms_notifications').update({ is_read: true }).eq('id', id);
  if (error) throw error;
}

// ── Reports ───────────────────────────────────────────────────────────────────

export async function createReport(payload: {
  reported_id: string;
  skill_id?: string;
  reason: string;
  details?: string;
}): Promise<void> {
  const { error } = await supabase.from('rms_reports').insert(payload);
  if (error) throw error;
}

// ── Admin ─────────────────────────────────────────────────────────────────────

export async function adminGetAllSkills(page = 1, pageSize = 20) {
  const { data, error, count } = await supabase
    .from('rms_skills')
    .select(`*, rms_categories(name), profiles!provider_id(full_name,avatar_url)`, { count: 'exact' })
    .order('created_at', { ascending: false })
    .range((page - 1) * pageSize, page * pageSize - 1);
  if (error) throw error;
  return { skills: (data ?? []) as RmsSkill[], count: count ?? 0 };
}

export async function adminUpdateSkillStatus(id: string, status: RmsSkill['status'], reason?: string): Promise<void> {
  const patch: Record<string, unknown> = { status };
  if (reason) patch.rejection_reason = reason;
  const { error } = await supabase.from('rms_skills').update(patch).eq('id', id);
  if (error) throw error;
}

export async function adminGetReports(page = 1, pageSize = 20) {
  const { data, error, count } = await supabase
    .from('rms_reports')
    .select(`*, profiles!reporter_id(full_name), profiles!reported_id(full_name)`, { count: 'exact' })
    .order('created_at', { ascending: false })
    .range((page - 1) * pageSize, page * pageSize - 1);
  if (error) throw error;
  return { reports: data ?? [], count: count ?? 0 };
}

export async function adminGetBookings(page = 1, pageSize = 20) {
  const { data, error, count } = await supabase
    .from('rms_bookings')
    .select(`*, rms_skills(title), profiles!customer_id(full_name), profiles!provider_id(full_name)`, { count: 'exact' })
    .order('created_at', { ascending: false })
    .range((page - 1) * pageSize, page * pageSize - 1);
  if (error) throw error;
  return { bookings: (data ?? []) as RmsBooking[], count: count ?? 0 };
}

// ── Boosts ────────────────────────────────────────────────────────────────────

export interface BoostPlanConfig {
  id: BoostPlan;
  label: string;
  durationDays: number;
  description: string;
  badge: string;
  highlight: boolean;
}

export const BOOST_PLANS: BoostPlanConfig[] = [
  {
    id: 'basic',
    label: 'Basic Boost',
    durationDays: 7,
    description: 'Appear above non-boosted listings in search results for 7 days.',
    badge: '⚡ Boosted',
    highlight: false,
  },
  {
    id: 'premium',
    label: 'Premium Boost',
    durationDays: 14,
    description: 'Priority placement in search + highlighted card border for 14 days.',
    badge: '🔥 Hot',
    highlight: true,
  },
  {
    id: 'spotlight',
    label: 'Spotlight',
    durationDays: 30,
    description: 'Featured strip on homepage + top search placement + gold badge for 30 days.',
    badge: '⭐ Spotlight',
    highlight: true,
  },
];

export interface RmsBoost {
  id: string;
  skill_id: string;
  provider_id: string;
  plan: BoostPlan;
  duration_days: number;
  starts_at: string;
  expires_at: string;
  is_active: boolean;
  created_at: string;
}

/** Activate a boost for a skill owned by the current user */
export async function boostSkill(skillId: string, plan: BoostPlan): Promise<void> {
  const cfg = BOOST_PLANS.find(p => p.id === plan)!;
  const now = new Date();
  const expires = new Date(now.getTime() + cfg.durationDays * 24 * 60 * 60 * 1000);

  // Deactivate any existing active boost for this skill first
  await supabase
    .from('rms_boosts')
    .update({ is_active: false })
    .eq('skill_id', skillId)
    .eq('is_active', true);

  // Insert new boost record
  const { error: boostErr } = await supabase.from('rms_boosts').insert({
    skill_id: skillId,
    plan,
    duration_days: cfg.durationDays,
    expires_at: expires.toISOString(),
  });
  if (boostErr) throw boostErr;

  // Stamp boost flags onto the skill row
  const { error: skillErr } = await supabase
    .from('rms_skills')
    .update({
      is_boosted: true,
      boost_plan: plan,
      boost_expires_at: expires.toISOString(),
    })
    .eq('id', skillId);
  if (skillErr) throw skillErr;
}

/** Remove / cancel the active boost on a skill */
export async function cancelBoost(skillId: string): Promise<void> {
  await supabase
    .from('rms_boosts')
    .update({ is_active: false })
    .eq('skill_id', skillId)
    .eq('is_active', true);

  const { error } = await supabase
    .from('rms_skills')
    .update({ is_boosted: false, boost_plan: null, boost_expires_at: null })
    .eq('id', skillId);
  if (error) throw error;
}

/** Get active boost history for the current provider */
export async function getMyBoosts(): Promise<RmsBoost[]> {
  const { data, error } = await supabase
    .from('rms_boosts')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as RmsBoost[];
}

/** Fetch boosted (spotlight/premium) skills for the homepage featured strip */
export async function getBoostedSkills(limit = 6): Promise<RmsSkill[]> {
  const { data, error } = await supabase
    .from('rms_skills')
    .select(`*, rms_categories(id,name,slug,icon), profiles!provider_id(id,full_name,avatar_url,location,bio)`)
    .eq('status', 'active')
    .eq('is_boosted', true)
    .gt('boost_expires_at', new Date().toISOString())
    .order('boost_plan', { ascending: false }) // spotlight > premium > basic
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as RmsSkill[];
}

/** Admin: list all boosts */
export async function adminGetBoosts(page = 1, pageSize = 20) {
  const { data, error, count } = await supabase
    .from('rms_boosts')
    .select(
      `*, rms_skills(title), profiles!provider_id(full_name)`,
      { count: 'exact' },
    )
    .order('created_at', { ascending: false })
    .range((page - 1) * pageSize, page * pageSize - 1);
  if (error) throw error;
  return { boosts: (data ?? []) as (RmsBoost & { rms_skills?: { title: string }; profiles?: { full_name: string | null } })[], count: count ?? 0 };
}

/** Admin: force-cancel a boost */
export async function adminCancelBoost(boostId: string, skillId: string): Promise<void> {
  await supabase.from('rms_boosts').update({ is_active: false }).eq('id', boostId);
  await supabase
    .from('rms_skills')
    .update({ is_boosted: false, boost_plan: null, boost_expires_at: null })
    .eq('id', skillId);
}

// ── Boost ROI ─────────────────────────────────────────────────────────────────

export interface BoostRoiPoint {
  /** ISO date string (day bucket: YYYY-MM-DD) */
  date: string;
  enquiries: number;
  bookings: number;
  /** true when this day falls inside a boost window */
  boosted: boolean;
}

export interface BoostRoiSummary {
  /** Per-day time series covering all boosts + equal baseline window */
  series: BoostRoiPoint[];
  /** Avg enquiries/day during boost periods */
  avgEnquiriesBoosted: number;
  /** Avg enquiries/day outside boost periods */
  avgEnquiriesBaseline: number;
  /** Avg bookings/day during boost periods */
  avgBookingsBoosted: number;
  /** Avg bookings/day outside boost periods */
  avgBookingsBaseline: number;
  /** Whether the provider has any boosts at all */
  hasBoostData: boolean;
}

/**
 * Computes boost ROI for the current provider.
 * Pulls all their boosts + all their enquiries/bookings, then builds a daily
 * time-series with a `boosted` flag so the chart can colour the background.
 */
export async function getBoostRoiData(providerId: string): Promise<BoostRoiSummary> {
  // Fetch boosts, enquiries and bookings in parallel
  const [boostsRes, enquiriesRes, bookingsRes] = await Promise.all([
    supabase
      .from('rms_boosts')
      .select('starts_at, expires_at')
      .eq('provider_id', providerId)
      .order('starts_at'),
    supabase
      .from('rms_enquiries')
      .select('created_at')
      .eq('provider_id', providerId),
    supabase
      .from('rms_bookings')
      .select('created_at')
      .eq('provider_id', providerId),
  ]);

  if (boostsRes.error) throw boostsRes.error;
  if (enquiriesRes.error) throw enquiriesRes.error;
  if (bookingsRes.error) throw bookingsRes.error;

  const boosts  = boostsRes.data  as { starts_at: string; expires_at: string }[];
  const enquiries = enquiriesRes.data as { created_at: string }[];
  const bookings  = bookingsRes.data  as { created_at: string }[];

  if (boosts.length === 0) {
    return {
      series: [],
      avgEnquiriesBoosted: 0, avgEnquiriesBaseline: 0,
      avgBookingsBoosted: 0,  avgBookingsBaseline: 0,
      hasBoostData: false,
    };
  }

  // Build a date range: from the earliest boost start - 14 days to today
  const earliest = new Date(boosts[0].starts_at);
  earliest.setDate(earliest.getDate() - 14); // baseline window before first boost
  const rangeStart = earliest;
  const rangeEnd   = new Date(); // today

  // Build a set of boosted days for O(1) lookup
  const boostedDays = new Set<string>();
  boosts.forEach(b => {
    const s = new Date(b.starts_at);
    const e = new Date(b.expires_at);
    for (const d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) {
      boostedDays.add(d.toISOString().slice(0, 10));
    }
  });

  // Bucket enquiries and bookings by day
  const enqByDay:  Record<string, number> = {};
  const bookByDay: Record<string, number> = {};
  enquiries.forEach(e => {
    const k = e.created_at.slice(0, 10);
    enqByDay[k] = (enqByDay[k] ?? 0) + 1;
  });
  bookings.forEach(b => {
    const k = b.created_at.slice(0, 10);
    bookByDay[k] = (bookByDay[k] ?? 0) + 1;
  });

  // Build the series
  const series: BoostRoiPoint[] = [];
  for (const d = new Date(rangeStart); d <= rangeEnd; d.setDate(d.getDate() + 1)) {
    const key = d.toISOString().slice(0, 10);
    series.push({
      date: key,
      enquiries: enqByDay[key]  ?? 0,
      bookings:  bookByDay[key] ?? 0,
      boosted:   boostedDays.has(key),
    });
  }

  // Compute averages
  const boostedDays2  = series.filter(p => p.boosted);
  const baselineDays2 = series.filter(p => !p.boosted);
  const avg = (arr: BoostRoiPoint[], key: 'enquiries' | 'bookings') =>
    arr.length === 0 ? 0 : arr.reduce((s, p) => s + p[key], 0) / arr.length;

  return {
    series,
    avgEnquiriesBoosted:  avg(boostedDays2,  'enquiries'),
    avgEnquiriesBaseline: avg(baselineDays2, 'enquiries'),
    avgBookingsBoosted:   avg(boostedDays2,  'bookings'),
    avgBookingsBaseline:  avg(baselineDays2, 'bookings'),
    hasBoostData: true,
  };
}

// ── Earnings summary ──────────────────────────────────────────────────────────

export interface EarningsSummary {
  total: number;
  pending: number;
  completed_bookings: number;
  monthly: { month: string; amount: number }[];
}

export async function getEarningsSummary(providerId: string): Promise<EarningsSummary> {
  const { data, error } = await supabase
    .from('rms_bookings')
    .select('amount, status, completed_at, created_at')
    .eq('provider_id', providerId);
  if (error) throw error;

  const rows = (data ?? []) as { amount: number; status: string; created_at: string }[];
  const completed = rows.filter(r => r.status === 'completed');
  const pending   = rows.filter(r => r.status === 'confirmed' || r.status === 'in_progress');

  // Build monthly aggregation (last 6 months)
  const months: Record<string, number> = {};
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months[`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`] = 0;
  }
  completed.forEach(r => {
    const key = r.created_at.slice(0, 7);
    if (key in months) months[key] = (months[key] ?? 0) + r.amount;
  });

  return {
    total: completed.reduce((s, r) => s + r.amount, 0),
    pending: pending.reduce((s, r) => s + r.amount, 0),
    completed_bookings: completed.length,
    monthly: Object.entries(months).map(([month, amount]) => ({ month, amount })),
  };
}
