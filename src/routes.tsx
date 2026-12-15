import React, { lazy, Suspense } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import type { ReactNode } from 'react';

// HomePage is lazy — moves its entire dep tree (framer-motion, recharts, lucide-react,
// LiveActivityTicker, BookmarkButton, etc.) out of the entry bundle.
// The Suspense fallback in App.tsx (<PageLoader />) covers the brief loading gap.
const HomePage = lazy(() => import('@/pages/Home'));

// Auth pages
const LoginPage              = lazy(() => import('@/pages/auth/Login'));
const RegisterPage           = lazy(() => import('@/pages/auth/Register'));
const AuthCallbackPage       = lazy(() => import('@/pages/auth/AuthCallback'));

// All remaining pages are lazy — each becomes its own split chunk that only
// downloads when the user navigates to that route.
const JobsPage               = lazy(() => import('@/pages/Jobs'));
const JobDetailPage          = lazy(() => import('@/pages/JobDetail'));
const CompanyProfilePage     = lazy(() => import('@/pages/CompanyProfile'));
const AboutPage              = lazy(() => import('@/pages/About'));
const ContactPage            = lazy(() => import('@/pages/Contact'));
const AiResumeBuilderPage    = lazy(() => import('@/pages/AiResumeBuilder'));
const PricingPage            = lazy(() => import('@/pages/Pricing'));
const PaymentSuccessPage     = lazy(() => import('@/pages/PaymentSuccess'));
const TermsConditionsPage    = lazy(() => import('@/pages/TermsConditions'));
const PrivacyPolicyPage      = lazy(() => import('@/pages/PrivacyPolicy'));
const RefundPolicyPage       = lazy(() => import('@/pages/RefundPolicy'));
// Blog pages
const BlogHome               = lazy(() => import('@/pages/public/BlogHome'));
const BlogArticle            = lazy(() => import('@/pages/public/BlogArticle'));
const BlogManagement         = lazy(() => import('@/pages/admin/BlogManagement'));
const BlogEditor             = lazy(() => import('@/pages/admin/BlogEditor'));

// News pages (Google News compatible)
const NewsHome               = lazy(() => import('@/pages/public/NewsHome'));
const NewsArticle            = lazy(() => import('@/pages/public/NewsArticle'));

// New feature pages
const CompaniesPage          = lazy(() => import('@/pages/Companies'));
const CompanyPublicProfile   = lazy(() => import('@/pages/CompanyPublicProfile'));
const SalaryInsightsPage     = lazy(() => import('@/pages/SalaryInsights'));
const ReferralLeaderboardPage= lazy(() => import('@/pages/ReferralLeaderboard'));
const MicroTasksPage         = lazy(() => import('@/pages/MicroTasks'));
const MicroTaskDetailPage    = lazy(() => import('@/pages/MicroTaskDetail'));
const LiveMarketplacePage    = lazy(() => import('@/pages/LiveMarketplace'));

// Auth pages (secondary, lazy is fine since user must click Login/Register first)
const ForgotPasswordPage     = lazy(() => import('@/pages/auth/ForgotPassword'));
const ResetPasswordPage      = lazy(() => import('@/pages/auth/ResetPassword'));
const FAQPage                = lazy(() => import('@/pages/FAQ'));

// Seeker pages
const SeekerDashboard        = lazy(() => import('@/pages/seeker/Dashboard'));
const ProfilePage            = lazy(() => import('@/pages/seeker/Profile'));
const ResumeBuilderPage      = lazy(() => import('@/pages/seeker/ResumeBuilder'));
const MyApplicationsPage     = lazy(() => import('@/pages/seeker/MyApplications'));
const SavedJobsPage          = lazy(() => import('@/pages/seeker/SavedJobs'));
const JobAlertsPage          = lazy(() => import('@/pages/seeker/JobAlerts'));
const ReferralPage           = lazy(() => import('@/pages/seeker/Referrals'));
const FollowedCompaniesPage  = lazy(() => import('@/pages/seeker/FollowedCompanies'));
const MyBidsPage             = lazy(() => import('@/pages/seeker/MyBids'));
const WalletPage             = lazy(() => import('@/pages/seeker/Wallet'));
const EarningsPage           = lazy(() => import('@/pages/seeker/Earnings'));

const SubscriptionPage       = lazy(() => import('@/pages/seeker/Subscription'));
const BiddingPage            = lazy(() => import('@/pages/BiddingPage'));
const FreelancerProfilePage  = lazy(() => import('@/pages/FreelancerProfile'));
const SkillAssessmentsPage   = lazy(() => import('@/pages/seeker/SkillAssessments'));
const MyBadgesPage           = lazy(() => import('@/pages/seeker/MyBadges'));
const InterviewSchedulePage  = lazy(() => import('@/pages/seeker/InterviewSchedule'));

// Employer pages
const EmployerVerificationPage   = lazy(() => import('@/pages/employer/Verification'));
const EmployerDashboard          = lazy(() => import('@/pages/employer/Dashboard'));
const EmployerManageFreelance    = lazy(() => import('@/pages/employer/ManageFreelanceProjects'));
const EmployerPostFreelance      = lazy(() => import('@/pages/employer/PostFreelanceProject'));
const EmployerQuickAward         = lazy(() => import('@/pages/employer/QuickAwardPanel'));
const EmployerMicroTasks         = lazy(() => import('@/pages/employer/MicroTasks'));
const EmployerReviewSubmissions  = lazy(() => import('@/pages/employer/ReviewSubmissions'));
const EmployerPostMicroTask      = lazy(() => import('@/pages/employer/PostMicroTask'));
const MyBids                     = lazy(() => import('@/pages/freelancer/MyBids'));
const StarterKitUnlockPage       = lazy(() => import('@/pages/StarterKitUnlockPage'));
const StarterKitDevicePage       = lazy(() => import('@/pages/StarterKitDevicePage'));
const StarterKitPage             = lazy(() => import('@/pages/StarterKitPage'));
const PostedJobsPage             = lazy(() => import('@/pages/employer/PostedJobs'));
const EmployerAnalytics          = lazy(() => import('@/pages/employer/Analytics'));
const EmployerHiringDashboard    = lazy(() => import('@/pages/employer/HiringDashboard'));
const EmployerCompanyProfilePage = lazy(() => import('@/pages/employer/CompanyProfile'));
const EmployerLandingPage        = lazy(() => import('@/pages/public/EmployerLanding'));


// Freelance pages
const FreelanceMarketplace        = lazy(() => import('@/pages/FreelanceMarketplace'));
const FreelanceProjectDetail      = lazy(() => import('@/pages/FreelanceProjectDetail'));
const PostFreelanceJob            = lazy(() => import('@/pages/freelance/PostFreelanceJob'));
const MyFreelanceProjects         = lazy(() => import('@/pages/freelance/MyFreelanceProjects'));
const SavedFreelanceProjectsPage  = lazy(() => import('@/pages/freelance/SavedFreelanceProjects'));

// Shared
const ChatbotPage                   = lazy(() => import('@/pages/ChatbotPage'));
const AppLibraryPage                = lazy(() => import('@/pages/AppLibraryPage'));
const CareerAdvicePage              = lazy(() => import('@/pages/CareerAdvicePage'));
const LeaderboardPage               = lazy(() => import('@/pages/Leaderboard'));
const MessagesInbox                 = lazy(() => import('@/pages/messages/MessagesInbox'));
const ConversationPage              = lazy(() => import('@/pages/messages/ConversationPage'));
const NotificationPreferencesPage   = lazy(() => import('@/pages/NotificationPreferencesPage'));
const AdminConfigPage               = lazy(() => import('@/pages/admin/AdminConfigPage'));
const FraudMonitoring               = lazy(() => import('@/pages/admin/FraudMonitoring'));
const WithdrawalsManagement         = lazy(() => import('@/pages/admin/WithdrawalsManagement'));
const TaskApplicationsManagement    = lazy(() => import('@/pages/admin/TaskApplicationsManagement'));
const AdminReleasePage               = lazy(() => import('@/pages/admin/AdminReleasePage'));

// RentMySkill pages
const RentMySkillHome               = lazy(() => import('@/pages/rentmyskill/RentMySkillHome'));
const RentMySkillSearch             = lazy(() => import('@/pages/rentmyskill/RentMySkillSearch'));
const RentMySkillCategories         = lazy(() => import('@/pages/rentmyskill/RentMySkillCategories'));
const RentMySkillProviderProfile    = lazy(() => import('@/pages/rentmyskill/RentMySkillProviderProfile'));
const RentMySkillCreate             = lazy(() => import('@/pages/rentmyskill/RentMySkillCreate'));
const RentMySkillMySkills           = lazy(() => import('@/pages/rentmyskill/RentMySkillMySkills'));
const RentMySkillRequests           = lazy(() => import('@/pages/rentmyskill/RentMySkillRequests'));
const RentMySkillBookings           = lazy(() => import('@/pages/rentmyskill/RentMySkillBookings'));
const RentMySkillEarnings           = lazy(() => import('@/pages/rentmyskill/RentMySkillEarnings'));
const RentMySkillReviews            = lazy(() => import('@/pages/rentmyskill/RentMySkillReviews'));
const RentMySkillNotifications      = lazy(() => import('@/pages/rentmyskill/RentMySkillNotifications'));
const RentMySkillAdmin              = lazy(() => import('@/pages/rentmyskill/RentMySkillAdmin'));
const RentMySkillPaymentSuccess     = lazy(() => import('@/pages/rentmyskill/RentMySkillPaymentSuccess'));

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, sessionResolved } = useAuth();
  // Show a skeleton while session is being resolved — never a black screen
  if (!sessionResolved) return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
    </div>
  );
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

import { UserRole } from '@/types/types';

function RequireRole({ role, children }: { role: UserRole; children: React.ReactNode }) {
  const { profile, loading, sessionResolved } = useAuth();
  if (!sessionResolved || loading) return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
    </div>
  );
  if (!profile) return <Navigate to="/login" replace />;
  if (profile.role !== role) return <Navigate to={profile.role === 'employer' ? '/employer/dashboard' : '/dashboard'} replace />;
  return <>{children}</>;
}

export interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
  public?: boolean;
}

export const routes: RouteConfig[] = [
  // Public
  { name: 'Home', path: '/', element: <HomePage />, public: true },
  { name: 'For Employers', path: '/employer', element: <EmployerLandingPage />, public: true },
  { name: 'Jobs', path: '/jobs', element: <JobsPage />, public: true },
  { name: 'Job Detail', path: '/jobs/:id', element: <JobDetailPage />, public: true },
  { name: 'Company Profile', path: '/company/:id', element: <CompanyProfilePage />, public: true },
  { name: 'Companies', path: '/companies', element: <CompaniesPage />, public: true },
  { name: 'Company Public Profile', path: '/companies/:slug', element: <CompanyPublicProfile />, public: true },
  { name: 'Salary Insights', path: '/salary-insights', element: <SalaryInsightsPage />, public: true },
  { name: 'Referral Leaderboard', path: '/refer', element: <ReferralLeaderboardPage />, public: true },
  { name: 'Micro Tasks', path: '/micro-tasks', element: <MicroTasksPage />, public: true },
  { name: 'Micro Task Detail', path: '/micro-tasks/:id', element: <MicroTaskDetailPage />, public: true },
  { name: 'Live Marketplace', path: '/live-marketplace', element: <LiveMarketplacePage />, public: true },
  { name: 'AI Resume Builder', path: '/ai-resume-builder', element: <AiResumeBuilderPage />, public: true },
  { name: 'Freelance', path: '/freelance', element: <FreelanceMarketplace />, public: true },
  { name: 'Freelance Project', path: '/freelance/:id', element: <FreelanceProjectDetail />, public: true },
  { name: 'About', path: '/about', element: <AboutPage />, public: true },
  { name: 'Contact', path: '/contact', element: <ContactPage />, public: true },
  { name: 'Pricing', path: '/pricing', element: <PricingPage />, public: true },
  { name: 'Payment Success', path: '/payment-success', element: <PaymentSuccessPage />, public: true },
  { name: 'Terms',   path: '/terms',   element: <TermsConditionsPage />, public: true },
  { name: 'Privacy', path: '/privacy', element: <PrivacyPolicyPage />,   public: true },
  { name: 'Refund',  path: '/refund',  element: <RefundPolicyPage />,    public: true },
  { name: 'Login',    path: '/login',         element: <LoginPage />,         public: true },
  { name: 'Register', path: '/register',      element: <RegisterPage />,      public: true },
  { name: 'Auth Callback', path: '/auth/callback', element: <AuthCallbackPage />, public: true },
  { name: 'Forgot Password', path: '/forgot-password', element: <ForgotPasswordPage />, public: true },
  { name: 'Reset Password',  path: '/reset-password',  element: <ResetPasswordPage />,  public: true },
  { name: 'FAQ', path: '/faq', element: <FAQPage />, public: true },
  { name: 'App Library', path: '/app-library', element: <AppLibraryPage />, public: true },
  { name: 'Blog', path: '/blog', element: <BlogHome />, public: true },
  { name: 'Blog Category', path: '/blog/category/:category', element: <BlogHome />, public: true },
  { name: 'Blog Article', path: '/blog/:slug', element: <BlogArticle />, public: true },
  { name: 'News', path: '/news', element: <NewsHome />, public: true },
  { name: 'News Article', path: '/news/:slug', element: <NewsArticle />, public: true },
  { name: 'Blog Management', path: '/admin/blog', element: <RequireAuth><RequireRole role="admin"><BlogManagement /></RequireRole></RequireAuth> },
  { name: 'Create Blog Post', path: '/admin/blog/new', element: <RequireAuth><RequireRole role="admin"><BlogEditor /></RequireRole></RequireAuth> },
  { name: 'Edit Blog Post', path: '/admin/blog/edit/:id', element: <RequireAuth><RequireRole role="admin"><BlogEditor /></RequireRole></RequireAuth> },

  // Job seeker
  { name: 'Dashboard', path: '/dashboard', element: <RequireAuth><RequireRole role="job_seeker"><SeekerDashboard /></RequireRole></RequireAuth> },
  { name: 'Profile', path: '/profile', element: <RequireAuth><ProfilePage /></RequireAuth> },
  { name: 'Resume Builder', path: '/resume', element: <RequireAuth><RequireRole role="job_seeker"><ResumeBuilderPage /></RequireRole></RequireAuth> },
  { name: 'My Applications', path: '/applications', element: <RequireAuth><RequireRole role="job_seeker"><MyApplicationsPage /></RequireRole></RequireAuth> },
  { name: 'My Bids', path: '/freelance/my-bids', element: <RequireAuth><RequireRole role="job_seeker"><MyBids /></RequireRole></RequireAuth> },
  { name: 'Saved Jobs', path: '/saved-jobs', element: <RequireAuth><RequireRole role="job_seeker"><SavedJobsPage /></RequireRole></RequireAuth> },
  { name: 'Job Alerts', path: '/alerts', element: <RequireAuth><RequireRole role="job_seeker"><JobAlertsPage /></RequireRole></RequireAuth> },
  { name: 'Referrals', path: '/referrals', element: <RequireAuth><RequireRole role="job_seeker"><ReferralPage /></RequireRole></RequireAuth> },
  { name: 'Followed Companies', path: '/followed-companies', element: <RequireAuth><RequireRole role="job_seeker"><FollowedCompaniesPage /></RequireRole></RequireAuth> },
  { name: 'My Bids', path: '/my-bids', element: <RequireAuth><RequireRole role="job_seeker"><MyBidsPage /></RequireRole></RequireAuth> },
  { name: 'Wallet', path: '/wallet', element: <RequireAuth><RequireRole role="job_seeker"><WalletPage /></RequireRole></RequireAuth> },
  { name: 'Earnings', path: '/earnings', element: <RequireAuth><RequireRole role="job_seeker"><EarningsPage /></RequireRole></RequireAuth> },
  { name: 'Subscription', path: '/subscription', element: <RequireAuth><RequireRole role="job_seeker"><SubscriptionPage /></RequireRole></RequireAuth> },
  { name: 'Skill Assessments', path: '/skill-assessments', element: <RequireAuth><RequireRole role="job_seeker"><SkillAssessmentsPage /></RequireRole></RequireAuth> },
  { name: 'My Badges', path: '/my-badges', element: <RequireAuth><RequireRole role="job_seeker"><MyBadgesPage /></RequireRole></RequireAuth> },
  { name: 'Interview Schedule', path: '/interviews', element: <RequireAuth><RequireRole role="job_seeker"><InterviewSchedulePage /></RequireRole></RequireAuth> },

  // Employer
  { name: 'Employer Dashboard', path: '/employer/dashboard', element: <RequireAuth><RequireRole role="employer"><EmployerDashboard /></RequireRole></RequireAuth> },
  { name: 'Employer Manage Freelance', path: '/employer/freelance/manage', element: <RequireAuth><RequireRole role="employer"><EmployerManageFreelance /></RequireRole></RequireAuth> },
  { name: 'Employer Post Freelance', path: '/employer/freelance/post', element: <RequireAuth><RequireRole role="employer"><EmployerPostFreelance /></RequireRole></RequireAuth> },
  { name: 'Employer Quick Award', path: '/employer/freelance/:id/award', element: <RequireAuth><RequireRole role="employer"><EmployerQuickAward /></RequireRole></RequireAuth> },
  { name: 'Employer Verification', path: '/employer/verification', element: <RequireAuth><RequireRole role="employer"><EmployerVerificationPage /></RequireRole></RequireAuth> },
  { name: 'Posted Jobs', path: '/employer/jobs', element: <RequireAuth><RequireRole role="employer"><PostedJobsPage /></RequireRole></RequireAuth> },
  { name: 'Post Job', path: '/employer/jobs/new', element: <RequireAuth><RequireRole role="employer"><PostedJobsPage /></RequireRole></RequireAuth> },
  { name: 'Analytics', path: '/employer/analytics', element: <RequireAuth><RequireRole role="employer"><EmployerAnalytics /></RequireRole></RequireAuth> },
  { name: 'Hiring Dashboard', path: '/employer/hiring', element: <RequireAuth><RequireRole role="employer"><EmployerHiringDashboard /></RequireRole></RequireAuth> },
  { name: 'Employer Company Profile', path: '/employer/company-profile', element: <RequireAuth><RequireRole role="employer"><EmployerCompanyProfilePage /></RequireRole></RequireAuth> },
  { name: 'Employer Micro Tasks', path: '/employer/micro-tasks', element: <RequireAuth><RequireRole role="employer"><EmployerMicroTasks /></RequireRole></RequireAuth> },
  { name: 'Employer Post Micro Task', path: '/employer/micro-tasks/new', element: <RequireAuth><RequireRole role="employer"><EmployerPostMicroTask /></RequireRole></RequireAuth> },
  { name: 'Employer Review Submissions', path: '/employer/micro-tasks/:id/submissions', element: <RequireAuth><RequireRole role="employer"><EmployerReviewSubmissions /></RequireRole></RequireAuth> },

  { name: 'Job Starter Kit', path: '/starter-kit', element: <RequireAuth><StarterKitPage /></RequireAuth> },
  { name: 'Job Starter Kit Unlock', path: '/starter-kit/unlock', element: <RequireAuth><StarterKitUnlockPage /></RequireAuth> },
  { name: 'Job Starter Kit Devices', path: '/starter-kit/devices/:type', element: <RequireAuth><StarterKitDevicePage /></RequireAuth> },

  // Freelance (authenticated)
  { name: 'Post Freelance Job', path: '/freelance/post', element: <RequireAuth><PostFreelanceJob /></RequireAuth> },
  { name: 'My Freelance Projects', path: '/freelance/my-projects', element: <RequireAuth><MyFreelanceProjects /></RequireAuth> },
  { name: 'Saved Freelance Projects', path: '/freelance/saved', element: <RequireAuth><SavedFreelanceProjectsPage /></RequireAuth> },

  // Shared
  { name: 'AI Chatbot', path: '/chatbot', element: <RequireAuth><ChatbotPage /></RequireAuth> },
  { name: 'AI Career Advisor', path: '/career-advice', element: <RequireAuth><CareerAdvicePage /></RequireAuth> },
  { name: 'Leaderboard', path: '/leaderboard', element: <LeaderboardPage />, public: true },
  { name: 'Bidding', path: '/bidding', element: <BiddingPage />, public: true },
  { name: 'Freelancer Profile', path: '/freelancer/:id', element: <FreelancerProfilePage />, public: true },
  { name: 'Messages', path: '/messages', element: <RequireAuth><MessagesInbox /></RequireAuth> },
  { name: 'Conversation', path: '/messages/:id', element: <RequireAuth><ConversationPage /></RequireAuth> },
  { name: 'Notification Preferences', path: '/notification-preferences', element: <RequireAuth><NotificationPreferencesPage /></RequireAuth> },
  { name: 'Integration Status', path: '/admin/config', element: <RequireAuth><AdminConfigPage /></RequireAuth> },
  { name: 'Fraud Monitoring', path: '/admin/fraud-monitoring', element: <RequireAuth><RequireRole role="admin"><FraudMonitoring /></RequireRole></RequireAuth> },
  { name: 'Withdrawals Management', path: '/admin/withdrawals', element: <RequireAuth><RequireRole role="admin"><WithdrawalsManagement /></RequireRole></RequireAuth> },
  { name: 'Task Applications', path: '/admin/task-applications', element: <RequireAuth><RequireRole role="admin"><TaskApplicationsManagement /></RequireRole></RequireAuth> },
  { name: 'App Releases',      path: '/admin/releases',          element: <RequireAuth><RequireRole role="admin"><AdminReleasePage /></RequireRole></RequireAuth> },

  // ── RentMySkill ──────────────────────────────────────────────────────────
  { name: 'RentMySkill',            path: '/rent-my-skill',                    element: <RentMySkillHome />,            public: true },
  { name: 'RentMySkill Search',     path: '/rent-my-skill/search',             element: <RentMySkillSearch />,          public: true },
  { name: 'RentMySkill Categories', path: '/rent-my-skill/categories',         element: <RentMySkillCategories />,      public: true },
  { name: 'Skill Provider Profile', path: '/rent-my-skill/provider/:id',       element: <RentMySkillProviderProfile />, public: true },
  { name: 'Create Skill',           path: '/rent-my-skill/create',             element: <RequireAuth><RentMySkillCreate /></RequireAuth> },
  { name: 'My Skills',              path: '/rent-my-skill/my-skills',          element: <RequireAuth><RentMySkillMySkills /></RequireAuth> },
  { name: 'Skill Requests',         path: '/rent-my-skill/requests',           element: <RequireAuth><RentMySkillRequests /></RequireAuth> },
  { name: 'Skill Bookings',         path: '/rent-my-skill/bookings',           element: <RequireAuth><RentMySkillBookings /></RequireAuth> },
  { name: 'Skill Earnings',         path: '/rent-my-skill/earnings',           element: <RequireAuth><RentMySkillEarnings /></RequireAuth> },
  { name: 'Skill Reviews',          path: '/rent-my-skill/reviews',            element: <RequireAuth><RentMySkillReviews /></RequireAuth> },
  { name: 'Skill Notifications',    path: '/rent-my-skill/notifications',      element: <RequireAuth><RentMySkillNotifications /></RequireAuth> },
  { name: 'RMS Payment Success',    path: '/rent-my-skill/payment-success',    element: <RentMySkillPaymentSuccess />,  public: true },
  { name: 'RentMySkill Admin',      path: '/admin/rent-my-skill',              element: <RequireAuth><RequireRole role="admin"><RentMySkillAdmin /></RequireRole></RequireAuth> },
];
