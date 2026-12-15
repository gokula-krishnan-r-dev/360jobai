import React from 'react';
import MainLayout from '@/components/layouts/MainLayout';
import { Card, CardContent } from '@/components/ui/card';
import PageMeta from '@/components/common/PageMeta';
import { buildBreadcrumbJsonLd } from '@/lib/seo';
import { Link } from 'react-router-dom';
import { Lock, ChevronRight } from 'lucide-react';

const SECTIONS = [
  {
    id: 'overview',
    title: '1. Overview',
    content: `360JobAI ("we", "us", "our") is committed to protecting your personal information. This Privacy Policy explains how we collect, use, store, and share your data when you use our platform at 360jobai.com. By using our services, you consent to the practices described in this policy.\n\nWe comply with applicable data protection laws, including the Information Technology Act, 2000, and associated rules, as applicable in India.`,
  },
  {
    id: 'data-collected',
    title: '2. Information We Collect',
    content: `We collect the following categories of information:\n\n• **Account Information**: Name, email address, password (hashed), phone number, and profile photo when you register.\n• **Professional Information**: Work experience, education, skills, resume content, cover letters, and career preferences you provide.\n• **Employer Information**: Company name, website, industry, employee count, verified business details, and job postings.\n• **Usage Data**: Pages visited, features used, search queries, job applications, bid activity, and session duration.\n• **Device & Technical Data**: IP address, browser type, operating system, device identifiers, and referral URLs.\n• **Payment Information**: Subscription tier and billing status. Card details are handled by Razorpay/Stripe and are not stored on our servers.\n• **Communications**: Messages exchanged via the platform, support tickets, and survey responses.`,
  },
  {
    id: 'how-we-use',
    title: '3. How We Use Your Information',
    content: `We use your information to:\n• Provide, operate, and improve the Platform and its AI-driven features.\n• Match job seekers with relevant job listings and freelance projects using AI algorithms.\n• Generate AI match scores, resume feedback, and career coaching recommendations.\n• Process subscription payments and manage billing.\n• Send transactional emails (account verification, password reset, application status updates).\n• Send platform notifications, job alerts, and (where opted in) marketing communications.\n• Detect and prevent fraud, abuse, and security breaches.\n• Comply with legal obligations and enforce our Terms and Conditions.\n• Analyze aggregate usage trends to improve platform performance.`,
  },
  {
    id: 'sharing',
    title: '4. Sharing Your Information',
    content: `We do not sell your personal information. We share data only in the following circumstances:\n\n• **With Employers**: Your profile, resume, and application details are shared with employers when you apply for their job listings.\n• **With Service Providers**: We share data with trusted third-party providers (e.g., Supabase for database hosting, Razorpay/Stripe for payments, email delivery services) under strict data processing agreements.\n• **AI Processing**: Your skills and experience data are processed by our AI systems to generate job recommendations and match scores.\n• **Legal Requirements**: We may disclose data when required by law, court order, or government authority.\n• **Business Transfers**: In the event of a merger, acquisition, or sale of assets, your data may be transferred to the acquiring entity with appropriate notice to you.`,
  },
  {
    id: 'data-retention',
    title: '5. Data Retention',
    content: `We retain your personal data for as long as your account is active or as needed to provide services. Specifically:\n• Active account data is retained for the duration of your account.\n• After account deletion, personal data is deleted or anonymized within 30 days, except where retention is required by law.\n• Application history and bid records may be retained in anonymized form for analytics.\n• Payment records are retained for 7 years as required by financial regulations.`,
  },
  {
    id: 'cookies',
    title: '6. Cookies and Tracking',
    content: `We use cookies and similar tracking technologies to:\n• Keep you logged in across sessions (authentication cookies).\n• Remember your preferences (language, currency, theme).\n• Analyze platform usage through anonymized analytics.\n• Prevent fraudulent activity.\n\nYou can control cookie settings through your browser. Disabling essential cookies may impact platform functionality. We do not use third-party advertising cookies.`,
  },
  {
    id: 'security',
    title: '7. Data Security',
    content: `We implement industry-standard security measures including:\n• TLS/HTTPS encryption for all data in transit.\n• Encrypted storage for sensitive data including passwords (bcrypt hashing).\n• Row-level security policies on our database.\n• Regular security audits and vulnerability assessments.\n• Access controls limiting employee access to personal data on a need-to-know basis.\n\nHowever, no system is completely secure. In the event of a data breach affecting your rights, we will notify you within 72 hours of becoming aware.`,
  },
  {
    id: 'rights',
    title: '8. Your Rights',
    content: `You have the following rights regarding your personal data:\n• **Access**: Request a copy of the personal data we hold about you.\n• **Correction**: Request correction of inaccurate or incomplete data.\n• **Deletion**: Request deletion of your account and associated personal data.\n• **Portability**: Request your profile and application data in a structured, machine-readable format.\n• **Objection**: Opt out of marketing communications at any time via account settings or unsubscribe links.\n• **Restriction**: Request we restrict processing of your data in certain circumstances.\n\nTo exercise any of these rights, contact us at info@360jobai.com. We will respond within 30 days.`,
  },
  {
    id: 'children',
    title: '9. Children\'s Privacy',
    content: `360JobAI is not intended for use by individuals under the age of 18. We do not knowingly collect personal information from minors. If we become aware that a minor has provided personal data, we will delete it promptly. If you believe a minor has registered, please contact us at info@360jobai.com.`,
  },
  {
    id: 'third-party',
    title: '10. Third-Party Links',
    content: `The Platform may contain links to third-party websites, including employer websites and external job boards. We are not responsible for the privacy practices of these external sites. We encourage you to review their privacy policies before providing any personal information.`,
  },
  {
    id: 'changes',
    title: '11. Changes to This Policy',
    content: `We may update this Privacy Policy from time to time. When we make significant changes, we will notify you by email and update the "Last Updated" date. Your continued use of the Platform after changes constitutes your acceptance of the updated policy.`,
  },
  {
    id: 'contact',
    title: '12. Contact Us',
    content: `For privacy-related inquiries, data requests, or to report a concern:\nEmail: info@360jobai.com\nWebsite: https://360jobai.com/contact\n\nWe take all privacy concerns seriously and aim to respond within 5 business days.`,
  },
];

export default function PrivacyPolicyPage() {
  return (
    <MainLayout>
      <PageMeta
        title="Privacy Policy | 360JobAI"
        description="Learn how 360JobAI collects, uses, and protects your personal data. Our privacy policy covers data storage, third-party services, cookies, and your rights under Indian data protection laws."
        keywords="360JobAI privacy policy, data protection India, job portal privacy, GDPR India"
        url="https://360jobai.com/privacy"
        jsonLd={buildBreadcrumbJsonLd([
          { name: 'Home', url: 'https://360jobai.com' },
          { name: 'Privacy Policy' },
        ])}
      />
      {/* Hero */}
      <section className="bg-gradient-primary py-14 md:py-18">
        <div className="mx-auto max-w-3xl px-4 md:px-6 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-primary-foreground/10 px-3 py-1 text-xs font-medium text-primary-foreground/80 mb-3">
            <Lock className="h-3.5 w-3.5" /> Legal
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-primary-foreground text-balance">Privacy Policy</h1>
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
                At <strong>360JobAI</strong>, your privacy matters deeply. This policy explains how we collect and use your data to power our AI-driven job matching platform while keeping your information safe and under your control.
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
                      <p key={i} className="flex gap-2 items-start">
                        <span className="shrink-0 text-primary mt-0.5">•</span>
                        <span dangerouslySetInnerHTML={{ __html: line.slice(1).trim().replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                      </p>
                    ) : (
                      <p key={i} dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                    )
                  )}
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Related links */}
          <div className="flex flex-wrap gap-3 text-sm pt-2">
            <Link to="/terms" className="text-primary hover:underline">Terms &amp; Conditions</Link>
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
