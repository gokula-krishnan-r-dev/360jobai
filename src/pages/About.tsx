import React from 'react';
import MainLayout from '@/components/layouts/MainLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Bot, BriefcaseBusiness, Users, TrendingUp, Sparkles, CheckCircle, Target, Mail, Facebook, Instagram, Linkedin, Twitter } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import PageMeta from '@/components/common/PageMeta';
import { buildBreadcrumbJsonLd } from '@/lib/seo';

export default function AboutPage() {
  const features = [
    { icon: <Bot className="h-5 w-5 text-accent" />, title: 'AI Job Matching', desc: 'Our AI analyzes your skills and experience to surface the most relevant opportunities, saving you hours of searching.' },
    { icon: <BriefcaseBusiness className="h-5 w-5 text-primary" />, title: 'Smart Job Board', desc: 'Advanced filters for location, salary, experience level, and category help you find exactly what you\'re looking for.' },
    { icon: <Sparkles className="h-5 w-5 text-accent" />, title: 'Resume Builder', desc: 'Create a professional resume with our structured builder. AI provides instant feedback to optimize for recruiters.' },
    { icon: <Users className="h-5 w-5 text-primary" />, title: 'Employer Tools', desc: 'Powerful hiring tools for employers — post jobs, review applicants, and manage your entire hiring pipeline.' },
    { icon: <Target className="h-5 w-5 text-accent" />, title: 'Career Coaching', desc: 'Get personalized AI career advice on job strategies, interview prep, and salary negotiation — available 24/7.' },
    { icon: <TrendingUp className="h-5 w-5 text-primary" />, title: 'Transparent Process', desc: 'Track every application in real time. Know where you stand and follow up with confidence.' },
  ];

  return (
    <MainLayout>
      <PageMeta
        title="About Us | AI-Powered Job Portal India | 360JobAI"
        description="Learn how 360JobAI is transforming hiring in India with AI-powered job matching, smart resume building, freelance marketplaces, and career coaching for job seekers and employers."
        keywords="about 360JobAI, AI recruitment India, job portal company India, Kochi startup, career platform India"
        url="https://360jobai.com/about"
        jsonLd={buildBreadcrumbJsonLd([
          { name: 'Home', url: 'https://360jobai.com' },
          { name: 'About Us' },
        ])}
      />
      {/* Hero */}
      <section className="bg-gradient-primary py-16 md:py-20">
        <div className="mx-auto max-w-3xl px-4 md:px-6 text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4 text-balance">
            Redefining How People Find <span className="text-accent">Great Jobs</span>
          </h1>
          <p className="text-primary-foreground/80 text-base md:text-lg text-pretty max-w-2xl mx-auto">
            360JobAI combines artificial intelligence with a human-centered approach to connect talented professionals with the companies that need them most.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="mx-auto max-w-6xl px-4 md:px-6 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 items-center">
          <div>
            <h2 className="text-xl md:text-2xl font-bold mb-3 text-balance">Our Mission</h2>
            <p className="text-muted-foreground text-sm leading-relaxed text-pretty mb-4">
              Job searching is stressful. We built 360JobAI to remove friction from the process — using AI to match candidates with roles that actually fit, and giving employers smarter tools to find talent faster.
            </p>
            <ul className="space-y-2">
              {['Personalized AI recommendations', 'Transparent application tracking', 'Free career coaching chatbot', 'No spam, no noise'].map(item => (
                <li key={item} className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-accent shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex items-center justify-center">
            <div className="w-full max-w-xs aspect-square rounded-2xl bg-gradient-primary flex items-center justify-center">
              <div className="text-center text-primary-foreground">
                <Bot className="h-16 w-16 text-accent mx-auto mb-3" />
                <p className="text-sm font-medium opacity-80">AI-Powered</p>
                <p className="text-2xl font-bold">Career Platform</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-muted/40 border-y border-border py-12">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <h2 className="text-xl md:text-2xl font-bold text-center mb-8 text-balance">Everything You Need to Succeed</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {features.map(f => (
              <Card key={f.title} className="h-full border border-border">
                <CardContent className="p-5 flex flex-col gap-3 h-full">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">{f.icon}</div>
                  <h3 className="font-semibold text-sm">{f.title}</h3>
                  <p className="text-xs text-muted-foreground text-pretty flex-1">{f.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="mx-auto max-w-6xl px-4 md:px-6 py-12 text-center">
        <h2 className="text-xl md:text-2xl font-bold mb-8 text-balance">Trusted by Thousands</h2>
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
          {[
            { value: '5,000+', label: 'Active Jobs' },
            { value: '1,200+', label: 'Employers' },
            { value: '250,000+', label: 'Job Seekers' },
            { value: '25,000+', label: 'Placements' },
          ].map(stat => (
            <div key={stat.label} className="space-y-1">
              <div className="text-2xl md:text-3xl font-bold text-primary">{stat.value}</div>
              <div className="text-xs text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-primary py-12 text-center">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="text-xl md:text-2xl font-bold text-primary-foreground mb-3 text-balance">Start Your Journey Today</h2>
          <p className="text-primary-foreground/80 text-sm mb-6 text-pretty">Join 360JobAI and let AI help you find the role you deserve.</p>
          <div className="flex flex-col md:flex-row gap-3 justify-center mb-8">
            <Link to="/register"><Button className="bg-accent text-accent-foreground hover:bg-accent/90 font-semibold">Get Started Free</Button></Link>
            <Link to="/jobs"><Button variant="ghost" className="border border-primary-foreground/60 text-primary-foreground hover:bg-primary-foreground/10">Browse Jobs</Button></Link>
          </div>
          {/* Social links */}
          <div className="flex items-center justify-center gap-5 flex-wrap">
            {[
              { href: 'mailto:info@360jobai.com',                                                                    icon: <Mail className="h-5 w-5" />,       label: 'Email' },
              { href: 'https://www.facebook.com/360jobai/',                                                          icon: <Facebook className="h-5 w-5" />,    label: 'Facebook' },
              { href: 'https://www.instagram.com/360jobai?igsh=bHd5ODBlazlyeGg2&utm_source=qr',                     icon: <Instagram className="h-5 w-5" />,   label: 'Instagram' },
              { href: 'https://www.linkedin.com/in/threesixty-app-ab5949417/',                                      icon: <Linkedin className="h-5 w-5" />,    label: 'LinkedIn' },
              { href: 'https://x.com/threesixtyjobai?s=11',                                                         icon: <Twitter className="h-5 w-5" />,     label: 'X' },
            ].map(({ href, icon, label }) => (
              <a key={label} href={href}
                target={href.startsWith('mailto') ? undefined : '_blank'}
                rel={href.startsWith('mailto') ? undefined : 'noopener noreferrer'}
                aria-label={label}
                className="text-primary-foreground/70 hover:text-primary-foreground transition-colors">
                {icon}
              </a>
            ))}
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
