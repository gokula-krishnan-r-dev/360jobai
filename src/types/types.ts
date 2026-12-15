export type UserRole = 'job_seeker' | 'employer' | 'admin';
export type JobType = 'full-time' | 'part-time' | 'contract' | 'internship';
export type JobStatus = 'active' | 'closed' | 'draft';
export type ExperienceLevel = 'entry' | 'mid' | 'senior' | 'executive';
export type ApplicationStatus = 'pending' | 'reviewed' | 'shortlisted' | 'rejected' | 'withdrawn';
export type VerificationStatus = 'unverified' | 'pending' | 'verified' | 'rejected';

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: UserRole;
  phone: string | null;
  avatar_url: string | null;
  banner_url: string | null;
  bio: string | null;
  ai_tone?: string | null;
  location: string | null;
  skills: string[];
  experience_years: number;
  desired_role: string | null;
  desired_salary_min: number | null;
  desired_salary_max: number | null;
  company_name: string | null;
  company_website: string | null;
  company_description: string | null;
  employee_count: number | null;
  founded_year: number | null;
  // Freelancer-specific
  headline: string | null;
  hourly_rate: number | null;
  availability: 'available' | 'busy' | 'open_to_work' | null;
  // Employer verification
  is_verified: boolean;
  verification_status: VerificationStatus;
  verification_rejected_reason: string | null;
  // Notification preferences (all default true)
  notification_preferences: NotificationPreferences;
  created_at: string;
  updated_at: string;
}
export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  featured_image: string | null;
  category: string | null;
  author_id: string | null;
  status: 'draft' | 'published' | 'scheduled';
  publish_date: string | null;
  meta_title: string | null;
  meta_description: string | null;
  keywords: string | null;
  created_at: string;
  updated_at: string;
}

export type NewsType = 'platform' | 'company' | 'media' | 'product' | 'industry';

export interface NewsArticle {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  featured_image: string | null;
  author: string;
  news_type: NewsType;
  source_name?: string | null;
  source_url?: string | null;
  status: 'draft' | 'published' | 'scheduled';
  publish_date: string;
  updated_at: string;
  meta_title: string | null;
  meta_description: string | null;
  keywords: string | null;
}


export interface NotificationPreferences {
  job_match:          boolean;
  bid_status:         boolean;
  application_status: boolean;
  new_message:        boolean;
  interview:          boolean;
  follower:           boolean;
}

export interface PortfolioItem {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  url: string | null;
  image_url: string | null;
  created_at: string;
}

export interface Job {
  id: string;
  slug?: string | null;
  employer_id: string;
  title: string;
  description: string;
  requirements: string | null;
  salary_min: number | null;
  salary_max: number | null;
  location: string;
  category: string;
  job_type?: JobType;
  experience_level: ExperienceLevel;
  status: JobStatus;
  created_at: string;
  updated_at: string;
  profiles?: Pick<Profile, 'id' | 'full_name' | 'company_name' | 'avatar_url' | 'location' | 'company_website'>;
}

export interface WorkExperience {
  id: string;
  company: string;
  title: string;
  start_date: string;
  end_date: string | null;
  current: boolean;
  description: string;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field: string;
  start_date: string;
  end_date: string | null;
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  date: string;
}

export interface Resume {
  id: string;
  user_id: string;
  title: string;
  summary: string | null;
  work_experience: WorkExperience[];
  education: Education[];
  skills: string[];
  certifications: Certification[];
  file_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Application {
  id: string;
  job_id: string;
  applicant_id: string;
  resume_id: string | null;
  status: ApplicationStatus;
  cover_letter: string | null;
  created_at: string;
  updated_at: string;
  jobs?: Pick<Job, 'id' | 'slug' | 'title' | 'location' | 'category' | 'salary_min' | 'salary_max'> & {
    profiles?: Pick<Profile, 'company_name'>;
  };
  profiles?: Pick<Profile, 'id' | 'full_name' | 'email' | 'avatar_url'>;
}

export interface ChatMessage {
  id: string;
  user_id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export const JOB_CATEGORIES = [
  'Technology', 'Finance', 'Healthcare', 'Marketing', 'Design',
  'Sales', 'Operations', 'Human Resources', 'Legal', 'Education',
  'Engineering', 'Data & Analytics', 'Product', 'Customer Support', 'Other'
] as const;

export const EXPERIENCE_LEVELS: Record<ExperienceLevel, string> = {
  entry: 'Entry Level (0–2 yrs)',
  mid: 'Mid Level (2–5 yrs)',
  senior: 'Senior Level (5–10 yrs)',
  executive: 'Executive (10+ yrs)',
};

// ── Freelance types ────────────────────────────────────────────────────────────

export type FreelanceProjectStatus = 'open' | 'awarded' | 'closed';
export type FreelanceBidStatus = 'pending' | 'awarded' | 'rejected';

export interface FreelanceProject {
  id: string;
  client_id: string;
  title: string;
  description: string;
  required_skills: string[];
  budget_min: number;
  budget_max: number;
  deadline: string | null;
  expires_at: string | null;
  category: string;
  status: FreelanceProjectStatus;
  escrow_status: 'pending' | 'funded' | 'released' | 'refunded';
  awarded_bid_id: string | null;
  created_at: string;
  updated_at: string;
  // joined
  profiles?: Pick<Profile, 'id' | 'full_name' | 'company_name' | 'avatar_url' | 'location'> | null;
  bid_count?: number;
}

export interface FreelanceBid {
  id: string;
  project_id: string;
  freelancer_id: string;
  proposed_price: number;
  delivery_days: number;
  cover_message: string;
  portfolio_url: string | null;
  status: FreelanceBidStatus;
  created_at: string;
  // joined
  profiles?: Pick<Profile, 'id' | 'full_name' | 'avatar_url' | 'location'> | null;
  freelance_projects?: Pick<FreelanceProject, 'id' | 'title' | 'budget_min' | 'budget_max' | 'category' | 'status' | 'client_id'> | null;
}

export const FREELANCE_CATEGORIES = [
  'Web Development', 'Mobile Development', 'Design & Creative', 'Writing & Translation',
  'Marketing & SEO', 'Data Science & AI', 'Video & Animation', 'Finance & Accounting',
  'Legal', 'Customer Support', 'Engineering', 'Other'
] as const;

