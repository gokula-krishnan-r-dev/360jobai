import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import MainLayout from '@/components/layouts/MainLayout';
import PageMeta from '@/components/common/PageMeta';
import { Users, Zap, Search, BriefcaseBusiness, CheckCircle, Star } from 'lucide-react';
import { trackRegisterClick } from '@/lib/gtag';
import SiteReviews from '@/components/SiteReviews';

export default function EmployerLanding() {
  return (
    <MainLayout>
      <PageMeta 
        title="Hire Top Talent | 360JobAI for Employers"
        description="Post jobs for free and hire the best talent in India. 360JobAI uses advanced AI matching to connect you with qualified candidates instantly."
      />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-primary/10 to-background pt-20 pb-16 px-4 md:px-6 border-b border-border">
        <div className="mx-auto max-w-5xl text-center space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/20 px-3 py-1 text-sm font-medium text-primary mb-2">
            <Building2 className="h-4 w-4" /> For Employers & Recruiters
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold text-balance leading-tight">
            Hire India's Best Talent <br/><span className="text-primary">Powered by AI</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Access 250,000+ verified professionals. Post your job for free and let our AI engine find the perfect match in seconds.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link to="/register" onClick={() => trackRegisterClick('employer_landing_hero')}>
              <Button size="lg" className="w-full sm:w-auto text-lg h-14 px-8 gap-2 font-bold shadow-lg">
                Post a Job — It's Free
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Trust Signals & Logos */}
      <section className="py-10 bg-muted/30 border-b border-border">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <p className="text-sm font-semibold text-muted-foreground uppercase tracking-widest mb-6">Trusted by fast-growing companies across India</p>
          <div className="flex flex-wrap justify-center gap-8 md:gap-16 opacity-60 grayscale">
            <div className="font-bold text-xl flex items-center gap-1"><Zap className="h-5 w-5"/> TechCorp</div>
            <div className="font-bold text-xl flex items-center gap-1"><Search className="h-5 w-5"/> InnovateAI</div>
            <div className="font-bold text-xl flex items-center gap-1"><BriefcaseBusiness className="h-5 w-5"/> GlobalHire</div>
            <div className="font-bold text-xl flex items-center gap-1"><Users className="h-5 w-5"/> ScaleUp</div>
          </div>
        </div>
      </section>

      {/* Value Prop */}
      <section className="py-20 px-4 md:px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Why Recruiters Choose 360JobAI</h2>
            <p className="text-muted-foreground text-lg">Streamline your hiring process from posting to offering.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="bg-card">
              <CardContent className="p-6 space-y-4">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  <Zap className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-semibold">Instant AI Matching</h3>
                <p className="text-muted-foreground">Stop sifting through irrelevant resumes. Our AI ranks applicants based on skill match.</p>
              </CardContent>
            </Card>
            <Card className="bg-card">
              <CardContent className="p-6 space-y-4">
                <div className="h-12 w-12 rounded-lg bg-success/10 flex items-center justify-center text-success">
                  <CheckCircle className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-semibold">Verified Professionals</h3>
                <p className="text-muted-foreground">Access a pool of 250,000+ candidates who are actively looking for roles right now.</p>
              </CardContent>
            </Card>
            <Card className="bg-card">
              <CardContent className="p-6 space-y-4">
                <div className="h-12 w-12 rounded-lg bg-accent/10 flex items-center justify-center text-accent">
                  <Star className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-semibold">Free Job Posting</h3>
                <p className="text-muted-foreground">Zero upfront costs. Post unlimited jobs completely free once your company is verified.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Site Reviews */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto text-center mb-10">
          <h2 className="text-3xl font-bold mb-4">What Our Employers Say</h2>
        </div>
        <SiteReviews />
      </section>

      {/* Pricing / CTA */}
      <section className="py-20 bg-muted/50 border-t border-border px-4">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <h2 className="text-3xl font-bold">Ready to make your next great hire?</h2>
          <p className="text-lg text-muted-foreground">
            Join thousands of companies already hiring on 360JobAI. Registration is free and takes less than 2 minutes.
          </p>
          <div className="pt-6">
            <Link to="/register" onClick={() => trackRegisterClick('employer_landing_bottom')}>
              <Button size="lg" className="h-14 px-8 text-lg font-bold">
                Create Employer Account
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
import { Building2 } from 'lucide-react';
