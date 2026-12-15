import React, { useState } from 'react';
import MainLayout from '@/components/layouts/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import PageMeta from '@/components/common/PageMeta';
import { buildBreadcrumbJsonLd } from '@/lib/seo';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, MessageSquare, Clock, CheckCircle, Facebook, Instagram, Linkedin, Twitter } from 'lucide-react';
import { submitContact } from '@/lib/api';
import { toast } from 'sonner';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.subject || !form.message) {
      toast.error('Please fill in all fields');
      return;
    }
    setSubmitting(true);
    try {
      await submitContact(form.name, form.email, form.subject, form.message);
      setSubmitted(true);
      toast.success('Message sent! We\'ll get back to you soon.');
    } catch {
      toast.error('Failed to send. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MainLayout>
      <PageMeta
        title="Contact Us | Get Help & Support | 360JobAI"
        description="Reach out to the 360JobAI team for support, partnerships, or general inquiries. We reply within 24 hours. Contact us by email, live chat, or social media."
        keywords="contact 360JobAI, support India, job portal help, recruitment platform contact"
        url="https://360jobai.com/contact"
        jsonLd={buildBreadcrumbJsonLd([
          { name: 'Home', url: 'https://360jobai.com' },
          { name: 'Contact Us' },
        ])}
      />
      <div className="mx-auto max-w-5xl px-4 md:px-6 py-12">
        <div className="text-center mb-10">
          <h1 className="text-2xl md:text-3xl font-bold mb-2 text-balance">Get in Touch</h1>
          <p className="text-muted-foreground text-sm text-pretty max-w-lg mx-auto">
            Have a question or need help? Our team typically responds within 24 hours.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {/* Contact info */}
          <div className="space-y-4">
            {[
              { icon: <Mail className="h-5 w-5 text-accent" />, title: 'Email Us', desc: 'info@360jobai.com', sub: 'Typically replies in 24h', href: 'mailto:info@360jobai.com' },
              { icon: <MessageSquare className="h-5 w-5 text-accent" />, title: 'Live Chat', desc: 'Chat with AI Career Coach', sub: 'Available 24/7', href: '/chatbot' },
              { icon: <Clock className="h-5 w-5 text-accent" />, title: 'Business Hours', desc: 'Mon – Fri, 9am – 6pm IST', sub: 'Support hours', href: null },
            ].map(item => (
              <Card key={item.title} className="border border-border">
                <CardContent className="p-4 flex gap-3 items-start">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted">{item.icon}</div>
                  <div className="mt-1">
                    <p className="text-sm font-medium">{item.title}</p>
                    {item.href ? (
                      <a href={item.href} className="text-xs text-foreground mt-0.5 hover:text-primary transition-colors block">{item.desc}</a>
                    ) : (
                      <p className="text-xs text-foreground mt-0.5">{item.desc}</p>
                    )}
                    <p className="text-xs text-muted-foreground">{item.sub}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Social links */}
          <Card className="border border-border">
            <CardContent className="p-4">
              <p className="text-sm font-medium mb-3">Follow Us</p>
              <div className="flex flex-wrap gap-3">
                {[
                  { href: 'https://www.facebook.com/360jobai/', icon: <Facebook className="h-5 w-5" />, label: 'Facebook' },
                  { href: 'https://www.instagram.com/360jobai?igsh=bHd5ODBlazlyeGg2&utm_source=qr', icon: <Instagram className="h-5 w-5" />, label: 'Instagram' },
                  { href: 'https://www.linkedin.com/in/threesixty-app-ab5949417/', icon: <Linkedin className="h-5 w-5" />, label: 'LinkedIn' },
                  { href: 'https://x.com/threesixtyjobai?s=11', icon: <Twitter className="h-5 w-5" />, label: 'X (Twitter)' },
                ].map(({ href, icon, label }) => (
                  <a key={label} href={href} target="_blank" rel="noopener noreferrer"
                    aria-label={label}
                    className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors">
                    {icon}
                    <span>{label}</span>
                  </a>
                ))}
              </div>
            </CardContent>
          </Card>
          <div className="lg:col-span-2">
            <Card className="border border-border">
              <CardHeader><CardTitle className="text-base">Send a Message</CardTitle></CardHeader>
              <CardContent className="p-6 pt-0">
                {submitted ? (
                  <div className="text-center py-10">
                    <CheckCircle className="h-12 w-12 text-accent mx-auto mb-3" />
                    <h3 className="font-semibold mb-1">Message Sent!</h3>
                    <p className="text-sm text-muted-foreground mb-4">We'll get back to you within 24 hours.</p>
                    <Button variant="outline" onClick={() => { setSubmitted(false); setForm({ name: '', email: '', subject: '', message: '' }); }}>
                      Send Another
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div>
                        <Label className="text-sm font-normal mb-1.5 block">Full Name</Label>
                        <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Your name" className="h-9" />
                      </div>
                      <div>
                        <Label className="text-sm font-normal mb-1.5 block">Email Address</Label>
                        <Input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" className="h-9" />
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm font-normal mb-1.5 block">Subject</Label>
                      <Input value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} placeholder="How can we help?" className="h-9" />
                    </div>
                    <div>
                      <Label className="text-sm font-normal mb-1.5 block">Message</Label>
                      <Textarea value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} placeholder="Tell us more..." className="min-h-[140px]" />
                    </div>
                    <Button type="submit" disabled={submitting} className="w-full">
                      {submitting ? 'Sending...' : 'Send Message'}
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
