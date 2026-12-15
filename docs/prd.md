# Requirements Document

## 1. Application Overview

**Application Name**: 360JobAI

**Description**: An AI-powered job portal platform connecting job seekers with employers. The platform provides intelligent job matching, AI resume builder, AI career chatbot, and a freelance bidding marketplace with lightning expiry mechanism. Job seekers access application quotas and bidding features through subscription. Employers post jobs and freelance projects for free after verification. The platform hosts global virtual career fair events with instant interview capabilities. The Micro Jobs module allows students, freelancers, and job seekers to complete simple tasks and earn money securely, with subscription-based access control. The Job Starter Kit feature rewards freelancers who complete 10 verified jobs with access to laptop and smartphone EMI options. The RentMySkill module enables users to monetize their skills by offering short-term services, freelance tasks, hourly work, daily work or project-based services, with skill providers keeping 100% of customer payments.

## 2. Users and Use Cases

**Target Users**:
- Job Seekers: Individuals seeking employment or freelance work (subscription required for applications and bids)
- Employers: Companies posting job vacancies and freelance projects (free after verification)
- Freelancers: Job seekers bidding on time-limited freelance projects
- Event Participants: Visitors registering for virtual career fair events (₹100 registration fee)
- Media & Public: Visitors browsing platform news updates, company announcements, media coverage
- Task Workers: Students, freelancers, job seekers completing micro tasks for income (subscription required)
- Task Employers: Companies posting micro tasks and reviewing submissions
- Skill Providers: Users offering short-term services and monetizing their skills (subscription required)
- Skill Customers: Users searching for and booking skill-based services

**Core Use Cases**:
- Job seekers browse jobs, receive AI recommendations, build resumes, apply for jobs (subscription required)
- Job seekers browse freelance projects with real-time countdown, submit instant bids within lightning window (subscription required)
- Employers complete verification and post jobs and freelance projects for free
- Employers use Quick Grant Panel to view ranked bids and award projects with one click
- Accepted freelancers and employers communicate via direct messages
- Job seekers manage subscription plans and track bid quotas
- Users interact with AI chatbot for career guidance
- Job seekers save jobs and track application status
- Employers manage applicants and company profiles
- Visitors read blog articles for career insights and platform updates
- Participants pay ₹100 registration fee, register for global virtual career fair events, browse participating companies with logos, conduct instant interviews on the same day after applying for jobs
- Visitors browse news page, read platform press releases, company updates, media coverage
- Task workers browse micro tasks, complete tasks, submit work, earn money, withdraw earnings (subscription required)
- Task employers post micro tasks, set rewards, review submissions, approve or reject tasks
- Students earn daily streak rewards, XP points, achievement badges, referral rewards
- Admins approve tasks, review submissions, verify companies and users, detect fraud, manage payments
- Freelancers complete 10 verified jobs and unlock Job Starter Kit to access laptop and smartphone EMI options
- Skill providers create skill profiles, add skills with pricing and availability, publish skills, receive enquiries, accept or reject requests, manage bookings, track completed work, receive reviews
- Skill customers search for skills, filter by location/price/rating/availability, view provider profiles, send enquiries, chat with providers, book services, complete work, leave ratings and reviews

## 3. Page Structure and Functionality

### 3.1 Page Hierarchy

```
360JobAI Platform
├── Public Pages
│   ├── Home
│   ├── Job Listings
│   ├── Job Details
│   ├── Freelance Marketplace
│   ├── Freelance Project Details
│   ├── Pricing
│   ├── About
│   ├── Contact
│   ├── Login
│   ├── Register
│   ├── Password Reset
│   ├── Company Profile (Public)
│   ├── Blog Home
│   ├── Blog Article
│   ├── Blog Category
│   ├── News Home
│   ├── News Article Details
│   ├── Global Career Fair Event Page
│   │   ├── Event Overview
│   │   ├── Company Directory
│   │   ├── Event Schedule
│   │   └── Event Registration
│   ├── Micro Jobs Home
│   ├── RentMySkill Home
│   ├── RentMySkill Search
│   ├── RentMySkill Categories
│   └── RentMySkill Provider Profile (Public)
└── Protected Pages
    ├── Job Seeker Dashboard
    ├── Employer Dashboard
    ├── Profile Management
    ├── Resume Builder
    ├── My Applications
    ├── Saved Jobs
    ├── Posted Jobs (Employer)
    ├── Employer Verification
    ├── Company Profile Management (Employer)
    ├── Manage Applicants (Employer)
    ├── Post Freelance Project (Employer)
    ├── My Freelance Projects (Employer)
    ├── Quick Grant Panel (Employer)
    ├── Live Bidding Dashboard (Freelancer)
    ├── My Bids (Freelancer)
    ├── Messages
    ├── Subscription Management
    ├── AI Career Chatbot
    ├── Event Participant Dashboard
    ├── Virtual Booth
    ├── Social Lounge
    ├── Interview Chat Interface
    ├── News Management (Admin)
    │   ├── Create News
    │   ├── Edit News
    │   └── Manage News
    ├── Blog Management (Admin)
    │   ├── Create Article
    │   ├── Edit Article
    │   └── Manage Articles
    ├── Micro Jobs Dashboard
    ├── Task Details Page
    ├── My Tasks
    ├── Wallet
    ├── Post Micro Task (Task Employer)
    ├── My Posted Tasks (Task Employer)
    ├── Review Submissions (Task Employer)
    ├── Task Message Thread
    ├── Student Profile
    ├── Leaderboard
    ├── Micro Jobs Admin Panel
    │   ├── Approve Tasks
    │   ├── Review Submissions
    │   ├── Verify Companies
    │   ├── Verify Users
    │   ├── Fraud Detection
    │   ├── Payment Management
    │   └── Reports & Analytics
    ├── Job Starter Kit Card (Freelancer Dashboard)
    ├── Job Starter Kit Unlock Page
    ├── Job Starter Kit Device Selection Page
    ├── RentMySkill Create Skill Profile
    ├── RentMySkill My Skills
    ├── RentMySkill My Requests
    ├── RentMySkill My Bookings
    ├── RentMySkill Earnings Dashboard
    ├── RentMySkill Reviews
    ├── RentMySkill Chat Interface
    └── RentMySkill Admin Panel
        ├── Manage Skills
        ├── Manage Categories
        ├── Approve/Reject Listings
        ├── Verify Providers
        ├── Manage Reported Profiles
        ├── Manage Reviews
        ├── View Bookings
        └── Analytics
```

### 3.2 Public Pages

#### 3.2.1 Home

**Hero Section**:
- Display platform tagline and value proposition
- Provide job search bar
- Display call-to-action buttons: Find Jobs, Post Jobs, Explore Micro Jobs, RentMySkill

**Featured Jobs Section**:
- Display list of featured jobs
- Display job cards with company logo, job title, location, salary range

**How It Works Section**:
- Display platform features: AI Job Matching, Resume Builder, Freelance Marketplace, Virtual Career Fair, Micro Jobs, RentMySkill

**Statistics Section**:
- Display total jobs posted, total applications, total freelance projects, total micro tasks completed, total skills listed

**Call-to-Action Section**:
- Provide sign-up prompt for new users

#### 3.2.2 Job Listings

**Search and Filter Section**:
- Provide keyword search bar
- Provide filters: location, job type, salary range, experience level, industry

**Job List Section**:
- Display all jobs list
- Display job cards with company logo, job title, location, salary range, posted date
- Provide pagination

#### 3.2.3 Job Details

**Job Information Section**:
- Display job title, company name, location, salary range, job type, experience level
- Display job description, responsibilities, requirements

**Company Information Section**:
- Display company logo, company name, company description
- Provide link to company profile

**Action Buttons**:
- Provide Apply Now button (requires login and subscription)
- Provide Save Job button (requires login)

#### 3.2.4 Freelance Marketplace

**Search and Filter Section**:
- Provide project search bar
- Provide filters: category, budget range, deadline, project type

**Project List Section**:
- Display all freelance projects
- Display project cards with project name, budget, deadline, lightning countdown timer, posted date
- Provide pagination

#### 3.2.5 Freelance Project Details

**Project Information Section**:
- Display project name, company name, budget, deadline, project type
- Display project description, requirements, deliverables
- Display lightning countdown timer

**Company Information Section**:
- Display company logo, company name, company description

**Action Buttons**:
- Provide Submit Bid button (requires login and subscription, available only during lightning window)
- Provide Save Project button (requires login)

#### 3.2.6 Pricing

**Subscription Plans Section**:
- Display job seeker subscription plans: Free, Basic, Premium
- Display plan features, pricing, application quotas, bid quotas, micro task access, RentMySkill access
- Provide Subscribe button

**Employer Pricing Section**:
- Display message: Employers post jobs and freelance projects for free after verification

#### 3.2.7 About

**Company Information Section**:
- Display platform mission, vision, values
- Display team information

#### 3.2.8 Contact

**Contact Form Section**:
- Input name, email, subject, message
- Provide Submit button

**Contact Information Section**:
- Display email address, phone number, office address

#### 3.2.9 Login

**Login Form Section**:
- Input email and password
- Provide Login button
- Provide Forgot Password link
- Provide Sign Up link

#### 3.2.10 Register

**Registration Form Section**:
- Input name, email, password, confirm password
- Select user type: Job Seeker, Employer
- Provide Register button
- Provide Login link

#### 3.2.11 Password Reset

**Password Reset Form Section**:
- Input email address
- Provide Send Reset Link button

#### 3.2.12 Company Profile (Public)

**Company Information Section**:
- Display company logo, company name, industry, location, website
- Display company description, mission, values

**Posted Jobs Section**:
- Display all jobs posted by company
- Display job cards

**Posted Freelance Projects Section**:
- Display all freelance projects posted by company
- Display project cards

#### 3.2.13 Blog Home

**Featured Articles Section**:
- Display featured blog articles
- Display article cards with featured image, title, excerpt, author, published date

**Latest Articles Section**:
- Display latest blog articles
- Provide pagination

**Categories Section**:
- Display all blog categories
- Provide category filtering

#### 3.2.14 Blog Article

**Article Content Section**:
- Display article title, author, published date, featured image
- Display article content

**Related Articles Section**:
- Display related articles from same category

#### 3.2.15 Blog Category

**Category Articles Section**:
- Display all articles in selected category
- Display article cards
- Provide pagination

#### 3.2.16 News Home

**News List Section**:
- Display all news articles
- Display news cards with title, excerpt, published date, category
- Provide category filtering: Platform Updates, Company News, Media Coverage
- Provide pagination

#### 3.2.17 News Article Details

**News Content Section**:
- Display news title, published date, category
- Display news content

**Related News Section**:
- Display related news articles

#### 3.2.18 Global Career Fair Event Page

**Route Access Rules**:
- All following URL paths must access event page normally without redirecting to home:
  + /events
  + /career-fair
  + /virtual-career-fair
  + /global-career-fair
  + /job-fair

**Event Overview Section**:
- Display event name, date, time, description
- Display registration fee: ₹100
- Provide Register button (requires login and payment)

**Company Directory Section**:
- Display all participating companies with logos
- Provide search and filter options

**Event Schedule Section**:
- Display event timeline and activities

**Event Registration Section**:
- Input participant name, email, phone number
- Provide payment gateway integration
- Provide Complete Registration button

#### 3.2.19 Micro Jobs Home (Redesigned)

**Hero Section**:
- Display page title: Earn Money with Micro Jobs
- Display subtitle: Complete simple tasks in minutes and get paid instantly
- Display subscription status banner for logged-in users
- Display upgrade prompt for free-tier users
- Provide task search bar
- Provide category filters
- Provide earnings filters
- Provide duration filters
- Provide difficulty filters

**AI Recommended Tasks Section** (for subscribed users):
- Display personalized task recommendations based on user profile and history
- Display AI task match score

**Task Categories Section**:
- Display all available categories with icons: Data Entry, AI Data Labeling, Voice Recording, Image Tagging, OCR Verification, Website Testing, Mobile App Testing, Surveys, Translation, Transcription, Online Research, Product Research, Store Verification, Price Collection, Store Photo Upload, Video Recording, Business Verification, Form Filling, College Notes Upload, Previous Year Papers Upload, Resume Review, Mystery Shopping, Photo Editing, Voice Notes, Background Removal, Tally Data Entry
- Provide category selection for filtering

**Task List Section** (redesigned cards):
- Display all available micro tasks in card layout
- Display task cards with:
  + Task title
  + Company name and verification badge
  + Category tag
  + Reward amount (₹50, ₹100, etc.) prominently displayed
  + Estimated time (5 mins, 10 mins, etc.)
  + Difficulty level indicator
  + Available slots counter
  + Deadline
  + Task rating stars
  + AI success probability badge
  + Subscription requirement indicator
- Provide Apply button (requires subscription)
- Provide Save Task button
- Display subscription upgrade prompt overlay for non-subscribed users
- Support pagination

**Call-to-Action Section**:
- Display sign-up prompt for non-logged-in users
- Display subscription upgrade prompt for free-tier users
- Display login or register links

#### 3.2.20 RentMySkill Home

**Hero Section**:
- Display page title: Monetize Your Skills
- Display subtitle: Offer services and earn money on your terms
- Provide skill search bar
- Display call-to-action buttons: Browse Skills, Offer Your Skill

**Featured Skills Section**:
- Display featured skill provider cards
- Display provider name, skill category, rating, hourly price

**Skill Categories Section**:
- Display all skill categories with icons
- Provide category selection for filtering

**How It Works Section**:
- Display steps for customers and skill providers

**Call-to-Action Section**:
- Display sign-up prompt for new users

#### 3.2.21 RentMySkill Search

**Search and Filter Section**:
- Provide keyword search bar
- Provide filters: Location, Online/Offline, Price range, Rating, Availability, Skill category, Available Now

**Skill Provider List Section**:
- Display all skill providers matching search criteria
- Display provider cards with profile photo, name, skill name, category, rating, hourly/daily/project price, location, online/offline status, Available Now badge
- Provide pagination

#### 3.2.22 RentMySkill Categories

**Categories List Section**:
- Display all skill categories
- Display category cards with icon, category name, provider count
- Provide category selection to filter providers

#### 3.2.23 RentMySkill Provider Profile (Public)

**Provider Information Section**:
- Display profile photo, provider name, skill name, category, rating, total reviews
- Display experience, description, location, online/offline availability
- Display hourly price, daily price, project price
- Display Available Now status

**Portfolio Section**:
- Display portfolio items with images, titles, descriptions

**Reviews Section**:
- Display customer reviews with rating, review text, date

**Action Buttons**:
- Provide Send Enquiry button (requires login)
- Provide Book Service button (requires login)

### 3.3 Protected Pages

#### 3.3.1 Job Seeker Dashboard

**Overview Section**:
- Display total applications submitted
- Display saved jobs count
- Display subscription status
- Display remaining application quotas
- Display remaining bid quotas
- Display micro jobs subscription status
- Display micro jobs earnings summary
- Display RentMySkill subscription status
- Display RentMySkill earnings summary

**AI Recommended Jobs Section**:
- Display personalized job recommendations

**Recent Applications Section**:
- Display recent job applications with status

**Quick Access Section**:
- Provide Resume Builder link
- Provide My Applications link
- Provide Saved Jobs link
- Provide Subscription Management link
- Provide Micro Jobs Dashboard link
- Provide RentMySkill Dashboard link

#### 3.3.2 Employer Dashboard

**Overview Section**:
- Display total jobs posted
- Display total freelance projects posted
- Display total micro tasks posted
- Display total applications received
- Display total bids received
- Display total task submissions received

**Recent Applications Section**:
- Display recent job applications

**Recent Bids Section**:
- Display recent freelance project bids

**Recent Task Submissions Section**:
- Display recent micro task submissions

**Quick Access Section**:
- Provide Post Job link
- Provide Post Freelance Project link
- Provide Post Micro Task link
- Provide Manage Applicants link
- Provide Quick Grant Panel link
- Provide Review Submissions link

#### 3.3.3 Profile Management

**Personal Information Section**:
- Input name, email, phone number, location
- Provide Update button

**Password Change Section**:
- Input current password, new password, confirm new password
- Provide Change Password button

#### 3.3.4 Resume Builder

**Resume Sections**:
- Personal Information
- Work Experience
- Education
- Skills
- Certifications
- Projects

**AI Assistance**:
- Provide AI suggestions for resume content
- Provide AI resume review and scoring

**Action Buttons**:
- Provide Save button
- Provide Download button

#### 3.3.5 My Applications

**Applications List Section**:
- Display all job applications
- Display application status: Pending, Reviewed, Shortlisted, Rejected
- Display job title, company name, application date
- Provide filter by status
- Support pagination

#### 3.3.6 Saved Jobs

**Saved Jobs List Section**:
- Display all saved jobs
- Display job cards
- Provide Remove button
- Support pagination

#### 3.3.7 Posted Jobs (Employer)

**Jobs List Section**:
- Display all posted jobs
- Display job status: Active, Closed, Draft
- Display job title, posted date, applications count
- Provide Edit button
- Provide Delete button
- Provide View Applicants button
- Support pagination

#### 3.3.8 Employer Verification

**Verification Form Section**:
- Input company name, registration number, tax ID, business address
- Upload company registration documents
- Provide Submit Verification button

**Verification Status Section**:
- Display verification status: Pending, Approved, Rejected
- Display rejection reason (if applicable)

#### 3.3.9 Company Profile Management (Employer)

**Company Information Section**:
- Input company name, industry, location, website, description
- Upload company logo
- Provide Update button

#### 3.3.10 Manage Applicants (Employer)

**Applicants List Section**:
- Display all applicants for selected job
- Display applicant name, application date, resume link
- Provide Shortlist button
- Provide Reject button
- Provide filter by status
- Support pagination

#### 3.3.11 Post Freelance Project (Employer)

**Project Information Section**:
- Input project name, description, requirements, deliverables
- Select project category
- Input budget, deadline
- Input lightning window duration
- Provide Post button

#### 3.3.12 My Freelance Projects (Employer)

**Projects List Section**:
- Display all posted freelance projects
- Display project status: Active, Completed, Expired, Draft
- Display project name, posted date, bids count
- Provide Edit button
- Provide Delete button
- Provide View Bids button
- Support pagination

#### 3.3.13 Quick Grant Panel (Employer)

**Bids List Section**:
- Display all bids for selected project, ranked by AI score
- Display bid amount, freelancer name, freelancer rating, AI match score
- Provide Award Project button
- Provide Reject button

#### 3.3.14 Live Bidding Dashboard (Freelancer)

**Active Projects Section**:
- Display all active freelance projects with lightning countdown
- Display project cards
- Provide Submit Bid button

**Bid Submission Form**:
- Input bid amount, proposal, estimated delivery time
- Provide Submit button

**Job Starter Kit Card Section**:
- Display large premium Job Starter Kit card with premium black background, deep purple gradients, subtle glassmorphism, soft glow effects
- Display header: JOB STARTER KIT
- Display headline: Complete 10 Jobs. Unlock Your Work Essentials.
- Display subtext: Complete verified freelance jobs through 360JobAI and unlock exclusive access to Laptop & Smartphone EMI options.
- Display large circular progress indicator: X/10 JOBS COMPLETED
- Display text under progress indicator: 10 verified jobs required to unlock
- Display premium animated progress bar
- Display locked state when jobs completed < 10:
  + Display subtle lock icon with purple glow
  + Display text: STARTER KIT LOCKED
  + Display message: Complete 10 verified jobs to unlock.
  + Provide COMPLETE JOBS button
- Display progress states when jobs completed = 1, 3, 5, 8, 9:
  + Display animated progress bar and percentage
  + Display jobs remaining count
- Display unlocked state when jobs completed = 10:
  + Transform card into premium celebration state
  + Display text: JOB STARTER KIT UNLOCKED
  + Display message: Congratulations! You completed 10 verified jobs.
  + Display subtle celebration animation, glow and animated gradient border
  + Provide UNLOCK NOW button as primary CTA

#### 3.3.15 My Bids (Freelancer)

**Bids List Section**:
- Display all submitted bids
- Display bid status: Pending, Accepted, Rejected
- Display project name, bid amount, submission date
- Provide filter by status
- Support pagination

#### 3.3.16 Messages

**Conversations List Section**:
- Display all conversations with employers or freelancers
- Display contact name, last message, timestamp

**Message Thread Section**:
- Display all messages in selected conversation
- Provide message input field
- Provide Send button

#### 3.3.17 Subscription Management

**Current Plan Section**:
- Display current subscription plan, features, expiry date
- Display remaining application quotas, bid quotas, micro jobs access status, RentMySkill access status

**Upgrade Plan Section**:
- Display available subscription plans
- Provide Upgrade button

**Payment History Section**:
- Display all subscription payments
- Display payment date, amount, status
- Support pagination

#### 3.3.18 AI Career Chatbot

**Chat Interface Section**:
- Display chat history
- Provide message input field
- Provide Send button

**AI Assistance**:
- Provide career guidance, resume tips, interview preparation, job search advice

#### 3.3.19 Event Participant Dashboard

**Registered Events Section**:
- Display all registered events
- Display event name, date, registration status

**Event Access Section**:
- Provide Join Event button on event day

#### 3.3.20 Virtual Booth

**Company Booth Section**:
- Display company logo, name, description
- Display available job vacancies
- Provide Apply button
- Provide Request Interview button

#### 3.3.21 Social Lounge

**Participants List Section**:
- Display all event participants
- Provide Connect button

**Chat Section**:
- Provide group chat functionality

#### 3.3.22 Interview Chat Interface

**Video Call Section**:
- Provide video call interface for instant interviews

**Chat Section**:
- Provide text chat during interview

#### 3.3.23 News Management (Admin)

**Create News Section**:
- Input news title, content, category
- Upload featured image
- Provide Publish button

**Edit News Section**:
- Edit news title, content, category
- Provide Update button

**Manage News Section**:
- Display all news articles
- Provide Edit button
- Provide Delete button
- Support pagination

#### 3.3.24 Blog Management (Admin)

**Create Article Section**:
- Input article title, content, category
- Upload featured image
- Provide Publish button

**Edit Article Section**:
- Edit article title, content, category
- Provide Update button

**Manage Articles Section**:
- Display all blog articles
- Provide Edit button
- Provide Delete button
- Support pagination

#### 3.3.25 Micro Jobs Dashboard

**Overview Section**:
- Display total earnings
- Display pending earnings
- Display available balance
- Display completed tasks count
- Display active tasks count
- Display daily streak count
- Display XP points
- Display achievement badges
- Display subscription status with upgrade prompt if needed

**AI Recommended Tasks Section** (for subscribed users):
- Display personalized task recommendations based on user profile and history
- Display AI task match score

**Active Tasks Section**:
- Display current in-progress tasks
- Display progress tracker for each task
- Provide Continue Task button
- Provide access to task message thread

**Available Tasks Section**:
- Display all available tasks
- Provide search and filter options
- Display task cards
- Display subscription requirement indicator
- Display upgrade prompt for non-subscribed users

**Quick Access Section**:
- Provide Wallet link
- Provide My Tasks link
- Provide Leaderboard link
- Provide Student Profile link
- Provide Subscription Management link

#### 3.3.26 Task Details Page (Redesigned)

**Task Information Section**:
- Display task title
- Display company name and verification badge
- Display category
- Display reward amount (₹) prominently
- Display estimated time
- Display difficulty level
- Display available slots
- Display deadline
- Display task rating
- Display AI success probability
- Display subscription requirement status

**Standardized Task Description Section**:
- Display task objective clearly
- Display step-by-step instructions in numbered format
- Display required skills
- Display required deliverables
- Display quality criteria
- Display example submissions (if available)

**Action Buttons**:
- Provide Apply for Task button (requires subscription)
- Display subscription upgrade prompt for non-subscribed users
- Provide Save Task button

**Similar Tasks Section**:
- Display related tasks from same category

#### 3.3.27 Task Message Thread

**Message Thread Header**:
- Display task title
- Display company name
- Display task status
- Display reward amount

**Job Details Delivery Section**:
- Display complete task description
- Display step-by-step instructions
- Display required deliverables
- Display deadline
- Display quality criteria

**Message History Section**:
- Display all messages between worker and employer
- Display message timestamp
- Display sender name
- Display message content
- Display uploaded files/deliverables inline

**Message Input Section**:
- Provide text input field for messages
- Provide file upload button for deliverables
- Support multiple file types: images, documents, videos, audio
- Display upload progress indicator
- Provide Send button

**Deliverables Upload Section**:
- Display uploaded deliverables list
- Display file name, type, size, upload timestamp
- Provide preview for images and videos
- Provide download link for files
- Display AI quality check feedback for uploads

**Task Status Indicator**:
- Display current task status: In Progress, Submitted, Under Review, Approved, Rejected
- Display status change notifications

**Action Buttons**:
- Provide Submit Task button (after uploading deliverables)
- Provide Mark as Complete button (for employer)
- Provide Request Revision button (for employer)

#### 3.3.28 My Tasks

**Tabs**:
- Active Tasks
- Submitted Tasks
- Approved Tasks
- Rejected Tasks
- Saved Tasks

**Task List**:
- Display tasks under each tab
- Display task status
- Display submission date
- Display approval/rejection date
- Display earnings for approved tasks
- Provide View Details button
- Provide Open Message Thread button
- Provide Resubmit button (for rejected tasks)

#### 3.3.29 Wallet

**Balance Section**:
- Display total earnings
- Display pending earnings
- Display available balance

**Withdrawal Section**:
- Provide withdrawal method selection: UPI, Bank Account
- Input withdrawal amount
- Provide Withdraw button
- Display minimum withdrawal amount
- Display withdrawal processing time

**Transaction History Section**:
- Display all transactions
- Display transaction date, type, amount, status
- Provide filter by date range and transaction type
- Support pagination

**Payment Status Section**:
- Display pending payments
- Display completed payments
- Display failed payments

#### 3.3.30 Post Micro Task (Task Employer)

**Task Information Section**:
- Input task title
- Select category
- Input standardized task description using template
- Input step-by-step instructions
- Input required skills
- Input required deliverables
- Input quality criteria

**Task Settings Section**:
- Input reward amount per task (₹)
- Input number of participants
- Input estimated time
- Select difficulty level
- Input deadline

**Upload Instructions Section**:
- Upload instruction files, images, videos

**Action Buttons**:
- Provide Save as Draft button
- Provide Publish Task button

#### 3.3.31 My Posted Tasks (Task Employer)

**Tasks List Section**:
- Display all posted tasks
- Display task status: Active, Completed, Expired, Draft
- Display task title, category, reward amount, participants, deadline
- Provide Edit button
- Provide Delete button
- Provide View Submissions button
- Provide View Message Threads button

#### 3.3.32 Review Submissions (Task Employer)

**Submissions List Section**:
- Display all submissions for selected task
- Display submission date, worker name, submission status
- Provide View Message Thread button

**Submission Review Interface**:
- Display worker profile
- Display message thread with deliverables
- Display AI quality score
- Provide Approve button
- Provide Request Revision button
- Provide Reject button
- Input rejection reason or revision request

**Bulk Actions Section**:
- Provide Select All checkbox
- Provide Bulk Approve button
- Provide Bulk Reject button

#### 3.3.33 Student Profile

**Profile Information Section**:
- Display student name
- Display student verification badge
- Display total earnings
- Display completed tasks count
- Display XP points
- Display level

**Achievements Section**:
- Display earned achievement badges
- Display badge name and description

**Daily Streak Section**:
- Display current streak count
- Display streak rewards earned

**Referral Section**:
- Display referral code
- Display referral rewards earned
- Display successful referrals count

**Daily Challenges Section**:
- Display active daily challenges
- Display challenge progress
- Display challenge rewards

#### 3.3.34 Leaderboard

**Leaderboard Tabs**:
- Daily Leaderboard
- Weekly Leaderboard
- Monthly Leaderboard
- All-Time Leaderboard

**Leaderboard List Section**:
- Display user rank, name, XP points, earnings
- Highlight current user position
- Display top 100 users

#### 3.3.35 Micro Jobs Admin Panel

**Approve Tasks Section**:
- Display all tasks pending approval
- Display task details
- Provide Approve button
- Provide Reject button
- Input rejection reason

**Review Submissions Section**:
- Display flagged submissions
- Display submission details
- Provide Approve button
- Provide Reject button

**Verify Companies Section**:
- Display companies pending verification
- Display company details
- Provide Verify button
- Provide Reject button

**Verify Users Section**:
- Display users pending verification
- Display user details and KYC documents
- Provide Verify button
- Provide Reject button

**Fraud Detection Section**:
- Display flagged users and tasks
- Display fraud detection alerts
- Provide Investigate button
- Provide Ban User button

**Payment Management Section**:
- Display pending withdrawals
- Display withdrawal details
- Provide Approve Withdrawal button
- Provide Reject Withdrawal button

**Reports & Analytics Section**:
- Display total tasks posted
- Display total tasks completed
- Display total earnings paid
- Display active users count
- Display fraud detection metrics
- Provide Export Report button

#### 3.3.36 Job Starter Kit Unlock Page

**Hero Section**:
- Display premium black background with deep purple gradients
- Display headline: Your Work. Your Tools. Your Next Step.
- Display subtitle: Choose the device that helps you work better with 360JobAI.

**Device Selection Section**:
- Display two large premium cards side-by-side:
  + Card 1: LAPTOP
    - Display laptop icon
    - Display text: Upgrade your work setup with flexible EMI options.
    - Provide EXPLORE LAPTOPS button
  + Card 2: SMARTPHONE
    - Display smartphone icon
    - Display text: Stay connected and work from anywhere.
    - Provide EXPLORE SMARTPHONES button
- Use realistic premium laptop and smartphone visuals
- Apply glassmorphism, soft glow effects, modern rounded cards
- Apply premium hover animation on cards

**Compliance Note Section**:
- Display small text: Financing/EMI options are subject to KYC, eligibility and financing partner approval.

#### 3.3.37 Job Starter Kit Device Selection Page

**Device List Section**:
- Display all available devices (laptops or smartphones based on user selection)
- Display device cards with:
  + Large product image
  + Product name
  + Starting price
  + EMI information if available
  + Clean specification highlights
  + Premium hover animation
  + CTA button
- Apply premium black background, deep purple gradients, glassmorphism, soft glow effects
- Use clean white typography
- Use minimal gold/white highlights where appropriate
- Provide plenty of spacing

**Compliance Note Section**:
- Display small text: Financing/EMI options are subject to KYC, eligibility and financing partner approval.

#### 3.3.38 RentMySkill Create Skill Profile

**Skill Information Section**:
- Input skill name
- Select skill category
- Input skill description
- Input experience
- Input hourly price, daily price, project price
- Select location
- Select online/offline availability
- Toggle Available Now status

**AI Assistance**:
- Provide AI skill description generator
- Provide AI profile optimization suggestions
- Provide AI suggested pricing based on category and location

**Portfolio Section**:
- Upload portfolio items with images, titles, descriptions
- Provide Add Portfolio Item button

**Action Buttons**:
- Provide Save as Draft button
- Provide Publish Skill button

#### 3.3.39 RentMySkill My Skills

**Skills List Section**:
- Display all created skills
- Display skill status: Active, Draft, Paused
- Display skill name, category, hourly price, total bookings, rating
- Provide Edit button
- Provide Delete button
- Provide Pause/Resume button
- Support pagination

#### 3.3.40 RentMySkill My Requests

**Tabs**:
- Pending Requests
- Accepted Requests
- Rejected Requests
- Completed Requests

**Requests List Section**:
- Display all requests under each tab
- Display customer name, skill name, request date, status
- Provide View Details button
- Provide Accept button (for pending requests)
- Provide Reject button (for pending requests)
- Provide Open Chat button
- Support pagination

#### 3.3.41 RentMySkill My Bookings

**Tabs**:
- Upcoming Bookings
- Completed Bookings
- Cancelled Bookings

**Bookings List Section**:
- Display all bookings under each tab
- Display provider name, skill name, booking date, status
- Provide View Details button
- Provide Open Chat button
- Provide Leave Review button (for completed bookings)
- Support pagination

#### 3.3.42 RentMySkill Earnings Dashboard

**Earnings Overview Section**:
- Display total earnings
- Display pending earnings
- Display available balance
- Display completed bookings count

**Earnings Chart Section**:
- Display earnings over time chart

**Transaction History Section**:
- Display all transactions
- Display transaction date, customer name, skill name, amount, status
- Provide filter by date range
- Support pagination

#### 3.3.43 RentMySkill Reviews

**Reviews List Section**:
- Display all reviews received
- Display customer name, rating, review text, date
- Display average rating
- Support pagination

#### 3.3.44 RentMySkill Chat Interface

**Conversations List Section**:
- Display all conversations with customers or providers
- Display contact name, last message, timestamp

**Message Thread Section**:
- Display all messages in selected conversation
- Provide message input field
- Provide Send button

#### 3.3.45 RentMySkill Admin Panel

**Manage Skills Section**:
- Display all skills
- Display skill name, provider name, category, status
- Provide View Details button
- Provide Approve button
- Provide Reject button
- Support pagination

**Manage Categories Section**:
- Display all skill categories
- Provide Add Category button
- Provide Edit button
- Provide Delete button

**Approve/Reject Listings Section**:
- Display skills pending approval
- Display skill details
- Provide Approve button
- Provide Reject button
- Input rejection reason

**Verify Providers Section**:
- Display providers pending verification
- Display provider details
- Provide Verify button
- Provide Reject button

**Manage Reported Profiles Section**:
- Display reported profiles
- Display report details
- Provide Investigate button
- Provide Ban User button

**Manage Reviews Section**:
- Display all reviews
- Display review details
- Provide Delete button (for inappropriate reviews)

**View Bookings Section**:
- Display all bookings
- Display booking details
- Provide filter by status
- Support pagination

**Analytics Section**:
- Display total skills listed
- Display total bookings
- Display total earnings
- Display active providers count
- Display active customers count
- Provide Export Report button

## 4. Business Rules and Logic

### 4.1 User Registration and Authentication

- Users register with email and password
- Users select user type: Job Seeker or Employer
- Email verification required after registration
- Users login with email and password
- Password reset via email link

### 4.2 Job Seeker Subscription

- Job seekers require active subscription to apply for jobs, submit bids, access micro jobs, and access RentMySkill features
- Subscription plans: Free (0 applications, 0 bids, no micro jobs access, no RentMySkill access), Basic (10 applications/month, 5 bids/month, micro jobs access, basic RentMySkill access), Premium (unlimited applications, unlimited bids, micro jobs access, advanced RentMySkill access)
- Subscription payment processed via payment gateway
- Subscription auto-renews monthly
- Application and bid quotas reset monthly
- Micro jobs access and RentMySkill access controlled by subscription tier

### 4.3 Employer Verification

- Employers must complete verification before posting jobs, freelance projects, or micro tasks
- Verification requires company registration documents
- Admin reviews and approves verification requests
- Verified employers post jobs and projects for free

### 4.4 Job Posting and Application

- Employers post jobs with title, description, requirements, salary range, location
- Jobs appear in public job listings after posting
- Job seekers browse and search jobs
- Job seekers apply for jobs (requires active subscription)
- Application consumes one application quota
- Employers view applicants and manage applications

### 4.5 Freelance Marketplace and Bidding

- Employers post freelance projects with title, description, budget, deadline, lightning window duration
- Projects appear in freelance marketplace with countdown timer
- Freelancers submit bids during lightning window (requires active subscription)
- Bid submission consumes one bid quota
- Lightning window expires after set duration
- Employers view bids ranked by AI score in Quick Grant Panel
- Employers award project to selected freelancer with one click
- Accepted freelancer and employer communicate via direct messages

### 4.6 AI Features

- AI recommends jobs based on job seeker profile and preferences
- AI scores and ranks freelance bids based on proposal quality and freelancer profile
- AI chatbot provides career guidance and job search advice
- AI resume builder suggests content and reviews resume quality
- AI recommends micro tasks based on user profile and history
- AI provides quality review feedback during task submission
- AI detects fraud and duplicate submissions
- AI generates skill descriptions for RentMySkill profiles
- AI optimizes RentMySkill profiles
- AI suggests pricing for RentMySkill services
- AI recommends skill categories
- AI matches customer requirements with skill providers
- AI generates service titles and portfolio descriptions

### 4.7 Virtual Career Fair Events

- Platform hosts global virtual career fair events
- Visitors register for events with ₹100 registration fee
- Payment processed via payment gateway
- Registered participants access event on event day
- Participants browse participating companies with logos
- Participants apply for jobs at virtual booths
- Participants request instant interviews on same day
- Instant interviews conducted via video call interface

### 4.8 Blog and News

- Admins create and publish blog articles
- Blog articles categorized by topic
- Visitors browse and read blog articles
- Admins create and publish news articles
- News articles categorized: Platform Updates, Company News, Media Coverage
- Visitors browse and read news articles

### 4.9 Micro Jobs Module

#### 4.9.1 Subscription-Based Access Control
- Only users with active paid subscription (Basic or Premium) can apply for micro tasks
- Free-tier users can browse micro jobs but cannot apply
- System displays subscription upgrade prompt when free-tier users attempt to apply
- Upgrade prompt redirects to Pricing page
- Subscription status checked before allowing task application
- Task application button disabled for non-subscribed users with overlay message

#### 4.9.2 Task Worker Registration
- Users register and login to access micro jobs
- Task workers can be job seekers, freelancers, or students
- Task worker profile separate from job seeker profile

#### 4.9.3 Task Posting
- Task employers complete company verification before posting tasks
- Task employers create tasks with title, description, instructions, category, reward amount, participants, deadline
- Task descriptions follow standardized template format
- Tasks require admin approval to appear in public listings
- Task employers can edit or delete tasks before receiving submissions

#### 4.9.4 Task Discovery
- All users browse Micro Jobs Home page
- Logged-in subscribed users see AI recommended tasks based on profile and history
- Users search and filter tasks by category, earnings, duration, difficulty
- Task cards display all key information and subscription requirement
- Non-subscribed users see upgrade prompts on task cards

#### 4.9.5 Real Task Workflow with Message Thread
- Task worker applies for task (requires subscription)
- System creates dedicated message thread between worker and employer
- System delivers complete job details in first message
- Worker and employer communicate via message thread
- Worker uploads deliverables directly in message interface
- Worker can upload multiple files: images, documents, videos, audio
- AI quality checker provides real-time feedback on uploads
- Worker submits task via message thread
- Employer reviews deliverables in message thread
- Employer can request revisions via message thread
- Worker resubmits revised work in same message thread
- All communication and deliverables stored in message thread history

#### 4.9.6 Task Review
- Task employers review submissions in message threads
- Task employers view submitted deliverables and AI quality score
- Task employers approve or request revision or reject submissions
- Rejection or revision request requires input reason
- Approved submissions trigger payment to task worker
- Rejected submissions allow resubmission via message thread

#### 4.9.7 Earnings and Wallet
- Approved tasks credit earnings to task worker wallet
- Earnings transfer from pending balance to available balance after approval
- Task workers withdraw earnings via UPI or Bank Account
- Minimum withdrawal amount applies
- Withdrawal requests require admin approval
- High-value withdrawals require KYC verification

#### 4.9.8 Student Features
- Students earn daily streak rewards for consecutive task completion
- Students earn XP points for completing tasks
- Students unlock achievement badges for reaching milestones
- Students earn referral rewards for inviting friends
- Students complete daily challenges for rewards
- Leaderboard displays top students ranked by XP points and earnings
- Student verification badge displayed on profile

#### 4.9.9 Notifications
- Task workers receive notifications: new task available, task approved, task rejected, payment credited, reward earned, deadline reminder, revision requested
- Task employers receive notifications: new submission, task completed, task expired, message received
- Admins receive notifications: task pending approval, withdrawal pending approval, fraud alert

#### 4.9.10 Security
- Withdrawals above threshold require KYC verification
- System detects duplicate submissions
- System prevents spam submissions
- Secure payment workflow with admin approval
- User and company verification required

#### 4.9.11 Task Status Management
- Task statuses: Draft, Pending Approval, Active, Completed, Expired
- Draft: Task created but not published
- Pending Approval: Task submitted awaiting admin approval
- Active: Task approved and accepting submissions
- Completed: All participant slots filled
- Expired: Deadline passed

#### 4.9.12 Submission Status Management
- Submission statuses: Submitted, Under Review, Approved, Rejected, Revision Requested
- Submitted: Task worker submitted work
- Under Review: Task employer reviewing submission
- Approved: Submission accepted and payment credited
- Rejected: Submission rejected with reason
- Revision Requested: Employer requested changes

#### 4.9.13 Database Seeding for Load Testing
- System seeds 50,000 test micro tasks in database
- Test tasks distributed across all categories
- Test tasks include varied reward amounts, difficulty levels, deadlines
- Test tasks assigned to verified test employer accounts
- Test tasks marked as test data for identification
- Test tasks used for load testing and performance optimization

### 4.10 Job Starter Kit Feature

#### 4.10.1 Eligibility and Tracking
- Freelancers must complete 10 verified freelance jobs to unlock Job Starter Kit
- System tracks verified job completion count using backend data
- Verified job count increments only after employer confirms job completion and payment processed
- Frontend displays real-time progress based on backend verified count
- System prevents manipulation of job count via frontend or local storage

#### 4.10.2 Job Starter Kit Card Display
- Job Starter Kit card appears on Live Bidding Dashboard (Freelancer)
- Card displays premium design with black background, deep purple gradients, glassmorphism, soft glow effects
- Card displays header: JOB STARTER KIT
- Card displays headline: Complete 10 Jobs. Unlock Your Work Essentials.
- Card displays subtext: Complete verified freelance jobs through 360JobAI and unlock exclusive access to Laptop & Smartphone EMI options.
- Card displays large circular progress indicator showing X/10 JOBS COMPLETED
- Card displays animated progress bar

#### 4.10.3 Locked State (0-9 Jobs Completed)
- Card displays lock icon with purple glow
- Card displays text: STARTER KIT LOCKED
- Card displays message: Complete 10 verified jobs to unlock.
- Card provides COMPLETE JOBS button redirecting to Freelance Marketplace
- Card visually communicates locked state with reduced opacity and disabled appearance

#### 4.10.4 Progress States (1-9 Jobs Completed)
- Progress bar and percentage animate smoothly when verified job count changes
- Card displays jobs remaining count
- Card maintains locked appearance but shows progress visually

#### 4.10.5 Unlocked State (10 Jobs Completed)
- Card transforms into premium celebration state with animation
- Card displays text: JOB STARTER KIT UNLOCKED
- Card displays message: Congratulations! You completed 10 verified jobs.
- Card displays celebration animation, glow and animated gradient border
- Card provides UNLOCK NOW button as primary CTA
- Button redirects to Job Starter Kit Unlock Page

#### 4.10.6 Job Starter Kit Unlock Page
- Page displays premium hero section with headline: Your Work. Your Tools. Your Next Step.
- Page displays subtitle: Choose the device that helps you work better with 360JobAI.
- Page displays two large premium cards side-by-side:
  + Laptop card with icon, description, EXPLORE LAPTOPS button
  + Smartphone card with icon, description, EXPLORE SMARTPHONES button
- Page uses realistic premium device visuals
- Page applies glassmorphism, soft glow effects, modern rounded cards, premium hover animations
- Page displays compliance note: Financing/EMI options are subject to KYC, eligibility and financing partner approval.

#### 4.10.7 Device Selection Page
- Page displays all available devices based on user selection (laptops or smartphones)
- Device cards display large product image, product name, starting price, EMI information, specification highlights, CTA button
- Page applies premium black background, deep purple gradients, glassmorphism, soft glow effects, clean white typography, minimal gold/white highlights, plenty of spacing
- Page displays compliance note: Financing/EMI options are subject to KYC, eligibility and financing partner approval.

#### 4.10.8 EMI and Financing
- EMI options subject to KYC verification, eligibility assessment, financing partner approval
- System does not guarantee EMI approval or device availability
- System displays clear compliance messaging on all Job Starter Kit pages
- System does not use terms: Free Laptop, Free Phone, Guaranteed EMI, Guaranteed Approval

#### 4.10.9 Responsive Design
- Mobile: Stack all cards vertically, large touch-friendly buttons, keep progress indicator highly visible, smooth scrolling, no horizontal overflow
- Desktop: Spacious premium layout, two-column device cards, large cinematic hero section

#### 4.10.10 Animations
- Use subtle animations: Fade-in, Slide-up, Progress animation, Card hover elevation, Glow animation, Unlock transition, Celebration animation at 10/10
- Avoid overuse of animations

### 4.11 RentMySkill Module

#### 4.11.1 Subscription-Based Access Control
- RentMySkill features controlled by existing 360JobAI subscription system
- Free-tier users cannot create skill profiles or send enquiries
- Basic subscription users access basic RentMySkill functionality
- Premium subscription users access advanced RentMySkill functionality
- System displays subscription upgrade prompt when free-tier users attempt to access RentMySkill features
- Upgrade prompt redirects to existing Pricing page

#### 4.11.2 Skill Provider Registration
- Users with active subscription create skill profiles
- Skill providers input skill name, category, description, experience, portfolio, pricing, location, availability
- AI assists with skill description generation, profile optimization, pricing suggestions
- Skill profiles require admin approval before appearing in public listings

#### 4.11.3 Skill Discovery
- All users browse RentMySkill Home page
- Users search and filter skills by location, online/offline, price, rating, availability, category, Available Now status
- Skill provider cards display profile photo, name, skill name, category, rating, pricing, location, availability

#### 4.11.4 Enquiry and Booking Workflow
- Customers send enquiries to skill providers (requires subscription)
- Skill providers receive enquiry notifications
- Skill providers accept or reject enquiries
- Accepted enquiries enable chat between customer and provider
- Customers book services after discussion
- Booking details include service type, date, time, location, price

#### 4.11.5 Communication
- Customers and skill providers communicate via chat interface
- Chat supports text messages
- Notifications sent for new messages

#### 4.11.6 Service Completion and Reviews
- Customers mark service as completed after work finished
- Customers leave rating and review for skill provider
- Reviews displayed on skill provider profile
- Average rating calculated and displayed

#### 4.11.7 Earnings
- Skill providers receive 100% of customer payment
- Platform does not deduct commission
- Earnings tracked in RentMySkill Earnings Dashboard
- Earnings displayed as total earnings, pending earnings, available balance

#### 4.11.8 Admin Management
- Admins approve or reject skill listings
- Admins verify skill providers
- Admins manage reported profiles
- Admins manage reviews
- Admins view bookings and analytics

#### 4.11.9 Notifications
- Skill providers receive notifications: new enquiry, booking request, message received, review received
- Customers receive notifications: enquiry accepted, enquiry rejected, message received, booking confirmed
- Admins receive notifications: skill pending approval, profile reported

#### 4.11.10 Security
- Skill provider verification required for high-value services
- System detects fraudulent profiles
- Report and block functionality available
- Admin reviews reported profiles and takes action

## 5. Exceptions and Edge Cases

| Scenario | Handling |
|----------|----------|
| User attempts to apply for job without active subscription | Display message \"Subscription required to apply for jobs\" and redirect to Pricing page |
| User attempts to submit bid without active subscription | Display message \"Subscription required to submit bids\" and redirect to Pricing page |
| User attempts to apply for micro task without active subscription | Display subscription upgrade prompt overlay with message \"Upgrade to Basic or Premium to apply for micro jobs\" and redirect to Pricing page |
| Free-tier user clicks Apply button on micro task | Display modal with subscription benefits and upgrade options |
| User attempts to submit bid after lightning window expires | Display message \"Bidding window closed\" |
| User attempts to apply for job with exhausted application quota | Display message \"Application quota exhausted. Upgrade plan or wait for monthly reset\" |
| User attempts to submit bid with exhausted bid quota | Display message \"Bid quota exhausted. Upgrade plan or wait for monthly reset\" |
| Employer attempts to post job without verification | Display message \"Complete verification to post jobs\" and redirect to Verification page |
| Employer attempts to post freelance project without verification | Display message \"Complete verification to post projects\" and redirect to Verification page |
| User searches for jobs with no matching results | Display \"No jobs found\" message and suggest adjusting filters |
| User searches for freelance projects with no matching results | Display \"No projects found\" message and suggest adjusting filters |
| User attempts to register for event without payment | Display message \"Payment required to register for event\" |
| User attempts to access event before event date | Display message \"Event access opens on 2026-08-XX\" |
| User attempts to request interview without applying for job | Display message \"Please apply for job first to request interview\" |
| Payment gateway fails during subscription payment | Display error message \"Payment failed. Please try again\" |
| Payment gateway fails during event registration payment | Display error message \"Payment failed. Please try again\" |
| User uploads resume file exceeding size limit | Display error message \"File size exceeds limit\" |
| User uploads unsupported resume file format | Display error message \"Unsupported file format\" |
| Employer deletes job with existing applications | Display confirmation dialog and warn about existing applications |
| Employer deletes freelance project with existing bids | Display confirmation dialog and warn about existing bids |
| User attempts to start task without login | Redirect to Login page |
| Task worker attempts to submit task without required files | Display validation error message |
| Task worker attempts to submit task after deadline | Display message \"Task deadline passed\" |
| Task worker attempts to submit duplicate task | Display message \"You have already submitted this task\" |
| Task employer attempts to post task without verification | Display message \"Complete verification to post tasks\" and redirect to Verification page |
| Task employer attempts to delete task with existing submissions | Display confirmation dialog and warn about pending submissions |
| Task worker attempts to withdraw below minimum amount | Display error message \"Minimum withdrawal amount is ₹X\" |
| Task worker attempts to withdraw with insufficient balance | Display error message \"Insufficient balance\" |
| Withdrawal request fails during processing | Display error message and prompt retry |
| Task submission fails due to network error | Display error message \"Connection lost. Check network and retry\" |
| AI quality checker unable to provide feedback | Display message \"Quality check unavailable. Submit anyway?\" |
| Task employer rejects submission without reason | Display validation error \"Rejection reason required\" |
| Admin rejects task without reason | Display validation error \"Rejection reason required\" |
| User searches for micro tasks with no matching results | Display \"No tasks found\" message and suggest adjusting filters |
| Task worker views leaderboard with no data | Display \"Leaderboard coming soon\" message |
| Task worker attempts to refer without referral code | System auto-generates referral code |
| Task worker completes daily challenge after expiry | Display message \"Challenge expired. Check tomorrow for new challenges\" |
| Multiple task workers submit same task simultaneously | System processes submissions in order received, all valid submissions within slots accepted |
| Task employer approves submission but payment processing fails | Display error message and retry payment |
| Admin approves withdrawal but payment gateway fails | Display error message and mark withdrawal as failed |
| User attempts to access Micro Jobs Admin Panel without admin role | Display access denied message |
| Task worker uploads file exceeding size limit | Display error message \"File size exceeds limit\" |
| Task worker uploads unsupported file format | Display error message \"Unsupported file format\" |
| Task expires with pending submissions | All pending submissions marked as expired, no payment credited |
| Task worker account flagged for fraud | Account suspended, pending earnings frozen, display message \"Account under review\" |
| Task employer account flagged for fraud | Account suspended, active tasks paused, display message \"Account under review\" |
| Task worker uploads deliverables in message thread but network fails | Display error message \"Upload failed. Please retry\" and preserve message draft |
| Employer requests revision but worker does not respond | System sends reminder notification after 24 hours |
| Message thread exceeds storage limit | Display warning and prompt to complete task or archive old messages |
| Worker submits task via message thread without uploading deliverables | Display validation error \"Please upload required deliverables before submitting\" |
| Employer and worker send messages simultaneously | System timestamps and orders messages correctly |
| Non-subscribed user attempts to open task message thread | Display subscription upgrade prompt |
| Freelancer with less than 10 verified jobs clicks UNLOCK NOW button | Display message \"Complete 10 verified jobs to unlock Job Starter Kit\" |
| Freelancer attempts to access Job Starter Kit Unlock Page without completing 10 jobs | Redirect to Live Bidding Dashboard with message \"Complete 10 verified jobs first\" |
| Freelancer completes 10th job but backend verification pending | Job Starter Kit card remains in locked state until backend confirms verification |
| Freelancer clicks EXPLORE LAPTOPS or EXPLORE SMARTPHONES button | Redirect to Device Selection Page with filtered device list |
| Device Selection Page displays no devices | Display message \"No devices available at the moment. Check back later.\" |
| Freelancer attempts to manipulate job count via frontend or local storage | System ignores frontend data and uses only backend verified count |
| Job Starter Kit card animation fails to load | Display static card with progress indicator and functional buttons |
| Freelancer accesses Job Starter Kit pages on mobile device | Display responsive mobile layout with stacked cards and large touch-friendly buttons |
| Free-tier user attempts to create skill profile | Display subscription upgrade prompt with message \"Upgrade to Basic or Premium to create skill profile\" and redirect to Pricing page |
| Free-tier user attempts to send enquiry | Display subscription upgrade prompt with message \"Upgrade to Basic or Premium to send enquiries\" and redirect to Pricing page |
| User searches for skills with no matching results | Display \"No skills found\" message and suggest adjusting filters |
| Skill provider attempts to publish skill without admin approval | Display message \"Skill pending admin approval\" |
| Customer attempts to book service without prior chat | Display message \"Please send enquiry and chat with provider first\" |
| Skill provider rejects enquiry without reason | Enquiry marked as rejected, customer notified |
| Customer leaves review without completing service | Display validation error \"Complete service first to leave review\" |
| Skill provider uploads portfolio item exceeding size limit | Display error message \"File size exceeds limit\" |
| Skill provider uploads unsupported portfolio file format | Display error message \"Unsupported file format\" |
| Admin rejects skill listing without reason | Display validation error \"Rejection reason required\" |
| User reports profile without reason | Display validation error \"Report reason required\" |
| Skill provider deletes skill with active bookings | Display confirmation dialog and warn about active bookings |
| Customer attempts to book service with unavailable provider | Display message \"Provider currently unavailable. Try again later\" |
| AI skill description generator fails | Display message \"AI unavailable. Write description manually\" |
| AI pricing suggestion fails | Display message \"AI unavailable. Set pricing manually\" |
| Skill provider account flagged for fraud | Account suspended, active skills paused, display message \"Account under review\" |
| Customer account flagged for fraud | Account suspended, active bookings cancelled, display message \"Account under review\" |
| User attempts to access RentMySkill Admin Panel without admin role | Display access denied message |

## 6. Acceptance Criteria

1. User registers as job seeker and completes profile setup
2. User browses job listings and applies search filters
3. User views job details and clicks Apply Now button
4. User subscribes to Basic plan and completes payment
5. User applies for job, application quota decreases
6. User browses freelance marketplace and views projects with countdown timer
7. User submits bid during lightning window, bid quota decreases
8. Employer completes verification and posts job
9. Employer posts freelance project with lightning window
10. Employer views bids in Quick Grant Panel and awards project
11. Accepted freelancer and employer communicate via Messages
12. User interacts with AI chatbot and receives career guidance
13. User builds resume using AI Resume Builder
14. User registers for virtual career fair event and completes ₹100 payment
15. User accesses event on event day and browses company directory
16. User applies for job at virtual booth and requests instant interview
17. User conducts instant interview via video call interface
18. User browses blog articles and reads career insights
19. User browses news page and reads platform updates
20. Admin creates and publishes blog article
21. Admin creates and publishes news article
22. User browses Micro Jobs Home and views task categories
23. User applies search and filters to find relevant tasks
24. Subscribed user views AI recommended tasks on dashboard
25. User clicks task card and views redesigned Task Details page
26. User with active subscription clicks Apply for Task button
27. System creates message thread and delivers job details
28. User and employer communicate via message thread
29. User uploads deliverables in message interface
30. User receives AI quality feedback on uploads
31. User submits task via message thread
32. Task employer reviews deliverables in message thread
33. Task employer approves task
34. Task worker receives task approval notification
35. Earnings credited to task worker wallet
36. Task worker views wallet balance and transaction history
37. Task worker initiates withdrawal via UPI or Bank Account
38. Admin approves withdrawal request
39. Payment processing completes, task worker receives funds
40. Student completes daily tasks and earns streak rewards
41. Student earns XP points and unlocks achievement badges
42. Student views leaderboard and checks ranking
43. Student refers friend and earns referral reward
44. Task employer completes verification and posts micro task using standardized template
45. Admin approves task, task appears in public listings
46. Task employer receives submission notification
47. Task employer reviews submission in message thread and requests revision with reason
48. Task worker receives revision request notification and resubmits in message thread
49. Task employer approves resubmitted task
50. Student completes daily challenge and earns reward
51. Admin views fraud detection alerts and investigates flagged users
52. Admin bans fraudulent user account
53. Admin views reports and analytics for Micro Jobs module
54. User navigates to Micro Jobs from sidebar
55. User accesses /events path and views event page normally
56. User accesses /career-fair path and views event page normally
57. User accesses /virtual-career-fair path and views event page normally
58. User accesses /global-career-fair path and views event page normally
59. User accesses /job-fair path and views event page normally
60. Free-tier user attempts to apply for micro task and sees subscription upgrade prompt
61. Free-tier user clicks upgrade prompt and redirects to Pricing page
62. User upgrades subscription and gains micro jobs access
63. Database contains 50,000 seeded test micro tasks for load testing
64. System performs load testing with 50,000 test tasks successfully
65. Freelancer with 0 verified jobs views Job Starter Kit card in locked state on Live Bidding Dashboard
66. Freelancer completes 1st verified job, Job Starter Kit card progress updates to 1/10
67. Freelancer completes 5th verified job, Job Starter Kit card progress updates to 5/10 with animated progress bar
68. Freelancer completes 10th verified job, Job Starter Kit card transforms to unlocked state with celebration animation
69. Freelancer clicks UNLOCK NOW button and redirects to Job Starter Kit Unlock Page
70. Freelancer views Job Starter Kit Unlock Page with premium hero section and two device cards
71. Freelancer clicks EXPLORE LAPTOPS button and redirects to Device Selection Page with laptop list
72. Freelancer clicks EXPLORE SMARTPHONES button and redirects to Device Selection Page with smartphone list
73. Freelancer views Device Selection Page with premium device cards displaying product images, prices, EMI information, specifications
74. Freelancer views compliance note on Job Starter Kit Unlock Page and Device Selection Page
75. Freelancer accesses Job Starter Kit pages on mobile device and views responsive layout
76. System prevents freelancer from accessing Job Starter Kit Unlock Page without completing 10 verified jobs
77. System uses backend verified job count to determine Job Starter Kit eligibility
78. System ignores frontend or local storage manipulation attempts for job count
79. User navigates to RentMySkill from main navigation
80. User accesses /rent-my-skill path and views RentMySkill Home page
81. User browses skill categories and views skill providers
82. User applies search and filters to find relevant skills
83. User views skill provider profile with portfolio, reviews, pricing, availability
84. User with active subscription sends enquiry to skill provider
85. Skill provider receives enquiry notification
86. Skill provider accepts enquiry
87. Customer and skill provider communicate via chat interface
88. Customer books service after discussion
89. Customer marks service as completed
90. Customer leaves rating and review for skill provider
91. Skill provider views review on profile
92. Skill provider with active subscription creates skill profile
93. Skill provider inputs skill details, pricing, portfolio, availability
94. AI generates skill description and suggests pricing
95. Skill provider publishes skill
96. Admin approves skill listing
97. Skill appears in public RentMySkill listings
98. Skill provider views earnings dashboard
99. Skill provider receives 100% of customer payment
100. Admin manages skills, categories, providers, reviews, bookings, analytics
101. Free-tier user attempts to create skill profile and sees subscription upgrade prompt
102. Free-tier user attempts to send enquiry and sees subscription upgrade prompt
103. User upgrades subscription and gains RentMySkill access
104. System displays RentMySkill features in existing subscription plans on Pricing page

## 7. Out of Scope for This Release

- Advanced analytics and reporting dashboard for job seekers
- Multi-language support
- Mobile native applications
- Video resume upload
- Skills assessment tests
- Background check integration
- Social media login
- Job seeker referral program
- Applicant tracking system integration
- Email notification customization
- Advanced search with boolean operators
- Salary negotiation tools
- Interview scheduling automation
- Company reviews and ratings system
- Job alert email customization
- Resume parsing from PDF
- Employer bulk job posting
- Employer candidate database search
- Video interview recording
- Event replay functionality
- Live chat support during events
- Networking features in Social Lounge
- Company presentation slides in Virtual Booth
- Event analytics dashboard
- Multi-day event support
- Breakout room functionality
- Event sponsorship tiers
- Exhibitor lead capture tools
- Post-event surveys
- Event certificate generation
- Blog commenting system
- Blog newsletter subscription
- Blog author profiles
- News RSS feed
- News push notifications
- News social media sharing
- Blog SEO optimization tools
- News content scheduling
- Blog analytics dashboard
- News media kit download
- Advanced analytics and reporting dashboard for task workers
- Multi-language support for micro jobs
- Mobile native application for micro jobs
- Escrow payment system for micro jobs
- Milestone-based payment tracking for micro jobs
- Dispute resolution system for micro jobs
- Rating and review system for task workers
- Third-party task completion verification
- Contract generation for completed tasks
- Annual or quarterly subscription billing for task workers
- Team or enterprise task posting plans
- Gift subscriptions or referral discounts for task workers
- Prorated refunds for task worker subscription cancellation
- Invoice generation for task payments
- Multiple payment gateway support beyond Stripe
- Trial period for task worker subscriptions
- Advanced task reminder customization
- Company profile verification badges beyond basic verification
- Comment moderation and flagging system for tasks
- Skills assessment tests and badges for task workers
- Referral program for task employers
- Applicant tracking system integration for tasks
- Background check integration for task workers
- Social media integration for task sharing
- Task worker portfolio and multi-author support
- Task newsletter subscription
- Task analytics and performance tracking for workers
- Task content version control and revision history
- Task tagging system beyond categories
- Task RSS feed
- Video tutorials for task completion
- Live chat support for task workers
- Automated task assignment based on AI matching
- Bulk task posting for employers
- Task templates for common task types
- Integration with external task platforms
- Cryptocurrency payment support
- Gamification leaderboard prizes and rewards
- Task worker certification programs
- Task employer reputation scoring
- Task worker insurance or protection plans
- Tax reporting and documentation for earnings
- Multi-currency support for task payments
- Task worker time tracking and productivity tools
- Task employer dashboard mobile app
- Automated fraud detection machine learning model training
- Task worker community forum
- Task employer onboarding video tutorials
- Integration with accounting software for task payments
- Task worker performance analytics dashboard
- Task employer bulk approve/reject tools
- Task worker skill-based task recommendations
- Task employer task performance analytics
- Task worker earnings forecasting tool
- Task employer budget management tools
- Task worker tax withholding options
- Task employer invoice generation for task payments
- Task worker payment history export
- Task employer submission quality analytics
- Task worker task completion time tracking
- Task employer worker performance scoring
- Task worker dispute resolution process
- Task employer task reposting automation
- Task worker earnings milestone notifications
- Task employer task completion rate analytics
- Task worker skill development recommendations
- Task employer worker retention analytics
- Job Starter Kit admin dashboard
- Job Starter Kit analytics and reporting
- Job Starter Kit device inventory management
- Job Starter Kit EMI payment tracking
- Job Starter Kit device delivery tracking
- Job Starter Kit customer support chat
- Job Starter Kit device warranty management
- Job Starter Kit device insurance options
- Job Starter Kit device trade-in program
- Job Starter Kit device upgrade options
- Job Starter Kit referral rewards
- Job Starter Kit loyalty program
- Job Starter Kit device comparison tool
- Job Starter Kit device reviews and ratings
- Job Starter Kit device wishlist
- Job Starter Kit device pre-order functionality
- Job Starter Kit device financing calculator
- Job Starter Kit device EMI payment reminders
- Job Starter Kit device return and refund policy
- Job Starter Kit device repair and maintenance services
- RentMySkill video call integration for consultations
- RentMySkill calendar integration for scheduling
- RentMySkill automated booking confirmation emails
- RentMySkill payment gateway integration for direct payments
- RentMySkill escrow payment system
- RentMySkill dispute resolution system
- RentMySkill contract generation for services
- RentMySkill insurance or protection plans for customers
- RentMySkill background check integration for providers
- RentMySkill certification verification for providers
- RentMySkill multi-language support
- RentMySkill mobile native application
- RentMySkill social media integration for profile sharing
- RentMySkill referral program for customers
- RentMySkill loyalty program for repeat customers
- RentMySkill advanced analytics dashboard for providers
- RentMySkill automated tax reporting for earnings
- RentMySkill multi-currency support
- RentMySkill time tracking tools for hourly services
- RentMySkill invoice generation for completed services
- RentMySkill payment history export for providers
- RentMySkill customer relationship management tools
- RentMySkill automated follow-up messages
- RentMySkill service packages and bundles
- RentMySkill subscription plans for customers
- RentMySkill gift cards or vouchers
- RentMySkill promotional campaigns and discounts
- RentMySkill affiliate marketing program
- RentMySkill integration with external booking platforms
- RentMySkill API for third-party integrations
- RentMySkill white-label solution for enterprises
- RentMySkill franchise or partner program
- RentMySkill community forum for providers and customers
- RentMySkill knowledge base and help center
- RentMySkill live chat support
- RentMySkill video tutorials for providers
- RentMySkill webinars and training sessions
- RentMySkill certification programs for providers
- RentMySkill provider verification badges beyond basic verification
- RentMySkill advanced fraud detection and prevention
- RentMySkill insurance coverage for services
- RentMySkill legal compliance and contract templates
- RentMySkill data privacy and GDPR compliance tools