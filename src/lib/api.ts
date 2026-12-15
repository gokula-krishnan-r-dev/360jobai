import { supabase } from '@/db/supabase';
import type { Application, Job, Profile, Resume } from '@/types/types';
import { slugify } from '@/lib/utils';

const PAGE_SIZE = 12;

// ---- Jobs ----

// Session-level cache for the default (no-filter, page 1) jobs list.
// TTL: 3 minutes — matches the Home.tsx polling interval.
// Subsequent page loads within the same session are instant (no network).
const _jobsCache: Map<string, { jobs: Job[]; count: number; ts: number }> = new Map();
const JOBS_CACHE_TTL = 3 * 60 * 1000; // 3 min in ms

function _jobsCacheKey(filters: JobFilters): string {
  return JSON.stringify(filters);
}

export function invalidateJobsCache() {
  _jobsCache.clear();
}

export interface JobFilters {
  search?: string;
  category?: string;
  location?: string;
  experience_level?: string;
  salary_min?: number;
  page?: number;
}

export async function getJobs(filters: JobFilters = {}) {
  const { search, category, location, experience_level, salary_min, page = 1 } = filters;

  // Return cached result if fresh (only cache unfiltered page-1 requests)
  const isDefaultQuery = !search && !category && !location && !experience_level && !salary_min && page === 1;
  if (isDefaultQuery) {
    const cacheKey = _jobsCacheKey(filters);
    const cached = _jobsCache.get(cacheKey);
    if (cached && Date.now() - cached.ts < JOBS_CACHE_TTL) {
      return { jobs: cached.jobs, count: cached.count };
    }
  }

  // Only show jobs posted within the last 90 days on the landing/browse page
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 90);

  // Narrow select to card-only fields — omits description, requirements, etc.
  // Full detail is fetched lazily by getJobById() when a user clicks a card.
  const CARD_SELECT =
    'id,title,slug,category,experience_level,location,salary_min,salary_max,' +
    'created_at,status,is_featured,' +
    'profiles!employer_id(id,full_name,company_name,avatar_url,location,company_website)';

  let query = supabase
    .from('jobs')
    .select(CARD_SELECT, { count: 'exact' })
    .eq('status', 'active')
    .gte('created_at', cutoff.toISOString())
    // Exclude obvious test/dummy/sample jobs from the live feed
    .not('title', 'ilike', '%test%')
    .not('title', 'ilike', '%dummy%')
    .not('title', 'ilike', '%sample%')
    .not('title', 'ilike', '%lorem%')
    .order('created_at', { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  if (search) query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
  if (category && category !== 'all') query = query.eq('category', category);
  if (location) query = query.ilike('location', `%${location}%`);
  if (experience_level && experience_level !== 'all') query = query.eq('experience_level', experience_level);
  if (salary_min) query = query.gte('salary_min', salary_min);

  const { data, error, count } = await query;
  if (error) throw error;
  const result = { jobs: Array.isArray(data) ? (data as unknown as Job[]) : [], count: count ?? 0 };
  // Store in session cache for default queries
  if (isDefaultQuery) {
    _jobsCache.set(_jobsCacheKey(filters), { ...result, ts: Date.now() });
  }
  return result;
}

export async function getJobById(idOrSlug: string) {
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);
  const query = supabase
    .from('jobs')
    .select('*, profiles!employer_id(id, full_name, company_name, avatar_url, location, company_description, company_website)');
  
  if (isUuid) {
    query.eq('id', idOrSlug);
  } else {
    query.eq('slug', idOrSlug);
  }

  const { data, error } = await query.maybeSingle();
  if (error) throw error;
  return data as Job | null;
}

/** Top-paying (highest salary_max) + recently posted jobs for landing page featured section */
export async function getFeaturedJobs(limit = 6) {
  const SELECT = '*, profiles!employer_id(id, full_name, company_name, avatar_url, location)';

  // Only feature jobs posted in the current month — keeps the landing page fresh
  const now = new Date();
  const cutoff = new Date(now.getFullYear(), now.getMonth(), 1);

  const [topRes, recentRes] = await Promise.all([
    supabase
      .from('jobs')
      .select(SELECT)
      .eq('status', 'active')
      .gte('created_at', cutoff.toISOString())
      .not('salary_max', 'is', null)
      .order('salary_max', { ascending: false })
      .limit(limit),
    supabase
      .from('jobs')
      .select(SELECT)
      .eq('status', 'active')
      .gte('created_at', cutoff.toISOString())
      .order('created_at', { ascending: false })
      .limit(limit),
  ]);

  if (topRes.error) throw topRes.error;
  if (recentRes.error) throw recentRes.error;

  return {
    topPaying: (topRes.data ?? []) as Job[],
    recent:    (recentRes.data ?? []) as Job[],
  };
}

export async function getEmployerJobs(employerId: string, page = 1) {
  const { data, error, count } = await supabase
    .from('jobs')
    .select('*', { count: 'exact' })
    .eq('employer_id', employerId)
    .order('created_at', { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (error) throw error;
  return { jobs: Array.isArray(data) ? (data as Job[]) : [], count: count ?? 0 };
}

export async function createJob(job: Partial<Job>) {
  const shortId = Math.random().toString(36).substring(2, 8);
  const titleSlug = job.title ? slugify(job.title) : 'job';
  const slug = `${titleSlug}-${shortId}`;
  
  const { data, error } = await supabase.from('jobs').insert({ ...job, slug }).select('id, slug').single();
  if (error) throw error;
  // Fire-and-forget: notify matching job alert subscribers AND company followers
  if (data?.id) {
    // Fire-and-forget: email alerts, push notifications, follower notifications
    supabase.functions
      .invoke('match-job-alerts', { body: { jobId: data.id } })
      .catch(() => { /* non-blocking */ });
    supabase.functions
      .invoke('job-push-alert', { body: { jobId: data.id, broadcast: true } })
      .catch(() => { /* non-blocking */ });
    supabase.functions
      .invoke('notify-followers', { body: { jobId: data.id } })
      .catch(() => { /* non-blocking */ });
  }
}

export async function updateJob(id: string, updates: Partial<Job>) {
  const { error } = await supabase.from('jobs').update(updates).eq('id', id);
  if (error) throw error;
}

export async function deleteJob(id: string) {
  const { error } = await supabase.from('jobs').delete().eq('id', id);
  if (error) throw error;
}

// ---- Profiles ----

export async function getFreelancerPublicProfile(userId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  return data as import('@/types/types').Profile | null;
}

export async function getFreelancerPublicBids(userId: string) {
  const { data, error } = await supabase
    .from('freelance_bids')
    .select('*, freelance_projects!project_id(id, title, budget_min, budget_max, category, status)')
    .eq('freelancer_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as import('@/types/types').FreelanceBid[];
}

export async function getPortfolioItems(userId: string) {
  const { data, error } = await supabase
    .from('portfolio_items')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as import('@/types/types').PortfolioItem[];
}

export async function upsertPortfolioItem(item: Omit<import('@/types/types').PortfolioItem, 'created_at'>) {
  const { error } = await supabase
    .from('portfolio_items')
    .upsert(item, { onConflict: 'id' });
  if (error) throw error;
}

export async function deletePortfolioItem(id: string) {
  const { error } = await supabase.from('portfolio_items').delete().eq('id', id);
  if (error) throw error;
}

export async function getProfile(userId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  return data as Profile | null;
}

export async function updateProfile(userId: string, updates: Partial<Profile>) {
  const { error } = await supabase.from('profiles').update(updates).eq('id', userId);
  if (error) throw error;
}

// ---- Resumes ----

export async function getMyResume(userId: string) {
  const { data, error } = await supabase
    .from('resumes')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data as Resume | null;
}

export async function getResumeById(resumeId: string) {
  const { data, error } = await supabase
    .from('resumes')
    .select('*')
    .eq('id', resumeId)
    .maybeSingle();
  if (error) throw error;
  return data as Resume | null;
}

export async function upsertResume(resume: Partial<Resume>) {
  if (resume.id) {
    const { error } = await supabase.from('resumes').update(resume).eq('id', resume.id);
    if (error) throw error;
  } else {
    const { error } = await supabase.from('resumes').insert(resume);
    if (error) throw error;
  }
}

// ---- Applications ----

export async function applyToJob(jobId: string, resumeId: string | null, coverLetter: string, applicantId: string) {
  const { error } = await supabase.from('applications').insert({
    job_id: jobId,
    resume_id: resumeId || null,
    cover_letter: coverLetter || null,
  });
  if (error) throw error;

  // Fire-and-forget: notify employer by email (non-blocking, never throws)
  supabase.functions
    .invoke('notify-employer', { body: { jobId, applicantId } })
    .catch(() => { /* non-blocking */ });
}

export async function getMyApplications(userId: string, page = 1) {
  const { data, error, count } = await supabase
    .from('applications')
    .select(
      '*, jobs!job_id(id, slug, title, location, category, salary_min, salary_max, profiles!employer_id(company_name))',
      { count: 'exact' }
    )
    .eq('applicant_id', userId)
    .order('created_at', { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (error) throw error;
  return { applications: Array.isArray(data) ? (data as Application[]) : [], count: count ?? 0 };
}

export async function withdrawApplication(id: string) {
  const { error } = await supabase.from('applications').update({ status: 'withdrawn' }).eq('id', id);
  if (error) throw error;
}

export async function getJobApplications(jobId: string) {
  const { data, error } = await supabase
    .from('applications')
    .select('*, profiles!applicant_id(id, full_name, email, avatar_url, skills, experience_years)')
    .eq('job_id', jobId)
    .order('created_at', { ascending: false })
    .limit(50); // 50 is ample for the employer review UI; 100 was wasteful
  if (error) throw error;
  return Array.isArray(data) ? (data as Application[]) : [];
}

export async function updateApplicationStatus(id: string, status: Application['status']) {
  const { error } = await supabase.from('applications').update({ status }).eq('id', id);
  if (error) throw error;

  // Fire-and-forget: notify the seeker on shortlisted / rejected (non-blocking)
  if (status === 'shortlisted' || status === 'rejected') {
    supabase.functions
      .invoke('notify-applicant', { body: { applicationId: id, newStatus: status } })
      .catch(() => { /* non-blocking */ });
  }
}

export async function checkAlreadyApplied(jobId: string, userId: string) {
  const { data } = await supabase
    .from('applications')
    .select('id')
    .eq('job_id', jobId)
    .eq('applicant_id', userId)
    .maybeSingle();
  return !!data;
}

// ---- Saved Jobs ----

export async function saveJob(jobId: string) {
  const { error } = await supabase.from('saved_jobs').insert({ job_id: jobId });
  if (error) throw error;
}

export async function unsaveJob(jobId: string) {
  const { error } = await supabase.from('saved_jobs').delete().eq('job_id', jobId);
  if (error) throw error;
}

export async function getSavedJobs(userId: string) {
  const { data, error } = await supabase
    .from('saved_jobs')
    .select('id, created_at, job_id, jobs!job_id(*, profiles!employer_id(id, company_name, avatar_url))')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function getSavedJobIds(userId: string): Promise<Set<string>> {
  const { data, error } = await supabase
    .from('saved_jobs')
    .select('job_id')
    .eq('user_id', userId);
  if (error) throw error;
  return new Set((data ?? []).map((r: { job_id: string }) => r.job_id));
}

// ---- Saved Freelance Projects ----

export async function saveFreelanceProject(projectId: string) {
  const { error } = await supabase.from('saved_freelance_projects').insert({ project_id: projectId });
  if (error) throw error;
}

export async function unsaveFreelanceProject(projectId: string) {
  const { error } = await supabase
    .from('saved_freelance_projects')
    .delete()
    .eq('project_id', projectId);
  if (error) throw error;
}

export async function getSavedFreelanceProjectIds(userId: string): Promise<Set<string>> {
  const { data, error } = await supabase
    .from('saved_freelance_projects')
    .select('project_id')
    .eq('user_id', userId);
  if (error) throw error;
  return new Set((data ?? []).map((r: { project_id: string }) => r.project_id));
}

export async function getSavedFreelanceProjects(userId: string) {
  const { data, error } = await supabase
    .from('saved_freelance_projects')
    .select('id, created_at, project_id, freelance_projects(*, profiles!client_id(id, full_name, company_name, avatar_url))')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

// ---- Job Alerts ----

export interface JobAlert {
  id: string;
  user_id: string;
  keywords: string[];
  category: string | null;
  frequency: 'instant' | 'daily';
  active: boolean;
  last_sent_at: string | null;
  created_at: string;
}

export async function getMyAlerts(userId: string): Promise<JobAlert[]> {
  const { data, error } = await supabase
    .from('job_alerts')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as JobAlert[];
}

export async function createAlert(
  alert: Pick<JobAlert, 'user_id' | 'keywords' | 'category' | 'frequency'>,
): Promise<JobAlert> {
  const { data, error } = await supabase
    .from('job_alerts')
    .insert({ ...alert, active: true })
    .select()
    .single();
  if (error) throw error;
  return data as JobAlert;
}

export async function updateAlert(id: string, updates: Partial<Pick<JobAlert, 'active' | 'keywords' | 'category' | 'frequency'>>): Promise<void> {
  const { error } = await supabase.from('job_alerts').update(updates).eq('id', id);
  if (error) throw error;
}

export async function deleteAlert(id: string): Promise<void> {
  const { error } = await supabase.from('job_alerts').delete().eq('id', id);
  if (error) throw error;
}

// ---- Interview Slots ----

export interface InterviewSlot {
  id: string;
  employer_id: string;
  job_id: string;
  start_time: string;
  end_time: string;
  notes: string | null;
  created_at: string;
  interview_bookings?: InterviewBooking[];
}

export interface InterviewBooking {
  id: string;
  slot_id: string;
  application_id: string;
  applicant_id: string;
  status: 'confirmed' | 'cancelled';
  seeker_notes: string | null;
  created_at: string;
  profiles?: { full_name: string | null; email: string };
}

export async function getSlotsByJob(jobId: string): Promise<InterviewSlot[]> {
  const { data, error } = await supabase
    .from('interview_slots')
    .select('*, interview_bookings(id, applicant_id, status, seeker_notes, profiles!applicant_id(full_name, email))')
    .eq('job_id', jobId)
    .order('start_time', { ascending: true });
  if (error) throw error;
  return (data ?? []) as InterviewSlot[];
}

export async function createSlot(
  jobId: string,
  startTime: string,
  endTime: string,
  notes?: string,
): Promise<InterviewSlot> {
  const { data, error } = await supabase
    .from('interview_slots')
    .insert({ job_id: jobId, start_time: startTime, end_time: endTime, notes: notes || null })
    .select()
    .single();
  if (error) throw error;
  return data as InterviewSlot;
}

export async function deleteSlot(slotId: string): Promise<void> {
  const { error } = await supabase.from('interview_slots').delete().eq('id', slotId);
  if (error) throw error;
}

export async function getAvailableSlots(jobId: string): Promise<InterviewSlot[]> {
  // Slots with no confirmed booking
  const { data, error } = await supabase
    .from('interview_slots')
    .select('*, interview_bookings(id, status)')
    .eq('job_id', jobId)
    .order('start_time', { ascending: true });
  if (error) throw error;
  return ((data ?? []) as InterviewSlot[]).filter(
    s => !s.interview_bookings?.some(b => b.status === 'confirmed'),
  );
}

export async function getMyBookingForApplication(applicationId: string): Promise<InterviewBooking | null> {
  const { data } = await supabase
    .from('interview_bookings')
    .select('*, interview_slots!slot_id(start_time, end_time, notes)')
    .eq('application_id', applicationId)
    .maybeSingle();
  return (data as InterviewBooking | null) ?? null;
}

export async function bookSlot(
  slotId: string,
  applicationId: string,
  seekerNotes?: string,
): Promise<InterviewBooking> {
  const { data, error } = await supabase
    .from('interview_bookings')
    .insert({ slot_id: slotId, application_id: applicationId, seeker_notes: seekerNotes || null })
    .select()
    .single();
  if (error) throw error;
  // Fire-and-forget confirmation emails
  supabase.functions
    .invoke('notify-interview', { body: { bookingId: (data as InterviewBooking).id } })
    .catch(() => { /* non-blocking */ });
  return data as InterviewBooking;
}

export async function cancelBooking(bookingId: string): Promise<void> {
  const { error } = await supabase
    .from('interview_bookings')
    .update({ status: 'cancelled' })
    .eq('id', bookingId);
  if (error) throw error;
}

// ---- Chat Messages ----

// ---- Referral System ----

export interface ReferralConversionItem {
  created_at: string;
  job_title: string | null;
}

export interface ReferralStats {
  totalClicks: number;
  totalSignups: number;
  totalApplications: number;
  recentConversions: ReferralConversionItem[];
}

/** Returns all jobs browsable by a seeker (active only, lightweight) */
export async function getMyJobs(seekerUserId: string): Promise<Job[]> {
  // Seekers don't own jobs — return recent active jobs they can reference in referral links
  const { data, error } = await supabase
    .from('jobs')
    .select('id, slug, title, category, location')
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(20); // Referral link picker only shows a few; 50 was over-fetching
  if (error) throw error;
  // suppress unused param lint warning
  void seekerUserId;
  return (data ?? []) as Job[];
}

/** Get or auto-create a unique referral code for the seeker */
export async function getOrCreateReferralCode(userId: string): Promise<string> {
  const { data: existing } = await supabase
    .from('referral_codes')
    .select('code')
    .eq('user_id', userId)
    .maybeSingle();
  if (existing?.code) return existing.code;

  // Generate a short unique code: 8 char alphanumeric
  const code = Math.random().toString(36).slice(2, 6).toUpperCase() +
    Math.random().toString(36).slice(2, 6).toUpperCase();
  const { data, error } = await supabase
    .from('referral_codes')
    .insert({ user_id: userId, code })
    .select('code')
    .single();
  if (error) throw error;
  return data.code as string;
}

/** Track a click when someone visits a referral link */
export async function trackReferralClick(code: string, jobId?: string): Promise<void> {
  await supabase.from('referral_clicks').insert({ referral_code: code, job_id: jobId ?? null });
}

/** Record a conversion when a referred user signs up + applies */
export async function trackReferralConversion(
  code: string,
  referredUserId: string,
  jobId?: string,
): Promise<void> {
  await supabase.from('referral_conversions').insert({
    referral_code: code,
    referred_user_id: referredUserId,
    job_id: jobId ?? null,
  });
}

/** Aggregate stats for the referral dashboard */
export async function getReferralStats(userId: string): Promise<ReferralStats> {
  const { data: codeRow } = await supabase
    .from('referral_codes')
    .select('code')
    .eq('user_id', userId)
    .maybeSingle();

  if (!codeRow?.code) {
    return { totalClicks: 0, totalSignups: 0, totalApplications: 0, recentConversions: [] };
  }
  const code = codeRow.code as string;

  const [clicksRes, conversionsRes] = await Promise.all([
    supabase.from('referral_clicks').select('id', { count: 'exact', head: true }).eq('referral_code', code),
    supabase
      .from('referral_conversions')
      .select('id, created_at, job_id, jobs!job_id(title)', { count: 'exact' })
      .eq('referral_code', code)
      .order('created_at', { ascending: false })
      .limit(20),
  ]);

  const totalClicks = clicksRes.count ?? 0;
  const totalApplications = conversionsRes.count ?? 0;

  // Count distinct referred users as signups
  const { count: signupCount } = await supabase
    .from('referral_conversions')
    .select('referred_user_id', { count: 'exact', head: true })
    .eq('referral_code', code);

  const recentConversions: ReferralConversionItem[] = (conversionsRes.data ?? []).map((r: any) => ({
    created_at: r.created_at,
    job_title: r.jobs?.title ?? null,
  }));

  return {
    totalClicks,
    totalSignups: signupCount ?? 0,
    totalApplications,
    recentConversions,
  };
}

/** Monthly referral leaderboard entry */
export interface LeaderboardEntry {
  rank: number;
  user_id: string;
  display_name: string;
  avatar_url: string | null;
  total_clicks: number;
  total_apps: number;
}

/** Fetch monthly referral leaderboard via SECURITY DEFINER RPC */
export async function getLeaderboard(limit = 20): Promise<LeaderboardEntry[]> {
  const { data, error } = await supabase.rpc('get_monthly_referral_leaderboard', { limit_rows: limit });
  if (error) throw error;
  return (data ?? []) as LeaderboardEntry[];
}

export async function getChatHistory(userId: string) {
  const { data, error } = await supabase
    .from('chat_messages')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true })
    .limit(50); // Load last 50 messages — sufficient context; 100 bloated initial payload
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function saveChatMessage(userId: string, role: 'user' | 'assistant', content: string) {
  const { error } = await supabase.from('chat_messages').insert({ user_id: userId, role, content });
  if (error) throw error;
}

// ---- Contact ----

export async function submitContact(name: string, email: string, subject: string, message: string) {
  const { error } = await supabase.from('contact_messages').insert({ name, email, subject, message });
  if (error) throw error;
}

// ---- AI Match Cache ----

export interface CachedMatchData {
  results: AIMatchResult[];
  analyzed_at: string;
}

export async function getAIMatchCache(userId: string): Promise<CachedMatchData | null> {
  const { data, error } = await supabase
    .from('ai_match_cache')
    .select('results, analyzed_at')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return { results: data.results as AIMatchResult[], analyzed_at: data.analyzed_at };
}

export async function saveAIMatchCache(userId: string, results: AIMatchResult[]): Promise<void> {
  const { error } = await supabase
    .from('ai_match_cache')
    .upsert({ user_id: userId, results, analyzed_at: new Date().toISOString() }, { onConflict: 'user_id' });
  if (error) throw error;
}

export interface AIMatchResult {
  job_id: string;
  score: number;
  reason: string;
  highlights: string[];
}

export async function getSingleJobAIMatch(
  profile: Profile,
  resume: Resume | null,
  job: Job,
  onResult?: (r: AIMatchResult) => void
): Promise<AIMatchResult> {
  const results = await getAIJobMatches(profile, resume, [job], onResult);
  if (!results.length) throw new Error('No result returned');
  return results[0];
}

export async function getAIJobMatches(
  profile: Profile,
  resume: Resume | null,
  jobs: Job[],
  onResult?: (r: AIMatchResult) => void
): Promise<AIMatchResult[]> {
  const { data: { session } } = await supabase.auth.getSession();
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

  const body = {
    profile: {
      full_name: profile.full_name,
      skills: profile.skills ?? [],
      experience_years: profile.experience_years ?? 0,
      desired_role: profile.desired_role,
      desired_salary_min: profile.desired_salary_min,
      desired_salary_max: profile.desired_salary_max,
      location: profile.location,
      bio: profile.bio,
    },
    resume: resume
      ? {
          title: resume.title,
          summary: resume.summary,
          skills: resume.skills ?? [],
          work_experience: resume.work_experience ?? [],
          education: resume.education ?? [],
          certifications: resume.certifications ?? [],
        }
      : null,
    jobs: jobs.map(j => ({
      id: j.id,
      title: j.title,
      description: j.description,
      requirements: j.requirements,
      category: j.category,
      experience_level: j.experience_level,
      location: j.location,
      salary_min: j.salary_min,
      salary_max: j.salary_max,
    })),
  };

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'apikey': supabaseAnonKey,
  };
  if (session?.access_token) headers['Authorization'] = `Bearer ${session.access_token}`;

  const res = await fetch(`${supabaseUrl}/functions/v1/ai-job-match`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });

  if (!res.ok || !res.body) {
    const text = await res.text().catch(() => '');
    throw new Error(`AI match failed: ${res.status} ${text.slice(0, 200)}`);
  }

  const results: AIMatchResult[] = [];
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      if (!line.startsWith('data: ')) continue;
      const payload = line.slice(6).trim();
      if (payload === '[DONE]') continue;
      try {
        const result: AIMatchResult = JSON.parse(payload);
        if (result.job_id) {
          results.push(result);
          onResult?.(result);
        }
      } catch { /* partial frame — skip */ }
    }
  }

  // Sort by descending score before returning
  results.sort((a, b) => b.score - a.score);
  return results;
}

// ---- Company Profiles ----

export async function getCompanyProfile(employerId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, company_name, company_website, company_description, avatar_url, banner_url, location, employee_count, founded_year, created_at')
    .eq('id', employerId)
    .eq('role', 'employer')
    .maybeSingle();
  if (error) throw error;
  return data as (Pick<Profile, 'id' | 'full_name' | 'company_name' | 'company_website' | 'company_description' | 'avatar_url' | 'banner_url' | 'location' | 'employee_count' | 'founded_year' | 'created_at'>) | null;
}

export async function getCompanyJobs(employerId: string, page = 1) {
  const { data, error, count } = await supabase
    .from('jobs')
    .select('*, profiles!employer_id(id, company_name, avatar_url, location)', { count: 'exact' })
    .eq('employer_id', employerId)
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (error) throw error;
  return { jobs: (data ?? []) as Job[], count: count ?? 0 };
}

// ---- Company Follows ----

export async function followCompany(employerId: string) {
  const { error } = await supabase.from('company_follows').insert({ employer_id: employerId });
  if (error) throw error;
}

export async function unfollowCompany(employerId: string) {
  const { error } = await supabase.from('company_follows').delete().eq('employer_id', employerId);
  if (error) throw error;
}

export async function getFollowedCompanyIds(): Promise<Set<string>> {
  const { data, error } = await supabase
    .from('company_follows')
    .select('employer_id')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return new Set((data ?? []).map((r: { employer_id: string }) => r.employer_id));
}

export interface FollowedCompany {
  id: string;
  company_name: string | null;
  full_name: string | null;
  avatar_url: string | null;
  location: string | null;
  company_description: string | null;
  company_website: string | null;
  employee_count: number | null;
  founded_year: number | null;
  followed_at: string;
  open_jobs_count: number;
}

export async function getFollowedCompanies(): Promise<FollowedCompany[]> {
  const { data, error } = await supabase
    .from('company_follows')
    .select('employer_id, created_at, profiles!employer_id(id, company_name, full_name, avatar_url, location, company_description, company_website, employee_count, founded_year)')
    .order('created_at', { ascending: false });
  if (error) throw error;

  const rows = ((data ?? []) as unknown) as Array<{
    employer_id: string;
    created_at: string;
    profiles: Omit<FollowedCompany, 'followed_at' | 'open_jobs_count'> | null;
  }>;

  // Fetch open job counts for all followed companies in one query
  const employerIds = rows.map(r => r.employer_id);
  if (!employerIds.length) return [];

  const { data: jobCounts } = await supabase
    .from('jobs')
    .select('employer_id')
    .eq('status', 'active')
    .in('employer_id', employerIds);

  const countMap = new Map<string, number>();
  for (const j of (jobCounts ?? [])) {
    countMap.set(j.employer_id, (countMap.get(j.employer_id) ?? 0) + 1);
  }

  return rows.map(r => ({
    id: r.employer_id,
    company_name: r.profiles?.company_name ?? null,
    full_name: r.profiles?.full_name ?? null,
    avatar_url: r.profiles?.avatar_url ?? null,
    location: r.profiles?.location ?? null,
    company_description: r.profiles?.company_description ?? null,
    company_website: r.profiles?.company_website ?? null,
    employee_count: r.profiles?.employee_count ?? null,
    founded_year: r.profiles?.founded_year ?? null,
    followed_at: r.created_at,
    open_jobs_count: countMap.get(r.employer_id) ?? 0,
  }));
}

export async function getFollowedCompaniesFeed(limit = 20): Promise<Job[]> {
  // Get followed employer ids
  const { data: follows, error: fErr } = await supabase
    .from('company_follows')
    .select('employer_id');
  if (fErr) throw fErr;
  const ids = (follows ?? []).map((r: { employer_id: string }) => r.employer_id);
  if (!ids.length) return [];

  const { data, error } = await supabase
    .from('jobs')
    .select('*, profiles!employer_id(id, company_name, avatar_url, location)')
    .eq('status', 'active')
    .in('employer_id', ids)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as Job[];
}

// ── Freelance Projects ─────────────────────────────────────────────────────────

const FP_PAGE_SIZE = 12;

export async function getLiveBiddingJobs(limit = 8) {
  const nowISO = new Date().toISOString();
  const { data, error } = await supabase
    .from('freelance_projects_with_bid_count' as 'freelance_projects')
    .select('*')
    .eq('status', 'open')
    .or(`expires_at.is.null,expires_at.gte.${nowISO}`)
    .order('expires_at', { ascending: true })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as import('@/types/types').FreelanceProject[];
}

export async function getFreelanceProjects(opts: {
  page?: number;
  pageSize?: number;
  category?: string;
  budgetMin?: number;
  budgetMax?: number;
  skill?: string;
  status?: string;
  search?: string;
  sortBy?: 'newest' | 'oldest' | 'budget_high' | 'budget_low' | 'fewest_bids' | 'best_odds';
} = {}) {
  const { page = 1, pageSize = FP_PAGE_SIZE, category, budgetMin, budgetMax, skill, status = 'open', search, sortBy = 'newest' } = opts;

  // Show projects posted within the last 365 days to ensure full data visibility
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 365);

  // Always use the view — it has pre-computed bid_count and avoids the
  // embedded-aggregate RLS issue that caused 0-result responses.
  let q = supabase
    .from('freelance_projects_with_bid_count' as 'freelance_projects')
    .select('*', { count: 'exact' });

  if (status) q = q.eq('status', status);
  q = q.gte('created_at', cutoff.toISOString());
  // Exclude projects whose bid window has closed
  const nowISO = new Date().toISOString();
  q = (q as ReturnType<typeof q.or>).or(`expires_at.is.null,expires_at.gte.${nowISO}`);
  if (category) q = q.eq('category', category);
  if (budgetMin) q = q.gte('budget_max', budgetMin);
  if (budgetMax) q = q.lte('budget_min', budgetMax);
  if (skill) q = q.contains('required_skills', [skill]);
  if (search) q = q.or(`title.ilike.%${search}%,description.ilike.%${search}%`);

  // Apply sort
  if (sortBy === 'best_odds') {
    q = (q as ReturnType<typeof q.order>)
      .order('bid_count', { ascending: true })
      .order('budget_max', { ascending: false });
  } else if (sortBy === 'fewest_bids') {
    q = q.order('bid_count', { ascending: true });
  } else if (sortBy === 'oldest') {
    q = q.order('created_at', { ascending: true });
  } else if (sortBy === 'budget_high') {
    q = q.order('budget_max', { ascending: false });
  } else if (sortBy === 'budget_low') {
    q = q.order('budget_min', { ascending: true });
  } else {
    // newest (default)
    q = q.order('created_at', { ascending: false });
  }

  q = q.range((page - 1) * pageSize, page * pageSize - 1);

  const { data, error, count } = await q;
  if (error) throw error;

  const projects = (data as unknown as Record<string, unknown>[]).map(row => ({
    ...row,
    profiles: row.profiles,
  })) as unknown as import('@/types/types').FreelanceProject[];

  return { projects, count: count ?? 0 };
}

export async function getFreelanceProjectStats() {
  const [openRes, totalRes] = await Promise.all([
    supabase.from('freelance_projects').select('id', { count: 'exact', head: true }).eq('status', 'open'),
    supabase.from('freelance_projects').select('id', { count: 'exact', head: true }),
  ]);
  return { open: openRes.count ?? 0, total: totalRes.count ?? 0 };
}

export async function getFreelanceProject(id: string) {
  const { data, error } = await supabase
    .from('freelance_projects_with_bid_count' as 'freelance_projects')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data as import('@/types/types').FreelanceProject | null;
}

// ── App Settings helpers ───────────────────────────────────────────────────
export interface AppSetting {
  key: string;
  value: unknown;
  label: string;
  description: string | null;
  updated_at: string;
}

export async function getAppSettings(): Promise<AppSetting[]> {
  const { data, error } = await supabase
    .from('app_settings')
    .select('*')
    .order('key', { ascending: true });
  if (error) throw error;
  return (data ?? []) as AppSetting[];
}

export async function upsertAppSetting(key: string, value: unknown): Promise<void> {
  const { error } = await supabase
    .from('app_settings')
    .upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: 'key' });
  if (error) throw error;
}

/** Read a single setting with a fallback default. */
async function getSettingValue<T>(key: string, fallback: T): Promise<T> {
  const { data } = await supabase
    .from('app_settings')
    .select('value')
    .eq('key', key)
    .single();
  if (!data) return fallback;
  return data.value as T;
}

export async function createFreelanceProject(project: {
  title: string; description: string; required_skills: string[];
  budget_min: number; budget_max: number;
  category: string;
}) {
  // Projects expire exactly 60 minutes after posting — no deadline dates shown
  const expiresAt = new Date(Date.now() + 60 * 60_000).toISOString();

  const { data, error } = await supabase
    .from('freelance_projects')
    .insert({ ...project, deadline: null, expires_at: expiresAt })
    .select('id')
    .single();
  if (error) throw error;
  return data as { id: string };
}

/** Get or create a direct-message conversation between the current user and another user. */
export async function getOrCreateConversation(otherUserId: string): Promise<string> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');
  const myId = user.id;

  // Look for existing conversation
  const { data: existing } = await supabase
    .from('conversations')
    .select('id')
    .or(
      `and(participant_a.eq.${myId},participant_b.eq.${otherUserId}),` +
      `and(participant_a.eq.${otherUserId},participant_b.eq.${myId})`
    )
    .maybeSingle();

  if (existing?.id) return existing.id;

  // Create new conversation
  const { data: created, error } = await supabase
    .from('conversations')
    .insert({ participant_a: myId, participant_b: otherUserId, last_message_at: new Date().toISOString() })
    .select('id')
    .single();
  if (error) throw error;
  return created.id;
}

export async function updateFreelanceProject(id: string, updates: Partial<{
  title: string; description: string; required_skills: string[];
  budget_min: number; budget_max: number; deadline: string | null;
  category: string; status: string;
}>) {
  const { error } = await supabase.from('freelance_projects').update(updates).eq('id', id);
  if (error) throw error;
}

export async function deleteFreelanceProject(id: string) {
  const { error } = await supabase.from('freelance_projects').delete().eq('id', id);
  if (error) throw error;
}

export async function getMyFreelanceProjects() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];
  const { data, error } = await supabase
    .from('freelance_projects')
    .select('*')
    .eq('client_id', user.id)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as import('@/types/types').FreelanceProject[];
}

/** Returns the employer's open projects each with their pending bids + bidder profiles. */
export async function getMyOpenProjectsWithBids() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data: projects, error: pErr } = await supabase
    .from('freelance_projects')
    .select('*')
    .eq('client_id', user.id)
    .eq('status', 'open')
    .order('created_at', { ascending: false })
    .limit(20);
  if (pErr || !projects?.length) return [];

  const withBids = await Promise.all(
    projects.map(async (p) => {
      const { data: bids } = await supabase
        .from('freelance_bids')
        .select('*, profiles!freelancer_id(id, full_name, avatar_url, location)')
        .eq('project_id', p.id)
        .eq('status', 'pending')
        .order('proposed_price', { ascending: true })
        .limit(10);
      return {
        ...(p as import('@/types/types').FreelanceProject),
        pending_bids: (bids ?? []) as import('@/types/types').FreelanceBid[],
      };
    })
  );
  // Only return projects that actually have pending bids
  return withBids.filter(p => p.pending_bids.length > 0);
}

// ── Freelance Bids ─────────────────────────────────────────────────────────────

export async function getProjectBids(projectId: string) {
  const { data, error } = await supabase
    .from('freelance_bids')
    .select('*, freelance_projects!project_id(title, category, required_skills)')
    .eq('project_id', projectId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  
  // Strip out profiles data
  const safeData = (data ?? []).map(d => ({
    ...d,
    profiles: null
  }));
  return safeData as import('@/types/types').FreelanceBid[];
}

export async function getSingleProjectBid(bidId: string) {
  const { data, error } = await supabase
    .from('freelance_bids')
    .select('*, profiles!freelancer_id(id, full_name, avatar_url, location)')
    .eq('id', bidId)
    .maybeSingle();
  if (error) throw error;
  return data as import('@/types/types').FreelanceBid | null;
}

export async function getRecentPublicBids(limit = 12) {
  const { data, error } = await supabase
    .from('freelance_bids')
    .select('id, created_at, proposed_price, project_id, freelance_projects!project_id(id, title, category)')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data ?? [];
}

export async function getProjectTitleById(projectId: string): Promise<{ title: string; category: string } | null> {
  const { data, error } = await supabase
    .from('freelance_projects')
    .select('title, category')
    .eq('id', projectId)
    .maybeSingle();
  if (error) return null;
  return data as { title: string; category: string } | null;
}

export async function getProjectBidCount(projectId: string): Promise<number> {
  const { data, error } = await supabase
    .from('freelance_projects_with_bid_count' as 'freelance_projects')
    .select('bid_count')
    .eq('id', projectId)
    .maybeSingle();
  if (error) throw error;
  return (data as any)?.bid_count ?? 0;
}

export async function getMyExistingBid(projectId: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data, error } = await supabase
    .from('freelance_bids')
    .select('*')
    .eq('project_id', projectId)
    .eq('freelancer_id', user.id)
    .maybeSingle();
  if (error) throw error;
  return data as import('@/types/types').FreelanceBid | null;
}

export async function submitBid(bid: {
  project_id: string;
  proposed_price: number;
  delivery_days: number;
  cover_message: string;
  portfolio_url?: string | null;
}) {
  const { error } = await supabase.from('freelance_bids').insert(bid);
  if (error) throw error;

  // Increment bids_used on the active subscription so the quota tracker stays accurate
  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    // Fire-and-forget: quota counter — failure is non-blocking
    supabase
      .from('subscriptions')
      .select('id, bids_used')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data: sub }) => {
        if (sub) {
          supabase
            .from('subscriptions')
            .update({ bids_used: (sub.bids_used ?? 0) + 1 })
            .eq('id', sub.id)
            .then(() => {/* no-op */});
        }
      });
  }
}

export async function withdrawBid(bidId: string) {
  const { error } = await supabase.from('freelance_bids').delete().eq('id', bidId);
  if (error) throw error;
}

export async function awardProject(projectId: string, bidId: string) {
  // Mark winning bid as awarded
  const { error: bidErr } = await supabase
    .from('freelance_bids')
    .update({ status: 'awarded' })
    .eq('id', bidId);
  if (bidErr) throw bidErr;
  // Mark other bids as rejected
  const { error: otherErr } = await supabase
    .from('freelance_bids')
    .update({ status: 'rejected' })
    .eq('project_id', projectId)
    .neq('id', bidId);
  if (otherErr) throw otherErr;
  // Update project status
  const { error: projErr } = await supabase
    .from('freelance_projects')
    .update({ status: 'awarded', awarded_bid_id: bidId, escrow_status: 'pending' })
    .eq('id', projectId);
  if (projErr) throw projErr;
}

export async function fundEscrow(projectId: string) {
  const { error } = await supabase
    .from('freelance_projects')
    .update({ escrow_status: 'funded' })
    .eq('id', projectId);
  if (error) throw error;
}

export async function releaseEscrow(projectId: string) {
  const { error } = await supabase
    .from('freelance_projects')
    .update({ escrow_status: 'released', status: 'completed' })
    .eq('id', projectId);
  if (error) throw error;
}

// ---- Employer Analytics ----

export interface JobMetric {
  jobId: string;
  title: string;
  status: string;
  createdAt: string;
  views: number;
  applications: number;
  appRate: number; // percentage, 0–100
}

export interface DailyStat {
  date: string; // 'MMM DD'
  views: number;
  applications: number;
}

export interface EmployerSummary {
  totalViews: number;
  totalApplications: number;
  activeJobs: number;
  avgApplicationsPerJob: number;
}

/** Record a job view (upsert — one view per user per job for authenticated users) */
export async function recordJobView(jobId: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    // Authenticated: upsert so each user counts once per job
    await supabase.from('job_views').upsert(
      { job_id: jobId, viewer_id: user.id },
      { onConflict: 'job_id,viewer_id', ignoreDuplicates: true }
    );
  } else {
    // Anonymous: always insert (no dedup possible)
    await supabase.from('job_views').insert({ job_id: jobId });
  }
}

/** Per-job metrics for all jobs belonging to the authenticated employer */
export async function getJobMetrics(startDate?: Date, endDate?: Date): Promise<JobMetric[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data: jobs, error: jobErr } = await supabase
    .from('jobs')
    .select('id, slug, title, status, created_at')
    .eq('employer_id', user.id)
    .order('created_at', { ascending: false });
  if (jobErr) throw jobErr;
  if (!jobs || jobs.length === 0) return [];

  const jobIds = jobs.map((j: { id: string }) => j.id);

  // Views — optionally filtered by date range
  let viewQuery = supabase.from('job_views').select('job_id').in('job_id', jobIds);
  if (startDate) viewQuery = viewQuery.gte('viewed_at', startDate.toISOString());
  if (endDate)   viewQuery = viewQuery.lte('viewed_at', endDate.toISOString());
  const { data: viewRows, error: viewErr } = await viewQuery;
  if (viewErr) throw viewErr;

  // Applications — optionally filtered by date range
  let appQuery = supabase.from('applications').select('job_id').in('job_id', jobIds);
  if (startDate) appQuery = appQuery.gte('created_at', startDate.toISOString());
  if (endDate)   appQuery = appQuery.lte('created_at', endDate.toISOString());
  const { data: appRows, error: appErr } = await appQuery;
  if (appErr) throw appErr;

  const viewMap: Record<string, number> = {};
  (viewRows ?? []).forEach((r: { job_id: string }) => {
    viewMap[r.job_id] = (viewMap[r.job_id] ?? 0) + 1;
  });
  const appMap: Record<string, number> = {};
  (appRows ?? []).forEach((r: { job_id: string }) => {
    appMap[r.job_id] = (appMap[r.job_id] ?? 0) + 1;
  });

  return jobs.map((j: { id: string; title: string; status: string; created_at: string }) => {
    const views = viewMap[j.id] ?? 0;
    const applications = appMap[j.id] ?? 0;
    return {
      jobId: j.id,
      title: j.title,
      status: j.status,
      createdAt: j.created_at,
      views,
      applications,
      appRate: views > 0 ? Math.round((applications / views) * 100 * 10) / 10 : 0,
    };
  });
}

/** Top-level KPI summary derived from job metrics */
export function computeEmployerSummary(metrics: JobMetric[]): EmployerSummary {
  const totalViews = metrics.reduce((s, m) => s + m.views, 0);
  const totalApplications = metrics.reduce((s, m) => s + m.applications, 0);
  const activeJobs = metrics.filter(m => m.status === 'active').length;
  const avgApplicationsPerJob = metrics.length > 0
    ? Math.round((totalApplications / metrics.length) * 10) / 10
    : 0;
  return { totalViews, totalApplications, activeJobs, avgApplicationsPerJob };
}

/** Daily views + applications between startDate and endDate for all employer jobs */
export async function getWeeklyTrends(startDate: Date, endDate: Date): Promise<DailyStat[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const since = new Date(startDate);
  since.setHours(0, 0, 0, 0);
  const until = new Date(endDate);
  until.setHours(23, 59, 59, 999);

  // Number of calendar days in range
  const days = Math.round((until.getTime() - since.getTime()) / 86_400_000) + 1;

  // All employer job IDs
  const { data: jobs, error: jobErr } = await supabase
    .from('jobs')
    .select('id')
    .eq('employer_id', user.id);
  if (jobErr) throw jobErr;
  if (!jobs || jobs.length === 0) return buildEmptyDays(since, days);

  const jobIds = jobs.map((j: { id: string }) => j.id);

  const [{ data: viewRows, error: viewErr }, { data: appRows, error: appErr }] = await Promise.all([
    supabase
      .from('job_views')
      .select('viewed_at')
      .in('job_id', jobIds)
      .gte('viewed_at', since.toISOString())
      .lte('viewed_at', until.toISOString()),
    supabase
      .from('applications')
      .select('created_at')
      .in('job_id', jobIds)
      .gte('created_at', since.toISOString())
      .lte('created_at', until.toISOString()),
  ]);
  if (viewErr) throw viewErr;
  if (appErr)  throw appErr;

  // Build day buckets — use shorter labels for long ranges
  const useLongLabel = days <= 31;
  const buckets: Record<string, DailyStat> = {};
  for (let i = 0; i < days; i++) {
    const d = new Date(since);
    d.setDate(since.getDate() + i);
    const key = useLongLabel
      ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    buckets[key] = { date: key, views: 0, applications: 0 };
  }

  (viewRows ?? []).forEach((r: { viewed_at: string }) => {
    const key = new Date(r.viewed_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    if (buckets[key]) buckets[key].views++;
  });
  (appRows ?? []).forEach((r: { created_at: string }) => {
    const key = new Date(r.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    if (buckets[key]) buckets[key].applications++;
  });

  return Object.values(buckets);
}

function buildEmptyDays(since: Date, days: number): DailyStat[] {
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(since);
    d.setDate(since.getDate() + i);
    return { date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), views: 0, applications: 0 };
  });
}

export async function closeFreelanceProject(projectId: string) {
  const { error } = await supabase
    .from('freelance_projects')
    .update({ status: 'closed' })
    .eq('id', projectId);
  if (error) throw error;
}

export async function getMyBids() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];
  const { data, error } = await supabase
    .from('freelance_bids')
    .select('*, freelance_projects!project_id(id, title, budget_min, budget_max, category, status)')
    .eq('freelancer_id', user.id)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as import('@/types/types').FreelanceBid[];
}

// ──────────────────────────────────────────────────────────
// WALLET & WITHDRAWALS
// ──────────────────────────────────────────────────────────
export interface Wallet {
  id: string;
  user_id: string;
  balance: number;
  total_earned: number;
  total_withdrawn: number;
  created_at: string;
  updated_at: string;
}

export type WithdrawalMethod = 'upi' | 'bank_transfer';
export type WithdrawalStatus = 'pending' | 'processing' | 'approved' | 'rejected';

export interface WithdrawalRequest {
  id: string;
  user_id: string;
  amount: number;
  method: WithdrawalMethod;
  upi_id?: string | null;
  account_name?: string | null;
  account_number?: string | null;
  ifsc_code?: string | null;
  bank_name?: string | null;
  status: WithdrawalStatus;
  rejection_reason?: string | null;
  admin_notes?: string | null;
  processed_at?: string | null;
  created_at: string;
  updated_at: string;
  profiles?: { full_name: string | null; email: string | null } | null;
}

export async function getOrCreateWallet(): Promise<Wallet> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data: existing, error: fetchErr } = await supabase
    .from('wallets')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle();
  if (fetchErr) throw fetchErr;
  if (existing) return existing as Wallet;

  const { data: created, error: insertErr } = await supabase
    .from('wallets')
    .insert({ user_id: user.id })
    .select()
    .single();
  if (insertErr) throw insertErr;
  return created as Wallet;
}

export async function getMyWithdrawals(): Promise<WithdrawalRequest[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];
  const { data, error } = await supabase
    .from('withdrawal_requests')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as WithdrawalRequest[];
}

export interface SubmitWithdrawalPayload {
  amount: number;
  method: WithdrawalMethod;
  upi_id?: string;
  account_name?: string;
  account_number?: string;
  ifsc_code?: string;
  bank_name?: string;
}

export async function submitWithdrawalRequest(payload: SubmitWithdrawalPayload): Promise<WithdrawalRequest> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');
  const { data, error } = await supabase
    .from('withdrawal_requests')
    .insert({ user_id: user.id, ...payload })
    .select()
    .single();
  if (error) throw error;
  return data as WithdrawalRequest;
}

// Admin only
export async function getAllWithdrawals(): Promise<WithdrawalRequest[]> {
  const { data, error } = await supabase
    .from('withdrawal_requests')
    .select('*, profiles!user_id(full_name, email)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as WithdrawalRequest[];
}

export async function updateWithdrawalStatus(
  id: string,
  status: WithdrawalStatus,
  opts: { rejection_reason?: string; admin_notes?: string } = {}
): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  const update: Record<string, unknown> = {
    status,
    processed_at: new Date().toISOString(),
    processed_by: user?.id,
    ...opts,
  };
  const { error } = await supabase
    .from('withdrawal_requests')
    .update(update)
    .eq('id', id);
  if (error) throw error;

  // If approved, deduct from wallet balance
  if (status === 'approved') {
    const { data: req } = await supabase
      .from('withdrawal_requests')
      .select('user_id, amount')
      .eq('id', id)
      .single();
    if (req) {
      try {
        await supabase.rpc('deduct_wallet_balance', {
          p_user_id: req.user_id,
          p_amount: req.amount,
        });
      } catch { /* best-effort; admin can also do this manually */ }
    }
  }
}

export async function creditWalletBalance(userId: string, amount: number, note?: string): Promise<void> {
  const { error } = await supabase.rpc('credit_wallet', {
    p_user_id: userId,
    p_amount: amount,
    p_note: note ?? null,
  });
  if (error) throw error;
}

export async function searchProfiles(query: string): Promise<{ id: string; full_name: string | null; email: string | null }[]> {
  const q = query.trim();
  if (!q) return [];
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, email')
    .or(`full_name.ilike.%${q}%,email.ilike.%${q}%`)
    .limit(10);
  if (error) throw error;
  return (data ?? []) as { id: string; full_name: string | null; email: string | null }[];
}
