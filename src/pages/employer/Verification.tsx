import PageMeta from '@/components/common/PageMeta';
import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/db/supabase';
import { toast } from 'sonner';
import {
  CheckCircle, Clock, XCircle, Mail, Globe, Shield,
  ArrowRight, Loader2, RefreshCw, AlertCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ── Types ────────────────────────────────────────────────────────────────────
interface VerificationRecord {
  id: string;
  employer_id: string;
  email_verified: boolean;
  email_code: string | null;
  domain_email: string | null;
  domain_verified: boolean;
  domain_code: string | null;
  linkedin_url: string | null;
  gst_number: string | null;
  identity_submitted: boolean;
  status: 'in_progress' | 'submitted' | 'approved' | 'rejected';
  admin_notes: string | null;
}

// ── Step indicator ────────────────────────────────────────────────────────────
function StepDot({
  step, current, done,
}: { step: number; current: number; done: boolean }) {
  return (
    <div className={cn(
      'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold transition-colors',
      done ? 'border-green-500 bg-success text-white'
           : step === current ? 'border-primary bg-primary text-primary-foreground'
           : 'border-border bg-muted text-muted-foreground',
    )}>
      {done ? <CheckCircle className="h-4 w-4" /> : step}
    </div>
  );
}

// ── Status banner ─────────────────────────────────────────────────────────────
function StatusBanner({ status, reason }: { status: string; reason?: string | null }) {
  if (status === 'submitted')
    return (
      <Card className="border-yellow-500/40 bg-yellow-500/5">
        <CardContent className="p-4 flex items-start gap-3">
          <Clock className="h-5 w-5 text-yellow-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-sm text-yellow-600">Verification Under Review</p>
            <p className="text-xs text-muted-foreground mt-0.5">Our team is reviewing your submission. This usually takes 1–2 business days.</p>
          </div>
        </CardContent>
      </Card>
    );
  if (status === 'approved')
    return (
      <Card className="border-green-500/40 bg-success/5">
        <CardContent className="p-4 flex items-start gap-3">
          <CheckCircle className="h-5 w-5 text-success shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-sm text-success">Account Verified</p>
            <p className="text-xs text-muted-foreground mt-0.5">You can now post jobs and freelance projects.</p>
          </div>
        </CardContent>
      </Card>
    );
  if (status === 'rejected')
    return (
      <Card className="border-destructive/40 bg-destructive/5">
        <CardContent className="p-4 flex items-start gap-3">
          <XCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-sm text-destructive">Verification Rejected</p>
            {reason && <p className="text-xs text-muted-foreground mt-0.5">{reason}</p>}
            <p className="text-xs text-muted-foreground mt-1">Please update your details and resubmit.</p>
          </div>
        </CardContent>
      </Card>
    );
  return null;
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function EmployerVerificationPage() {
  const { user, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [rec, setRec] = useState<VerificationRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Step 1
  const [emailCode, setEmailCode] = useState('');
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  // Step 2
  const [domainEmail, setDomainEmail] = useState('');
  const [domainCode, setDomainCode] = useState('');
  const [sendingDomain, setSendingDomain] = useState(false);
  const [domainSent, setDomainSent] = useState(false);

  // Step 3
  const [linkedin, setLinkedin] = useState('');
  const [gst, setGst] = useState('');

  // Redirect verified employers away
  useEffect(() => {
    if (!loading && profile?.is_verified) navigate('/employer/dashboard', { replace: true });
  }, [loading, profile, navigate]);

  const load = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('employer_verifications')
      .select('*')
      .eq('employer_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    setRec(data as VerificationRecord | null);
    if (data) {
      setDomainEmail(data.domain_email ?? '');
      setLinkedin(data.linkedin_url ?? '');
      setGst(data.gst_number ?? '');
      if (data.email_code) setEmailSent(true);
      if (data.domain_code) setDomainSent(true);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => { load(); }, [load]);

  // ── Step 1: send email verification code (simulated via DB storage) ──────
  const handleSendEmailCode = async () => {
    if (!user) return;
    setSendingEmail(true);
    try {
      // Generate a 6-digit code
      const code = Math.floor(100000 + Math.random() * 900000).toString();

      if (rec) {
        await supabase.from('employer_verifications')
          .update({ email_code: code })
          .eq('id', rec.id);
      } else {
        const { data, error } = await supabase.from('employer_verifications')
          .insert({ employer_id: user.id, email_code: code })
          .select()
          .single();
        if (error) throw error;
        setRec(data as VerificationRecord);
      }
      setEmailSent(true);
      // In production this would send via email; for demo show the code
      toast.success(`Verification code sent to ${profile?.email}`, {
        description: `Demo code: ${code} (in production this would be emailed)`,
        duration: 15000,
      });
      await load();
    } catch {
      toast.error('Failed to send verification code');
    } finally {
      setSendingEmail(false);
    }
  };

  // ── Step 1: verify email code ─────────────────────────────────────────────
  const handleVerifyEmail = async () => {
    if (!rec || !emailCode.trim()) { toast.error('Enter the verification code'); return; }
    setSaving(true);
    try {
      if (emailCode.trim() !== rec.email_code) {
        toast.error('Invalid code. Check the code and try again.');
        return;
      }
      const { error } = await supabase.from('employer_verifications')
        .update({ email_verified: true, email_verified_at: new Date().toISOString() })
        .eq('id', rec.id);
      if (error) throw error;
      toast.success('Email verified!');
      await load();
    } finally {
      setSaving(false);
    }
  };

  // ── Step 2: send domain code ──────────────────────────────────────────────
  const handleSendDomainCode = async () => {
    if (!rec || !domainEmail.trim()) { toast.error('Enter your company domain email'); return; }
    if (!domainEmail.includes('@') || domainEmail.endsWith('@gmail.com') || domainEmail.endsWith('@yahoo.com') || domainEmail.endsWith('@hotmail.com')) {
      toast.error('Please use a company domain email (not Gmail/Yahoo/Hotmail)');
      return;
    }
    setSendingDomain(true);
    try {
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      await supabase.from('employer_verifications')
        .update({ domain_email: domainEmail.trim(), domain_code: code })
        .eq('id', rec.id);
      setDomainSent(true);
      toast.success(`Domain code sent to ${domainEmail}`, {
        description: `Demo code: ${code} (in production this would be emailed)`,
        duration: 15000,
      });
      await load();
    } catch {
      toast.error('Failed to send domain code');
    } finally {
      setSendingDomain(false);
    }
  };

  // ── Step 2: verify domain code ─────────────────────────────────────────────
  const handleVerifyDomain = async () => {
    if (!rec || !domainCode.trim()) { toast.error('Enter the domain verification code'); return; }
    setSaving(true);
    try {
      const fresh = (await supabase.from('employer_verifications').select('domain_code').eq('id', rec.id).single()).data;
      if (domainCode.trim() !== fresh?.domain_code) {
        toast.error('Invalid code. Check the code and try again.');
        return;
      }
      await supabase.from('employer_verifications')
        .update({ domain_verified: true, domain_verified_at: new Date().toISOString() })
        .eq('id', rec.id);
      toast.success('Company domain verified!');
      await load();
    } finally {
      setSaving(false);
    }
  };

  // ── Step 3: submit identity ───────────────────────────────────────────────
  const handleSubmitIdentity = async () => {
    if (!rec) return;
    if (!linkedin.trim() && !gst.trim()) {
      toast.error('Provide either a LinkedIn URL or GST number');
      return;
    }
    setSaving(true);
    try {
      await supabase.from('employer_verifications').update({
        linkedin_url: linkedin.trim() || null,
        gst_number: gst.trim() || null,
        identity_submitted: true,
        identity_submitted_at: new Date().toISOString(),
        status: 'submitted',
      }).eq('id', rec.id);
      // Mark profile as pending
      await supabase.from('profiles').update({ verification_status: 'pending' }).eq('id', user!.id);
      await refreshProfile();
      toast.success('Verification submitted! We\'ll review your details within 1–2 business days.');
      await load();
    } catch {
      toast.error('Submission failed. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  // ── Derive state ──────────────────────────────────────────────────────────
  const step1Done = rec?.email_verified ?? false;
  const step2Done = rec?.domain_verified ?? false;
  const step3Done = rec?.identity_submitted ?? false;
  const currentStep = !step1Done ? 1 : !step2Done ? 2 : !step3Done ? 3 : 4;
  const overallStatus = rec?.status ?? 'in_progress';

  if (loading) return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto px-4 py-8 space-y-4">
        {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28 bg-muted rounded-xl" />)}
      </div>
    </DashboardLayout>
  );

  return (
    <DashboardLayout>
      <PageMeta title="Employer Verification | 360JobAI" description="Complete your employer verification to unlock full hiring features on 360JobAI." />
      <div className="max-w-2xl mx-auto px-4 md:px-6 py-8 space-y-6">

        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold">Employer Verification</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Complete 3 steps to verify your company and unlock job &amp; freelance project posting.
          </p>
        </div>

        {/* Status banner for submitted/approved/rejected */}
        {(overallStatus === 'submitted' || overallStatus === 'approved' || overallStatus === 'rejected') && (
          <StatusBanner status={overallStatus} reason={rec?.admin_notes} />
        )}

        {/* Step progress header */}
        <div className="flex items-center gap-2">
          {[1, 2, 3].map(s => (
            <React.Fragment key={s}>
              <StepDot step={s} current={currentStep} done={s === 1 ? step1Done : s === 2 ? step2Done : step3Done} />
              {s < 3 && (
                <div className={cn('h-0.5 flex-1 transition-colors', s < currentStep ? 'bg-success' : 'bg-border')} />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* ── STEP 1: Email verification ── */}
        <Card className={cn('border', step1Done ? 'border-green-500/40' : currentStep === 1 ? 'border-primary/50' : 'border-border opacity-60')}>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Mail className="h-4 w-4 text-primary" />
              Step 1 — Email Verification
              {step1Done && <Badge className="bg-success/10 text-success border-green-500/30 ml-auto">Verified</Badge>}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              We'll send a 6-digit code to <strong>{profile?.email}</strong> to confirm you own this account.
            </p>
            {!step1Done && (
              <>
                {!emailSent ? (
                  <Button onClick={handleSendEmailCode} disabled={sendingEmail} size="sm" className="gap-1.5">
                    {sendingEmail ? <><Loader2 className="h-3.5 w-3.5 animate-spin" />Sending…</> : <><Mail className="h-3.5 w-3.5" />Send Code</>}
                  </Button>
                ) : (
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter 6-digit code"
                      value={emailCode}
                      onChange={e => setEmailCode(e.target.value)}
                      maxLength={6}
                      className="max-w-[180px]"
                    />
                    <Button onClick={handleVerifyEmail} disabled={saving || !emailCode} size="sm">
                      {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Verify'}
                    </Button>
                    <Button variant="ghost" size="sm" onClick={handleSendEmailCode} disabled={sendingEmail} className="gap-1 text-xs text-muted-foreground">
                      <RefreshCw className="h-3 w-3" />Resend
                    </Button>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>

        {/* ── STEP 2: Company domain ── */}
        <Card className={cn('border', step2Done ? 'border-green-500/40' : currentStep === 2 ? 'border-primary/50' : 'border-border opacity-60')}>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Globe className="h-4 w-4 text-primary" />
              Step 2 — Company Domain Verification
              {step2Done && <Badge className="bg-success/10 text-success border-green-500/30 ml-auto">Verified</Badge>}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Enter a company email address (e.g. <em>you@yourcompany.com</em>). We'll send a code to confirm your business domain.
            </p>
            {!step2Done && currentStep >= 2 && (
              <>
                <div className="flex gap-2">
                  <Input
                    type="email"
                    placeholder="you@yourcompany.com"
                    value={domainEmail}
                    onChange={e => setDomainEmail(e.target.value)}
                    disabled={domainSent}
                  />
                  {!domainSent ? (
                    <Button onClick={handleSendDomainCode} disabled={sendingDomain || !domainEmail} size="sm" className="shrink-0 gap-1.5">
                      {sendingDomain ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Send Code'}
                    </Button>
                  ) : (
                    <Button variant="ghost" size="sm" onClick={() => { setDomainSent(false); setDomainCode(''); }} className="shrink-0 text-xs">
                      Change
                    </Button>
                  )}
                </div>
                {domainSent && (
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter 6-digit code"
                      value={domainCode}
                      onChange={e => setDomainCode(e.target.value)}
                      maxLength={6}
                      className="max-w-[180px]"
                    />
                    <Button onClick={handleVerifyDomain} disabled={saving || !domainCode} size="sm">
                      {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Verify'}
                    </Button>
                    <Button variant="ghost" size="sm" onClick={handleSendDomainCode} disabled={sendingDomain} className="gap-1 text-xs text-muted-foreground">
                      <RefreshCw className="h-3 w-3" />Resend
                    </Button>
                  </div>
                )}
              </>
            )}
            {!step2Done && currentStep < 2 && (
              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                <AlertCircle className="h-3.5 w-3.5" /> Complete Step 1 first
              </p>
            )}
          </CardContent>
        </Card>

        {/* ── STEP 3: Business identity ── */}
        <Card className={cn('border', step3Done ? 'border-green-500/40' : currentStep === 3 ? 'border-primary/50' : 'border-border opacity-60')}>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary" />
              Step 3 — Business Identity
              {step3Done && <Badge className="bg-success/10 text-success border-green-500/30 ml-auto">Submitted</Badge>}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Provide either your company LinkedIn profile URL or GST registration number for final identity review.
            </p>
            {!step3Done && currentStep >= 3 && overallStatus !== 'submitted' && (
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">LinkedIn Company Page URL</label>
                  <Input
                    type="url"
                    placeholder="https://linkedin.com/company/yourcompany"
                    value={linkedin}
                    onChange={e => setLinkedin(e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <Separator className="flex-1" /> OR <Separator className="flex-1" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">GST Registration Number</label>
                  <Input
                    placeholder="e.g. 22AAAAA0000A1Z5"
                    value={gst}
                    onChange={e => setGst(e.target.value.toUpperCase())}
                    maxLength={15}
                  />
                </div>
                <Button
                  onClick={handleSubmitIdentity}
                  disabled={saving || (!linkedin.trim() && !gst.trim())}
                  className="gap-1.5 w-full md:w-auto"
                >
                  {saving
                    ? <><Loader2 className="h-4 w-4 animate-spin" />Submitting…</>
                    : <><ArrowRight className="h-4 w-4" />Submit for Review</>}
                </Button>
              </div>
            )}
            {!step3Done && currentStep < 3 && (
              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                <AlertCircle className="h-3.5 w-3.5" /> Complete Steps 1 &amp; 2 first
              </p>
            )}
          </CardContent>
        </Card>

        <p className="text-xs text-muted-foreground text-center">
          Questions? <Link to="/contact" className="text-primary hover:underline">Contact support</Link>
        </p>
      </div>
    </DashboardLayout>
  );
}
