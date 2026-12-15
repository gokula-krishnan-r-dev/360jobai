import React from 'react';
import MainLayout from '@/components/layouts/MainLayout';
import { Card, CardContent } from '@/components/ui/card';
import PageMeta from '@/components/common/PageMeta';
import { buildBreadcrumbJsonLd } from '@/lib/seo';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { IndianRupee, ChevronRight, CheckCircle, XCircle, Clock } from 'lucide-react';

const SECTIONS = [
  {
    id: 'overview',
    title: '1. Overview',
    content: `This Refund Policy applies to all subscription purchases made on 360JobAI ("Platform") at 360jobai.com. We want you to be fully satisfied with our service. Please read this policy carefully before making a purchase, as it outlines when refunds are available and the process for requesting them.`,
  },
  {
    id: 'subscriptions',
    title: '2. Subscription Plans',
    content: `360JobAI offers the following subscription tiers:\n• **Free Plan**: No charge; basic job browsing and profile creation.\n• **Standard Plan**: Monthly or annual billing; includes job applications, resume builder, and AI career coaching.\n• **Pro Plan**: Monthly or annual billing; includes all Standard features plus freelance project bidding, priority support, and advanced AI matching.\n\nAll paid subscriptions are subject to this Refund Policy.`,
  },
  {
    id: 'eligibility',
    title: '3. Refund Eligibility',
    content: `You may be eligible for a refund under the following conditions:\n• **7-Day Money-Back Guarantee**: If you are not satisfied with your first subscription purchase, you may request a full refund within 7 calendar days of your initial payment. This applies to new subscribers only.\n• **Billing Errors**: If you were charged an incorrect amount due to a technical error on our end, you are eligible for a full refund of the overcharged amount.\n• **Duplicate Charges**: If you were billed more than once for the same subscription period due to a payment processing error, you are eligible for a refund of the duplicate charge.\n• **Service Unavailability**: If the Platform was unavailable for more than 48 consecutive hours during a paid billing period, you may be eligible for a pro-rated refund for the affected period.`,
  },
  {
    id: 'non-refundable',
    title: '4. Non-Refundable Situations',
    content: `Refunds will NOT be issued in the following circumstances:\n• Requests made after the 7-day money-back guarantee period has expired.\n• Renewals — subscriptions that have auto-renewed. Please cancel before the renewal date to avoid being charged.\n• Partial use — you used a significant portion of subscription features before requesting a refund.\n• Account suspension or termination due to violation of our Terms and Conditions.\n• Change of mind after the 7-day period.\n• Dissatisfaction with AI match results, job recommendations, or career coaching output, as these are AI-generated and inherently subjective.\n• Failure to find employment — we do not guarantee job placement outcomes.`,
  },
  {
    id: 'cancellation',
    title: '5. Subscription Cancellation',
    content: `You can cancel your subscription at any time:\n• Go to your Account Settings → Subscription → Cancel Subscription.\n• Cancellation takes effect at the end of the current billing period.\n• You retain access to paid features until the end of your billing cycle.\n• Cancellation does not automatically trigger a refund unless you are within the 7-day money-back period.\n\nWe recommend cancelling at least 24 hours before your renewal date to ensure cancellation is processed before the next billing cycle.`,
  },
  {
    id: 'process',
    title: '6. How to Request a Refund',
    content: `To request a refund, follow these steps:\n1. Email us at info@360jobai.com with the subject line: "Refund Request — [Your Registered Email]".\n2. Include: your full name, registered email address, subscription plan, date of payment, and reason for refund request.\n3. Attach proof of payment (receipt or transaction ID) if available.\n4. We will review your request and respond within 3–5 business days.\n5. Approved refunds will be credited to your original payment method within 7–10 business days (depending on your bank or card provider).`,
  },
  {
    id: 'processing',
    title: '7. Refund Processing',
    content: `Approved refunds are processed as follows:\n• **Credit/Debit Cards**: Refunded to your original card within 7–10 business days.\n• **UPI / Net Banking**: Refunded to the originating account within 5–7 business days.\n• **Wallet Payments**: Refunded to the wallet within 3–5 business days.\n\nRefund timelines depend on your payment provider and bank processing times. 360JobAI is not responsible for delays caused by third-party payment processors.`,
  },
  {
    id: 'disputes',
    title: '8. Disputes and Chargebacks',
    content: `We encourage you to contact us before initiating a chargeback or payment dispute with your bank. Chargebacks initiated without prior contact may result in:\n• Temporary suspension of your account pending investigation.\n• Permanent account termination if the chargeback is found to be fraudulent.\n\nIf your chargeback is legitimate, we will work with your payment provider to resolve it promptly.`,
  },
  {
    id: 'changes',
    title: '9. Changes to This Policy',
    content: `360JobAI reserves the right to update this Refund Policy at any time. Changes will be posted on this page with an updated effective date. For material changes, we will notify registered users via email. Continued use of the Platform after changes constitutes acceptance of the updated policy.`,
  },
  {
    id: 'contact',
    title: '10. Contact Us',
    content: `For refund requests or billing questions:\nEmail: info@360jobai.com\nWebsite: https://360jobai.com/contact\n\nOur support team operates Monday–Friday, 10 AM – 6 PM IST. We aim to respond within 1–2 business days.`,
  },
];

const QUICK_SUMMARY = [
  { icon: <CheckCircle className="h-5 w-5 text-success" />, color: 'border-green-500/30 bg-success/5', label: 'Eligible for Refund', items: ['First purchase within 7 days', 'Billing errors / duplicate charges', 'Platform downtime > 48 hours'] },
  { icon: <XCircle className="h-5 w-5 text-destructive" />, color: 'border-destructive/30 bg-destructive/5', label: 'Not Eligible', items: ['After 7-day window', 'Auto-renewed subscriptions', 'Account violations', 'AI result dissatisfaction'] },
  { icon: <Clock className="h-5 w-5 text-primary" />, color: 'border-primary/30 bg-primary/5', label: 'Processing Time', items: ['Review: 3–5 business days', 'Card refund: 7–10 business days', 'UPI/Wallet: 3–7 business days'] },
];

export default function RefundPolicyPage() {
  return (
    <MainLayout>
      <PageMeta
        title="Refund Policy | 360JobAI"
        description="Understand 360JobAI's refund and cancellation policy for subscriptions and premium services. Clear terms for job seekers and employers in India."
        keywords="360JobAI refund policy, subscription cancellation India, job portal refund"
        url="https://360jobai.com/refund"
        jsonLd={buildBreadcrumbJsonLd([
          { name: 'Home', url: 'https://360jobai.com' },
          { name: 'Refund Policy' },
        ])}
      />
      {/* Hero */}
      <section className="bg-gradient-primary py-14 md:py-18">
        <div className="mx-auto max-w-3xl px-4 md:px-6 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-primary-foreground/10 px-3 py-1 text-xs font-medium text-primary-foreground/80 mb-3">
            <IndianRupee className="h-3.5 w-3.5" /> Legal
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-primary-foreground text-balance">Refund Policy</h1>
          <p className="mt-3 text-primary-foreground/70 text-sm">Last updated: June 29, 2026</p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 md:px-6 py-10 md:py-14 space-y-8">
        {/* Quick Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {QUICK_SUMMARY.map(({ icon, color, label, items }) => (
            <Card key={label} className={`border ${color}`}>
              <CardContent className="p-4 space-y-2">
                <div className="flex items-center gap-2">
                  {icon}
                  <span className="font-semibold text-sm">{label}</span>
                </div>
                <ul className="space-y-1">
                  {items.map(item => (
                    <li key={item} className="text-xs text-muted-foreground flex gap-1.5 items-start">
                      <span className="shrink-0 mt-0.5">·</span>{item}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Money-back highlight */}
        <Card className="border border-warning/30 bg-warning/5">
          <CardContent className="p-5 flex flex-col md:flex-row md:items-center gap-3">
            <Badge className="w-fit bg-warning text-white border-0 text-sm px-3 py-1">7-Day Money-Back Guarantee</Badge>
            <p className="text-sm text-muted-foreground text-pretty">
              Not happy with your first subscription? We'll refund you in full — no questions asked — within <strong className="text-foreground">7 days of your first payment</strong>.
            </p>
          </CardContent>
        </Card>

        <div className="flex flex-col md:flex-row gap-8">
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
            {SECTIONS.map(s => (
              <Card key={s.id} id={s.id} className="border border-border scroll-mt-24">
                <CardContent className="p-5 md:p-6">
                  <h2 className="font-semibold text-base md:text-lg mb-3">{s.title}</h2>
                  <div className="text-sm text-muted-foreground leading-relaxed space-y-2 text-pretty">
                    {s.content.split('\n').map((line, i) =>
                      line.match(/^\d+\./) && line.includes('.') && !line.startsWith('1. Overview') ? (
                        <p key={i} className="flex gap-2 items-start">
                          <span className="shrink-0 font-medium text-foreground">{line.split('.')[0]}.</span>
                          <span dangerouslySetInnerHTML={{ __html: line.slice(line.indexOf('.') + 1).trim().replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                        </p>
                      ) : line.startsWith('•') ? (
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
              <Link to="/privacy" className="text-primary hover:underline">Privacy Policy</Link>
              <span className="text-muted-foreground">·</span>
              <Link to="/contact" className="text-primary hover:underline">Contact Us</Link>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
