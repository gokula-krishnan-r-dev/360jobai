import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Briefcase, User, ArrowLeft, ArrowRight, Loader2, Eye, EyeOff, MailCheck } from 'lucide-react';
import Logo from '@/components/ui/Logo';
import { supabase } from '@/db/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { trackSignUp } from '@/lib/gtag';
import { toast } from 'sonner';
import PageMeta from '@/components/common/PageMeta';
import { PhoneField, LocationPicker, type LocationValue } from '@/components/common/LocationPicker';
import { COUNTRIES } from '@/lib/locationData';

type Role = 'job_seeker' | 'employer';

// Default to India (+91) for the dial code
const DEFAULT_COUNTRY = COUNTRIES.find(c => c.code === 'IN')!;

export default function RegisterPage() {
  const navigate = useNavigate();
  const { user, profile, loading: authLoading } = useAuth();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [role, setRole] = useState<Role>('job_seeker');
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '' });
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Step 3 — contact + location
  const [phone, setPhone] = useState('');
  const [dialCode, setDialCode] = useState(DEFAULT_COUNTRY.dialCode);
  const [dialFlag, setDialFlag] = useState(DEFAULT_COUNTRY.flag);
  const [dialCountryCode, setDialCountryCode] = useState(DEFAULT_COUNTRY.code);
  const [location, setLocation] = useState<LocationValue>({ countryCode: '', countryName: '', state: '', city: '' });

  // After successful registration, show the "check your email" screen
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);

  // Redirect already-authenticated users away from register page
  useEffect(() => {
    if (!authLoading && user && profile) {
      navigate(profile.role === 'employer' ? '/employer/dashboard' : '/dashboard', { replace: true });
    }
  }, [authLoading, user, profile, navigate]);

  // Suppress flash for already-logged-in users
  if (authLoading) return null;

  const handleNext = () => { setStep(2); };

  // Step 2 → Step 3: validate account details first
  const handleNextToStep3 = () => {
    if (!form.fullName.trim()) { toast.error('Please enter your full name'); return; }
    if (!form.email.trim()) { toast.error('Please enter your email'); return; }
    if (!form.password) { toast.error('Please enter a password'); return; }
    if (form.password !== form.confirmPassword) { toast.error('Passwords do not match'); return; }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    if (!agreed) { toast.error('Please agree to the Terms of Service'); return; }
    setStep(3);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!location.countryCode) { toast.error('Please select your country'); return; }

    setLoading(true);
    try {
      const fullPhone = phone ? `${dialCode}${phone}` : '';
      const { data, error } = await supabase.functions.invoke('register', {
        body: {
          email: form.email.trim(),
          password: form.password,
          full_name: form.fullName.trim(),
          role,
          phone: fullPhone || null,
          phone_country_code: phone ? dialCountryCode : null,
          country_code: location.countryCode,
          country_name: location.countryName,
          state: location.state || null,
          city: location.city || null,
        },
      });

      if (error) {
        // Try to extract a human-readable message from the response body
        let msg = error.message;
        try {
          if (error.context && typeof error.context.text === 'function') {
            const bodyText = await error.context.text();
            const parsed = JSON.parse(bodyText);
            msg = parsed.error || bodyText || msg;
          }
        } catch {
          // keep original msg
        }
        throw new Error(msg);
      }
      if (data?.error) throw new Error(data.error);

      // Registration successful — sign the user in directly and go to dashboard.
      trackSignUp('email', role === 'employer' ? 'employer' : 'seeker');
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: form.email.trim(),
        password: form.password,
      });
      if (signInError) {
        // Signed up but sign-in failed — fall back to login page
        toast.success('Account created! Please sign in.');
        navigate('/login');
        return;
      }
      toast.success('Welcome to 360JobAI! 🎉');
      navigate(role === 'employer' ? '/employer/dashboard' : '/dashboard', { replace: true });
    } catch (err: unknown) {
      const raw = err instanceof Error ? err.message : 'Registration failed. Please try again.';
      const msg = raw.toLowerCase().includes('already')
        ? 'An account with this email already exists.'
        : raw || 'Registration failed. Please try again.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  // ── Verify-email confirmation screen ──────────────────────────────────────
  if (registeredEmail) {
    return (
      <div
        className="relative min-h-screen flex flex-col items-center justify-start overflow-y-auto px-4 py-12"
        style={{ background: 'linear-gradient(145deg, #0a0520 0%, #0d0830 50%, #0a0520 100%)' }}
      >
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[500px] w-[500px] rounded-full opacity-25"
            style={{ background: 'radial-gradient(ellipse, #7c3aed 0%, transparent 65%)' }} />
        </div>
        <div className="relative z-10 w-full max-w-sm flex flex-col items-center gap-6 text-center">
          <Logo size="lg" />
          <div className="h-20 w-20 rounded-full flex items-center justify-center"
            style={{ background: 'rgba(124,58,237,0.2)', border: '1px solid rgba(139,92,246,0.4)' }}>
            <MailCheck className="h-10 w-10" style={{ color: '#a78bfa' }} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">Check your inbox</h1>
            <p className="mt-2 text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.55)' }}>
              We sent a confirmation link to<br />
              <span className="font-semibold" style={{ color: '#a78bfa' }}>{registeredEmail}</span>
            </p>
            <p className="mt-3 text-xs" style={{ color: 'rgba(255,255,255,0.38)' }}>
              Click the link in the email to activate your account, then sign in.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="w-full h-12 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-opacity hover:opacity-90"
            style={{ background: 'linear-gradient(135deg, #7c3aed 0%, #9333ea 100%)' }}
          >
            Go to Sign In <ArrowRight className="h-4 w-4" />
          </button>
          <p className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>
            Didn't receive it? Check your spam folder or{' '}
            <button
              type="button"
              className="underline"
              style={{ color: '#a78bfa' }}
              onClick={() => setRegisteredEmail(null)}
            >
              try again
            </button>.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-start overflow-y-auto px-4 py-12"
      style={{ background: 'linear-gradient(145deg, #0a0520 0%, #0d0830 50%, #0a0520 100%)' }}>
      <PageMeta
        title="Create Account | 360JobAI"
        description="Join 360JobAI — India's AI-powered job portal. Create a free account as a job seeker or employer and get started in minutes."
        keywords="register 360JobAI, create job portal account India, sign up job seeker, employer registration India"
      />

      {/* Decorative glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[500px] w-[500px] rounded-full opacity-25"
          style={{ background: 'radial-gradient(ellipse, #7c3aed 0%, transparent 65%)' }} />
        <div className="absolute -bottom-32 -right-20 h-[400px] w-[400px] rounded-full opacity-15"
          style={{ background: 'radial-gradient(ellipse, #6d28d9 0%, transparent 65%)' }} />
        {/* Star particles */}
        {[{ top: '12%', left: '8%' }, { top: '25%', right: '6%' }, { top: '70%', left: '5%' }, { top: '80%', right: '10%' }].map((s, i) => (
          <div key={i} className="absolute h-1 w-1 rounded-full" style={{ ...s, background: 'rgba(167,139,250,0.6)' }} />
        ))}
      </div>

      <div className="relative z-10 w-full max-w-sm">
        {/* Logo + heading */}
        <div className="flex flex-col items-center mb-6">
          <Logo size="lg" />
          <h1 className="mt-5 text-2xl font-black text-white text-center">
            Create your <span style={{ color: '#a78bfa' }}>account</span>
          </h1>
          <p className="mt-1.5 text-sm text-center" style={{ color: 'rgba(255,255,255,0.5)' }}>
            Start finding jobs or hire great talent today
          </p>
        </div>

        {/* Step indicator — 3 steps */}
        <div className="flex items-center justify-center gap-3 mb-6">
          {[1, 2, 3].map(s => (
            <div key={s} className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold transition-all"
                style={{
                  background: step >= s ? 'linear-gradient(135deg, #7c3aed, #9333ea)' : 'rgba(255,255,255,0.08)',
                  border: step >= s ? 'none' : '1px solid rgba(255,255,255,0.15)',
                  color: step >= s ? '#fff' : 'rgba(255,255,255,0.4)',
                }}>
                {s}
              </div>
              {s < 3 && (
                <div className="h-0.5 w-8 rounded-full transition-all"
                  style={{ background: step > s ? 'linear-gradient(90deg,#7c3aed,#9333ea)' : 'rgba(255,255,255,0.12)' }} />
              )}
            </div>
          ))}
        </div>

        {/* Card */}
        <div className="rounded-2xl p-6" style={{
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(139,92,246,0.25)',
          backdropFilter: 'blur(16px)',
        }}>

          {/* ── Step 1: Role Selection ── */}
          {step === 1 && (
            <div className="space-y-5">
              <div className="flex items-center gap-3 mb-1">
                <div className="h-px flex-1" style={{ background: 'rgba(255,255,255,0.1)' }} />
                <p className="text-sm font-semibold text-white">I am looking to...</p>
                <div className="h-px flex-1" style={{ background: 'rgba(255,255,255,0.1)' }} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                {([
                  { id: 'job_seeker', label: 'Find a Job', desc: "I'm a job seeker", icon: <User className="h-7 w-7" /> },
                  { id: 'employer',   label: 'Hire Talent', desc: "I'm an employer",  icon: <Briefcase className="h-7 w-7" /> },
                ] as { id: Role; label: string; desc: string; icon: React.ReactNode }[]).map(r => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRole(r.id)}
                    className="relative flex flex-col items-center gap-3 rounded-2xl py-7 px-4 text-center transition-all cursor-pointer"
                    style={{
                      background: role === r.id ? 'rgba(124,58,237,0.15)' : 'rgba(255,255,255,0.04)',
                      border: role === r.id ? '2px solid #7c3aed' : '1px solid rgba(255,255,255,0.1)',
                    }}
                  >
                    {role === r.id && (
                      <span className="absolute top-2.5 right-2.5 h-5 w-5 rounded-full flex items-center justify-center"
                        style={{ background: '#7c3aed' }}>
                        <svg viewBox="0 0 12 12" className="h-3 w-3 fill-white"><path d="M10 3L5 8.5 2 5.5" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      </span>
                    )}
                    <div className="h-14 w-14 rounded-full flex items-center justify-center"
                      style={{ background: 'rgba(255,255,255,0.07)', color: role === r.id ? '#a78bfa' : 'rgba(255,255,255,0.5)' }}>
                      {r.icon}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">{r.label}</p>
                      <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.45)' }}>{r.desc}</p>
                    </div>
                    {/* Bottom accent line */}
                    <div className="h-0.5 w-8 rounded-full mt-1"
                      style={{ background: role === r.id ? '#7c3aed' : 'rgba(255,255,255,0.1)' }} />
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="w-full h-12 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-opacity hover:opacity-90"
                style={{ background: 'linear-gradient(135deg, #7c3aed 0%, #9333ea 100%)' }}
              >
                Next <ArrowRight className="h-4 w-4" />
              </button>

              <p className="text-sm text-center" style={{ color: 'rgba(255,255,255,0.5)' }}>
                Already have an account?{' '}
                <Link to="/login" className="font-semibold" style={{ color: '#a78bfa' }}>Sign in</Link>
              </p>
            </div>
          )}

          {/* ── Step 2: Account Details ── */}
          {step === 2 && (
            <div>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex items-center gap-1.5 text-xs mb-4 transition-colors"
                style={{ color: 'rgba(255,255,255,0.45)' }}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to role selection
              </button>

              <form onSubmit={e => { e.preventDefault(); handleNextToStep3(); }} className="space-y-4">
                  {[
                    { label: role === 'employer' ? 'Contact Name' : 'Full Name', key: 'fullName', placeholder: 'Your full name', type: 'text', autoComplete: 'name' },
                    { label: 'Email Address', key: 'email', placeholder: 'you@example.com', type: 'email', autoComplete: 'email' },
                  ].map(f => (
                    <div key={f.key}>
                      <Label className="text-sm font-medium text-white/80 mb-1.5 block">{f.label}</Label>
                      <Input
                        type={f.type}
                        value={form[f.key as keyof typeof form]}
                        onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                        placeholder={f.placeholder}
                        className="h-11 text-white placeholder:text-white/30"
                        style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(139,92,246,0.3)', borderRadius: 10 }}
                        autoComplete={f.autoComplete}
                      />
                    </div>
                  ))}

                  {[
                    { label: 'Password', key: 'password', show: showPassword, toggle: () => setShowPassword(v => !v), placeholder: 'Min. 6 characters', autoComplete: 'new-password' },
                    { label: 'Confirm Password', key: 'confirmPassword', show: showConfirm, toggle: () => setShowConfirm(v => !v), placeholder: 'Repeat your password', autoComplete: 'new-password' },
                  ].map(f => (
                    <div key={f.key}>
                      <Label className="text-sm font-medium text-white/80 mb-1.5 block">{f.label}</Label>
                      <div className="relative">
                        <Input
                          type={f.show ? 'text' : 'password'}
                          value={form[f.key as keyof typeof form]}
                          onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                          placeholder={f.placeholder}
                          className="h-11 pr-10 text-white placeholder:text-white/30"
                          style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(139,92,246,0.3)', borderRadius: 10 }}
                          autoComplete={f.autoComplete}
                        />
                        <button type="button" tabIndex={-1} onClick={f.toggle}
                          className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'rgba(255,255,255,0.4)' }}>
                          {f.show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                  ))}

                  <div className="flex items-start gap-2">
                    <Checkbox id="terms" checked={agreed} onCheckedChange={v => setAgreed(!!v)}
                      className="mt-0.5 border-primary/50 data-[state=checked]:bg-primary" />
                    <Label htmlFor="terms" className="text-xs leading-relaxed cursor-pointer" style={{ color: 'rgba(255,255,255,0.5)' }}>
                      I agree to the{' '}
                      <Link to="/terms" target="_blank" className="underline" style={{ color: '#a78bfa' }}>Terms of Service</Link>{' '}and{' '}
                      <Link to="/privacy" target="_blank" className="underline" style={{ color: '#a78bfa' }}>Privacy Policy</Link>
                    </Label>
                  </div>

                  {/* Advances to Step 3 */}
                  <button
                    type="submit"
                    className="w-full h-12 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-opacity hover:opacity-90"
                    style={{ background: 'linear-gradient(135deg, #7c3aed 0%, #9333ea 100%)' }}
                  >
                    Next <ArrowRight className="h-4 w-4" />
                  </button>

                  <p className="text-sm text-center" style={{ color: 'rgba(255,255,255,0.5)' }}>
                    Already have an account?{' '}
                    <Link to="/login" className="font-semibold" style={{ color: '#a78bfa' }}>Sign in</Link>
                  </p>
                </form>
            </div>
          )}

          {/* ── Step 3: Contact & Location ── */}
          {step === 3 && (
            <div>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="flex items-center gap-1.5 text-xs mb-4 transition-colors"
                style={{ color: 'rgba(255,255,255,0.45)' }}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to account details
              </button>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Phone with country dial code */}
                <PhoneField
                  dialCode={dialCode}
                  flag={dialFlag}
                  phone={phone}
                  onDialCodeChange={c => {
                    setDialCode(c.dialCode);
                    setDialFlag(c.flag);
                    setDialCountryCode(c.code);
                  }}
                  onPhoneChange={setPhone}
                />

                {/* Divider */}
                <div className="flex items-center gap-3 py-1">
                  <div className="h-px flex-1" style={{ background: 'rgba(255,255,255,0.08)' }} />
                  <span className="text-[11px] font-medium" style={{ color: 'rgba(255,255,255,0.3)' }}>Your location</span>
                  <div className="h-px flex-1" style={{ background: 'rgba(255,255,255,0.08)' }} />
                </div>

                {/* Cascading country → state → city */}
                <LocationPicker value={location} onChange={setLocation} />

                <p className="text-[11px] text-center pt-1" style={{ color: 'rgba(255,255,255,0.3)' }}>
                  Contact number and location are optional but help employers find you.
                </p>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-12 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-opacity hover:opacity-90 disabled:opacity-60"
                  style={{ background: 'linear-gradient(135deg, #7c3aed 0%, #9333ea 100%)' }}
                >
                  {loading ? (
                    <><Loader2 className="h-4 w-4 animate-spin" />Creating account…</>
                  ) : (
                    <>Create Account <ArrowRight className="h-4 w-4" /></>
                  )}
                </button>

                <p className="text-sm text-center" style={{ color: 'rgba(255,255,255,0.5)' }}>
                  Already have an account?{' '}
                  <Link to="/login" className="font-semibold" style={{ color: '#a78bfa' }}>Sign in</Link>
                </p>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

