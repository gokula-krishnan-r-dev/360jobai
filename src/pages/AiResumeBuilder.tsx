import React from 'react';
import { Link } from 'react-router-dom';
import PageMeta from '@/components/common/PageMeta';
import { Button } from '@/components/ui/button';
import { ArrowRight, FileText, Zap, ShieldCheck, CheckCircle2, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AiResumeBuilderLanding() {
  return (
    <div className="min-h-screen bg-background">
      <PageMeta
        title="AI Resume Builder | 360JobAI"
        description="Create an ATS-friendly, professional resume in minutes with our AI-powered resume builder."
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-24 pb-16 md:pt-32 md:pb-24 px-4">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/20 via-background to-background pointer-events-none" />
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-6">
              <Sparkles className="h-4 w-4" />
              <span>Smart Resume Generation</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6 text-foreground text-balance">
              Land Your Dream Job with an <br className="hidden md:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
                AI-Powered Resume
              </span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 text-balance">
              Build an ATS-optimized, professional resume in minutes. Let our AI analyze your experience and generate high-impact bullet points tailored to your industry.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button asChild size="lg" className="rounded-full w-full sm:w-auto px-8">
                <Link to="/resume">
                  Build Your Resume Free <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="rounded-full w-full sm:w-auto px-8 border-white/10 hover:bg-white/5">
                <Link to="/jobs">
                  Browse Jobs
                </Link>
              </Button>
            </div>
            <p className="mt-4 text-xs text-muted-foreground flex items-center justify-center gap-2">
              <CheckCircle2 className="h-3 w-3 text-success" /> No credit card required
            </p>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 md:py-24 bg-card/30 border-y border-white/5 relative px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Why use our AI Builder?</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              We take the hassle out of formatting and writing. Focus on your career, while AI crafts the perfect resume for you.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="p-6 rounded-2xl bg-card border border-white/5 hover:border-primary/30 transition-colors shadow-sm">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">AI Bullet Points</h3>
              <p className="text-muted-foreground leading-relaxed">
                Describe your role in plain English, and our AI will instantly generate professional, action-driven bullet points that recruiters love.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 rounded-2xl bg-card border border-white/5 hover:border-primary/30 transition-colors shadow-sm">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                <ShieldCheck className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">ATS-Optimized</h3>
              <p className="text-muted-foreground leading-relaxed">
                Our templates are designed to pass through Applicant Tracking Systems flawlessly, ensuring your resume reaches human eyes.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 rounded-2xl bg-card border border-white/5 hover:border-primary/30 transition-colors shadow-sm">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                <FileText className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">One-Click Apply</h3>
              <p className="text-muted-foreground leading-relaxed">
                Save your AI-generated resume to your profile and apply to thousands of jobs and freelance projects with just a single click.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-20 md:py-32 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-primary/5 pointer-events-none" />
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <h2 className="text-3xl md:text-5xl font-bold mb-6">Ready to upgrade your career?</h2>
          <p className="text-lg text-muted-foreground mb-10">
            Join 250,000+ professionals who trust 360JobAI to build their resumes and find better jobs.
          </p>
          <Button asChild size="lg" className="rounded-full px-10 h-14 text-lg">
            <Link to="/resume">
              Create My AI Resume Now
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}