import React from 'react';
import MainLayout from '@/components/layouts/MainLayout';
import { Card, CardContent } from '@/components/ui/card';
import PageMeta from '@/components/common/PageMeta';
import { buildBreadcrumbJsonLd } from '@/lib/seo';
import { Link } from 'react-router-dom';
import { Shield, ChevronRight } from 'lucide-react';

const SECTIONS = [
  {
    id: 'acceptance',
    title: '1. Acceptance of Terms',
    content: `By accessing or using 360JobAI ("Platform", "we", "us", or "our") at 360jobai.com, you confirm that you are at least 18 years of age and agree to be bound by these Terms and Conditions. If you do not agree to these terms, please discontinue use of the Platform immediately. These terms apply to all visitors, registered users, job seekers, employers, and any other persons who access or use the Platform.`,
  },
  {
    id: 'services',
    title: '2. Description of Services',
    content: `360JobAI provides an AI-powered job matching platform that connects job seekers with employers. Our services include intelligent job recommendations, resume building tools, AI career coaching, freelance project bidding, employer job posting and applicant management tools, and premium subscription features. We reserve the right to modify, suspend, or discontinue any part of the Platform at any time without prior notice.`,
  },
  {
    id: 'accounts',
    title: '3. User Accounts',
    content: `To access certain features, you must register for an account. You agree to:\n• Provide accurate, current, and complete information during registration.\n• Maintain and update your account information to keep it accurate.\n• Keep your password confidential and not share it with any third party.\n• Notify us immediately of any unauthorized use of your account.\n• Accept responsibility for all activities that occur under your account.\n\n360JobAI reserves the right to suspend or terminate accounts that violate these Terms or engage in fraudulent, abusive, or illegal activity.`,
  },
  {
    id: 'job-seekers',
    title: '4. Job Seeker Responsibilities',
    content: `As a job seeker, you agree that:\n• All information provided in your profile, resume, and applications is accurate and truthful.\n• You will not misrepresent your qualifications, experience, or identity.\n• You will not use the Platform to apply for positions you are not genuinely interested in.\n• You understand that 360JobAI does not guarantee employment or interview outcomes.\n• AI match scores are indicative suggestions and not guarantees of suitability.\n• Bidding on freelance projects requires an active paid subscription (Standard or Pro plan).`,
  },
  {
    id: 'employers',
    title: '5. Employer Responsibilities',
    content: `As an employer, you agree that:\n• All job postings are for genuine, legal employment opportunities.\n• Job descriptions are accurate and do not contain discriminatory or illegal requirements.\n• You will not use candidate data for purposes other than evaluating their suitability for posted roles.\n• You will comply with all applicable employment, labor, and anti-discrimination laws.\n• Employer accounts require verification before posting jobs. 360JobAI reserves the right to reject any job posting.`,
  },
  {
    id: 'subscriptions',
    title: '6. Subscriptions and Payments',
    content: `360JobAI offers free and paid subscription tiers. By purchasing a subscription:\n• You authorize us to charge your payment method at the applicable subscription rate.\n• Subscriptions automatically renew at the end of each billing period unless cancelled.\n• Prices are subject to change; we will notify you at least 30 days in advance of any price increases.\n• Payments are processed securely through Razorpay and Stripe. We do not store your full card details.\n• Please refer to our Refund Policy for details on cancellations and refunds.`,
  },
  {
    id: 'prohibited',
    title: '7. Prohibited Activities',
    content: `You agree not to:\n• Scrape, harvest, or systematically extract data from the Platform without written permission.\n• Post spam, fake job listings, or misleading content.\n• Impersonate any person or entity, or falsely claim affiliation with any organization.\n• Circumvent, disable, or interfere with Platform security features.\n• Upload malicious code, viruses, or harmful software.\n• Use the Platform for any unlawful purpose or in violation of any applicable regulations.\n• Attempt to reverse-engineer, decompile, or access Platform source code.\n• Resell or transfer your account or subscription to another party.`,
  },
  {
    id: 'ip',
    title: '8. Intellectual Property',
    content: `All content on the Platform, including but not limited to text, graphics, logos, icons, AI models, software, and designs, is owned by or licensed to 360JobAI and protected by applicable intellectual property laws. You are granted a limited, non-exclusive, non-transferable license to use the Platform for its intended purposes. User-generated content (such as resumes, profiles, and cover letters) remains your property; however, by submitting it to the Platform, you grant 360JobAI a royalty-free license to use, display, and process it to provide Platform services.`,
  },
  {
    id: 'ai',
    title: '9. AI Features and Limitations',
    content: `360JobAI uses artificial intelligence to provide job matching, resume feedback, and career coaching. You acknowledge that:\n• AI suggestions are automated and may not always be accurate or complete.\n• AI match scores and career advice are supplementary tools, not professional career counseling.\n• We continuously improve our AI models; outputs may change over time.\n• We are not liable for decisions made based on AI-generated content.`,
  },
  {
    id: 'disclaimers',
    title: '10. Disclaimers and Limitation of Liability',
    content: `The Platform is provided "as is" without warranties of any kind. 360JobAI does not guarantee:\n• That the Platform will be error-free, uninterrupted, or secure at all times.\n• The accuracy or completeness of job listings, company profiles, or user-generated content.\n• Successful placement in a job or project.\n\nTo the maximum extent permitted by law, 360JobAI's total liability for any claim arising from use of the Platform shall not exceed the amount you paid us in the 12 months preceding the claim.`,
  },
  {
    id: 'changes',
    title: '11. Changes to Terms',
    content: `We may update these Terms and Conditions from time to time. When we do, we will update the "Last Updated" date at the top of this page and, for material changes, notify registered users by email. Your continued use of the Platform after changes are posted constitutes acceptance of the updated Terms.`,
  },
  {
    id: 'governing',
    title: '12. Governing Law',
    content: `These Terms and Conditions shall be governed by and construed in accordance with the laws of India. Any disputes arising out of or related to these Terms shall be subject to the exclusive jurisdiction of the courts located in India.`,
  },
  {
    id: 'contact',
    title: '13. Contact Us',
    content: `If you have questions about these Terms and Conditions, please contact us at:\nEmail: info@360jobai.com\nWebsite: https://360jobai.com/contact`,
  },
];

export default function TermsConditionsPage() {
  return (
    <MainLayout>
      <PageMeta
        title="Terms & Conditions | 360JobAI"
        description="Read 360JobAI's terms and conditions covering platform usage, user responsibilities, subscriptions, intellectual property, and dispute resolution."
        keywords="360JobAI terms, job portal terms of service, user agreement India"
        url="https://360jobai.com/terms"
        jsonLd={buildBreadcrumbJsonLd([
          { name: 'Home', url: 'https://360jobai.com' },
          { name: 'Terms & Conditions' },
        ])}
      />
      {/* Hero */}
      <section className="bg-gradient-primary py-14 md:py-18">
        <div className="mx-auto max-w-3xl px-4 md:px-6 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-primary-foreground/10 px-3 py-1 text-xs font-medium text-primary-foreground/80 mb-3">
            <Shield className="h-3.5 w-3.5" /> Legal
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-primary-foreground text-balance">Terms &amp; Conditions</h1>
          <p className="mt-3 text-primary-foreground/70 text-sm">Last updated: June 29, 2026</p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 md:px-6 py-10 md:py-14 flex flex-col md:flex-row gap-8">
        {/* Sidebar TOC */}
        <aside className="hidden md:block w-56 shrink-0">
          <div className="sticky top-24 space-y-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">Contents</p>
            {SECTIONS.map(s => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors py-0.5"
              >
                <ChevronRight className="h-3 w-3 shrink-0" />
                <span className="truncate">{s.title.replace(/^\d+\.\s/, '')}</span>
              </a>
            ))}
          </div>
        </aside>

        {/* Content */}
        <div className="flex-1 min-w-0 space-y-6">
          <Card className="border border-border">
            <CardContent className="p-5 md:p-6">
              <p className="text-sm text-muted-foreground text-pretty leading-relaxed">
                Welcome to <strong>360JobAI</strong>. Please read these Terms and Conditions carefully before using our platform. These terms constitute a legally binding agreement between you and 360JobAI regarding your use of our services.
              </p>
            </CardContent>
          </Card>

          {SECTIONS.map(s => (
            <Card key={s.id} id={s.id} className="border border-border scroll-mt-24">
              <CardContent className="p-5 md:p-6">
                <h2 className="font-semibold text-base md:text-lg mb-3">{s.title}</h2>
                <div className="text-sm text-muted-foreground leading-relaxed space-y-2 text-pretty">
                  {s.content.split('\n').map((line, i) =>
                    line.startsWith('•') ? (
                      <p key={i} className="flex gap-2"><span className="shrink-0 text-primary">•</span><span>{line.slice(1).trim()}</span></p>
                    ) : (
                      <p key={i}>{line}</p>
                    )
                  )}
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Related links */}
          <div className="flex flex-wrap gap-3 text-sm pt-2">
            <Link to="/privacy" className="text-primary hover:underline">Privacy Policy</Link>
            <span className="text-muted-foreground">·</span>
            <Link to="/refund" className="text-primary hover:underline">Refund Policy</Link>
            <span className="text-muted-foreground">·</span>
            <Link to="/contact" className="text-primary hover:underline">Contact Us</Link>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
