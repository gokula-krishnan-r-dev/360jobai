import React, { useState } from 'react';
import MainLayout from '@/components/layouts/MainLayout';
import PageMeta from '@/components/common/PageMeta';
import { buildBreadcrumbJsonLd, buildFaqPageJsonLd } from '@/lib/seo';
import { ChevronDown, ChevronUp, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface FAQItem {
  q: string;
  a: string;
  category: string;
}

const FAQ_ITEMS: FAQItem[] = [
  // Getting started
  { category: 'Getting Started', q: 'What is 360JobAI?', a: '360JobAI is an AI-powered job portal that connects job seekers with employers using intelligent matching. Our platform offers job listings, freelance bidding projects, AI resume building, and career guidance.' },
  { category: 'Getting Started', q: 'How do I create an account?', a: 'Click "Create one" on the login page or "Get Started" on the homepage. Choose your role — Job Seeker or Employer — fill in your details and verify your email.' },
  { category: 'Getting Started', q: 'Is 360JobAI free to use?', a: 'Basic job searching and profile creation are free. Premium features like AI job matching, unlimited applications, and bidding on freelance projects require a paid subscription.' },

  // Job Seekers
  { category: 'Job Seekers', q: 'How does AI job matching work?', a: 'Our AI analyses your profile, skills, experience level, and location to automatically filter and rank jobs most relevant to you. Click the "AI Filter" button on the Jobs page to apply smart filters instantly.' },
  { category: 'Job Seekers', q: 'How do I apply for a job?', a: 'Open any job listing and click "Apply Now." You can attach your resume built with our AI Resume Builder and add a cover letter. Track all your applications in My Applications.' },
  { category: 'Job Seekers', q: 'Can I save jobs for later?', a: 'Yes — click the bookmark icon on any job card to save it. Access all saved jobs from your dashboard under "Saved Jobs."' },
  { category: 'Job Seekers', q: 'How do I set up job alerts?', a: 'Go to Job Alerts in your dashboard, set your preferred keywords, category and location, and you\'ll receive email notifications when matching jobs are posted.' },

  // Freelance & Bidding
  { category: 'Freelance & Bidding', q: 'How does the bidding system work?', a: 'Employers post freelance projects with budgets and deadlines. As a freelancer you submit a bid with your proposed price, delivery timeline, and cover message. The employer reviews all bids and awards the project to their preferred candidate.' },
  { category: 'Freelance & Bidding', q: 'Can employers really hire in 5 minutes?', a: 'Yes! Employers post a project in under 2 minutes, receive bids within minutes from verified freelancers, review AI-ranked proposals, and award the project — all without leaving the platform. Most projects receive their first bid within 5 minutes of posting.' },
  { category: 'Freelance & Bidding', q: 'Can I bid on my own project?', a: 'No — self-bidding is blocked to maintain fairness. You cannot submit a bid on a project you posted.' },
  { category: 'Freelance & Bidding', q: 'Is there a limit to how many bids I can submit?', a: 'Free users can submit up to 3 bids per day. Paid subscribers get unlimited bids. This limit helps keep competition fair and prevents spam.' },
  { category: 'Freelance & Bidding', q: 'What happens if I win a project?', a: 'When the employer awards you the project, your bid status changes to "Awarded" and you\'ll see it highlighted in My Bids. You can then message the employer directly to coordinate payment and delivery.' },

  // Employers
  { category: 'Employers', q: 'How do I post a job?', a: 'From your Employer Dashboard click "Post a Job," fill in the role details, salary range, required skills, and location. Your listing goes live immediately and is visible to thousands of job seekers.' },
  { category: 'Employers', q: 'How do I post a freelance project?', a: 'Go to Freelance → Post a Project. Set your budget, describe the work, add required skills and a deadline. Bids start arriving within minutes.' },
  { category: 'Employers', q: 'How are fraudulent bids detected?', a: '360JobAI uses multiple anti-cheat layers: self-bid blocking, daily bid rate limits, duplicate bid detection, and suspicious-pattern flagging. All measures are enforced at the database level, not just the UI.' },

  // Subscription & Payments
  { category: 'Subscription & Payments', q: 'What payment methods are accepted?', a: 'We accept all major credit/debit cards, UPI, net banking, and wallets via Razorpay and Stripe — so Indian and international users can both pay easily.' },
  { category: 'Subscription & Payments', q: 'Can I cancel my subscription?', a: 'Yes, you can cancel anytime from your Subscription page. You\'ll retain access until the end of your billing period with no hidden charges.' },
  { category: 'Subscription & Payments', q: 'Is there a refund policy?', a: 'We offer refunds within 7 days of purchase if you\'ve not used any premium features. Please visit our Refund Policy page for full details.' },
];

const CATEGORIES = ['All', ...Array.from(new Set(FAQ_ITEMS.map(f => f.category)))];

export default function FAQPage() {
  const [open, setOpen] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const filtered = FAQ_ITEMS.filter(item => {
    const matchSearch = !search || item.q.toLowerCase().includes(search.toLowerCase()) || item.a.toLowerCase().includes(search.toLowerCase());
    const matchCat = activeCategory === 'All' || item.category === activeCategory;
    return matchSearch && matchCat;
  });

  return (
    <MainLayout>
      <PageMeta
        title="FAQ | Help Center & Support | 360JobAI"
        description="Get answers to all your questions about 360JobAI — job searching, AI matching, freelance bidding, resume builder, subscription plans, employer tools, and account management. Expert support for job seekers and employers."
        keywords="360JobAI FAQ, job portal help, how to apply jobs India, freelance bidding help, resume builder help, employer support, job alerts help, subscription FAQ"
        url="https://360jobai.com/faq"
        jsonLd={[
          buildBreadcrumbJsonLd([
            { name: 'Home', url: 'https://360jobai.com' },
            { name: 'FAQ' },
          ]),
          buildFaqPageJsonLd(FAQ_ITEMS),
        ]}
      />

      {/* Hero */}
      <div className="bg-gradient-primary text-primary-foreground py-14 px-4 text-center">
        <h1 className="text-3xl md:text-4xl font-bold mb-3">Frequently Asked Questions</h1>
        <p className="text-primary-foreground/80 max-w-xl mx-auto mb-6 text-sm md:text-base">
          Everything you need to know about 360JobAI — jobs, bidding, payments, and more.
        </p>
        <div className="relative max-w-md mx-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={e => { setSearch(e.target.value); setOpen(null); }}
            placeholder="Search questions…"
            className="pl-9 bg-background text-foreground h-11"
          />
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 py-12">
        {/* Category chips */}
        <div className="flex flex-wrap gap-2 mb-8">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => { setActiveCategory(cat); setOpen(null); }}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                activeCategory === cat
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <p className="text-center text-muted-foreground py-12">No results found. Try a different search term.</p>
        ) : (
          <div className="divide-y divide-border rounded-xl border border-border overflow-hidden">
            {filtered.map((item, i) => (
              <div key={i} className="bg-card">
                <button
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-muted/40 transition-colors"
                  onClick={() => setOpen(open === i ? null : i)}
                  aria-expanded={open === i}
                >
                  <span className="font-medium text-sm md:text-base text-balance">{item.q}</span>
                  {open === i
                    ? <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" />
                    : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />}
                </button>
                {open === i && (
                  <div className="px-5 pb-5 text-sm text-muted-foreground leading-relaxed text-pretty border-t border-border pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <p className="text-center text-sm text-muted-foreground mt-10">
          Still have questions?{' '}
          <a href="/contact" className="text-primary hover:underline font-medium">Contact our support team →</a>
        </p>
      </div>
    </MainLayout>
  );
}
