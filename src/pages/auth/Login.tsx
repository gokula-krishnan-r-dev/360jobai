import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import Logo from '@/components/ui/Logo';
import { toast } from 'sonner';
import { Eye, EyeOff, Loader2, Mail, Lock, ArrowRight, ShieldCheck } from 'lucide-react';
import PageMeta from '@/components/common/PageMeta';
import { supabase } from '@/db/supabase';

export default function LoginPage() {
  const { signIn, user, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && user && profile) {
      navigate(profile.role === 'employer' ? '/employer/dashboard' : '/dashboard', { replace: true });
    }
  }, [authLoading, user, profile, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { toast.error('Please fill in all fields'); return; }
    setLoading(true);
    try {
      await signIn(email, password, rememberMe);
      toast.success('Welcome back!');
    } catch (err: unknown) {
      const raw = err instanceof Error ? err.message : 'Invalid credentials';
      // Surface a clear, actionable message when the email hasn't been confirmed yet
      const msg = raw.toLowerCase().includes('email not confirmed')
        ? 'Please confirm your email first — check your inbox for the verification link.'
        : raw;
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) return null;

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden px-4 py-12"
      style={{ background: 'linear-gradient(145deg, #0a0520 0%, #0d0830 40%, #130a45 70%, #0a0520 100%)' }}>
      <PageMeta
        title="Sign In | 360JobAI"
        description="Sign in to your 360JobAI account to access AI-powered job matching, resume tools, and career guidance."
        keywords="360JobAI login, job portal sign in, career platform login India"
      />

      {/* Decorative diagonal light streaks */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 h-[600px] w-[600px] rounded-full opacity-20"
          style={{ background: 'radial-gradient(ellipse, #7c3aed 0%, transparent 60%)' }} />
        <div className="absolute -bottom-40 -right-20 h-[500px] w-[500px] rounded-full opacity-15"
          style={{ background: 'radial-gradient(ellipse, #6d28d9 0%, transparent 65%)' }} />
        {/* Diagonal streaks */}
        <div className="absolute inset-0" style={{
          background: 'linear-gradient(135deg, transparent 40%, rgba(139,92,246,0.06) 50%, transparent 60%), linear-gradient(45deg, transparent 35%, rgba(124,58,237,0.04) 48%, transparent 58%)'
        }} />
        {/* Top-right subtle corner glow */}
        <div className="absolute top-0 right-0 h-64 w-64 opacity-30"
          style={{ background: 'radial-gradient(ellipse at top right, rgba(139,92,246,0.5) 0%, transparent 60%)' }} />
      </div>

      {/* Top nav hint */}
      <div className="absolute top-6 right-6 flex items-center gap-2 text-xs"
        style={{ color: 'rgba(255,255,255,0.4)' }}>
        <span>Find</span><span style={{ color: 'rgba(139,92,246,0.6)' }}>•</span>
        <span>Work</span><span style={{ color: 'rgba(139,92,246,0.6)' }}>•</span>
        <span>Grow</span>
      </div>

      <div className="relative z-10 w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <Logo size="lg" />
          <h1 className="mt-6 text-3xl font-black text-white text-center">
            Welcome <span style={{ color: '#a78bfa' }}>Back</span> 👋
          </h1>
          <p className="mt-2 text-sm text-center" style={{ color: 'rgba(255,255,255,0.5)' }}>
            Sign in to continue your career journey
          </p>
        </div>

        {/* Form card */}
        <div className="rounded-2xl p-6" style={{
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(139,92,246,0.25)',
          backdropFilter: 'blur(16px)',
        }}>
          {/* Card header row */}
          <div className="flex items-center gap-3 mb-5">
            <div className="h-10 w-10 rounded-full flex items-center justify-center shrink-0"
              style={{ background: 'rgba(124,58,237,0.2)', border: '1px solid rgba(139,92,246,0.3)' }}>
              <Lock className="h-5 w-5" style={{ color: '#a78bfa' }} />
            </div>
            <div>
              <p className="text-base font-bold text-white">Sign In</p>
              <p className="text-xs" style={{ color: 'rgba(255,255,255,0.45)' }}>Access your 360JOBAi account</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email */}
              <div>
                <Label className="text-sm font-medium text-white/80 mb-1.5 block">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: 'rgba(167,139,250,0.7)' }} />
                  <Input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-12 pl-10 text-white placeholder:text-white/30"
                    style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(139,92,246,0.3)', borderRadius: 12 }}
                    autoComplete="email"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <Label className="text-sm font-medium text-white/80 mb-1.5 block">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: 'rgba(167,139,250,0.7)' }} />
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="h-12 pl-10 pr-10 text-white placeholder:text-white/30"
                    style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(139,92,246,0.3)', borderRadius: 12 }}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowPassword(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    style={{ color: 'rgba(255,255,255,0.4)' }}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Remember me */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="remember-me"
                    checked={rememberMe}
                    onCheckedChange={v => setRememberMe(v === true)}
                    className="border-primary/50 data-[state=checked]:bg-primary"
                  />
                  <Label htmlFor="remember-me" className="text-sm cursor-pointer select-none" style={{ color: 'rgba(255,255,255,0.7)' }}>
                    Remember me
                  </Label>
                </div>
                <span className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>Stay signed in</span>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-opacity hover:opacity-90 disabled:opacity-60"
                style={{ background: 'linear-gradient(135deg, #7c3aed 0%, #9333ea 100%)' }}
              >
                {loading ? (
                  <><Loader2 className="h-4 w-4 animate-spin" />Signing in…</>
                ) : (
                  <>Sign In <ArrowRight className="h-4 w-4" /></>
                )}
              </button>

              {/* Forgot password — prominent standalone button */}
              <Link
                to="/forgot-password"
                className="w-full h-11 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all hover:opacity-90 border"
                style={{
                  background: 'rgba(124,58,237,0.12)',
                  border: '1px solid rgba(139,92,246,0.4)',
                  color: '#c4b5fd',
                }}
              >
                <Lock className="h-4 w-4" />
                Forgot Password?
              </Link>
            </form>

          <p className="text-sm text-center mt-4" style={{ color: 'rgba(255,255,255,0.5)' }}>
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold underline" style={{ color: '#a78bfa' }}>Create one</Link>
          </p>
        </div>

        {/* Terms */}
        <div className="mt-5 flex items-start gap-3 px-1">
          <ShieldCheck className="h-5 w-5 mt-0.5 shrink-0" style={{ color: 'rgba(167,139,250,0.7)' }} />
          <p className="text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,0.4)' }}>
            By signing in you agree to our{' '}
            <Link to="/terms" className="underline" style={{ color: '#a78bfa' }}>Terms of Service</Link>
            {' '}and{' '}
            <Link to="/privacy" className="underline" style={{ color: '#a78bfa' }}>Privacy Policy</Link>.
          </p>
        </div>

        {/* Trust bar */}
        <p className="text-center text-xs mt-6" style={{ color: 'rgba(255,255,255,0.3)' }}>
          • Trusted by 1L+ Job Seekers & Employers •
        </p>
      </div>
    </div>
  );
}
