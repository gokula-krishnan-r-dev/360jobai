import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/db/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Logo from '@/components/ui/Logo';
import { toast } from 'sonner';
import { ArrowLeft, Eye, EyeOff, Loader2, CheckCircle, XCircle } from 'lucide-react';
import PageMeta from '@/components/common/PageMeta';

type PageState = 'loading' | 'ready' | 'success' | 'invalid';

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [pageState, setPageState] = useState<PageState>('loading');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  // Supabase delivers the recovery session via onAuthStateChange with event PASSWORD_RECOVERY.
  // We wait for that event; if SIGNED_OUT or nothing arrives within a timeout → invalid link.
  useEffect(() => {
    const timeout = setTimeout(() => {
      // If still loading after 5 s, treat the link as invalid/expired
      setPageState(prev => prev === 'loading' ? 'invalid' : prev);
    }, 5000);

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        clearTimeout(timeout);
        setPageState('ready');
      } else if (event === 'SIGNED_OUT') {
        clearTimeout(timeout);
        setPageState('invalid');
      }
    });

    // Also check if there is already an active recovery session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        clearTimeout(timeout);
        setPageState('ready');
      }
    });

    return () => {
      clearTimeout(timeout);
      subscription.unsubscribe();
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) { toast.error('Please enter a new password'); return; }
    if (password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    if (password !== confirmPassword) { toast.error('Passwords do not match'); return; }

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setPageState('success');
      toast.success('Password updated successfully!');
      // Sign out and redirect to login after a short delay
      setTimeout(async () => {
        await supabase.auth.signOut();
        navigate('/login', { replace: true });
      }, 2500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update password';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-12">
      <PageMeta
        title="Set New Password | 360JobAI"
        description="Create a new secure password for your 360JobAI account."
      />
      <div className="w-full max-w-md space-y-6">

        {/* Logo + heading */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center mb-4">
            <Logo size="lg" />
          </div>
          <h1 className="text-2xl font-bold">Set a new password</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {pageState === 'success'
              ? 'Your password has been updated'
              : pageState === 'invalid'
              ? 'This reset link is invalid or has expired'
              : 'Choose a strong password for your account'}
          </p>
        </div>

        <Card className="border border-border shadow-card">
          <CardHeader className="pb-0">
            <CardTitle className="text-base font-medium">Reset Password</CardTitle>
          </CardHeader>
          <CardContent className="p-6">

            {/* Loading state */}
            {pageState === 'loading' && (
              <div className="flex flex-col items-center gap-4 py-6">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">Verifying reset link…</p>
              </div>
            )}

            {/* Success state */}
            {pageState === 'success' && (
              <div className="flex flex-col items-center gap-4 py-4 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-success/10">
                  <CheckCircle className="h-7 w-7 text-success" />
                </div>
                <div>
                  <p className="font-semibold text-sm">Password updated!</p>
                  <p className="text-xs text-muted-foreground mt-1">Redirecting you to sign in…</p>
                </div>
              </div>
            )}

            {/* Invalid / expired link */}
            {pageState === 'invalid' && (
              <div className="flex flex-col items-center gap-4 py-4 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10">
                  <XCircle className="h-7 w-7 text-destructive" />
                </div>
                <div>
                  <p className="font-semibold text-sm">Link invalid or expired</p>
                  <p className="text-xs text-muted-foreground mt-1 max-w-xs text-pretty">
                    Reset links expire after 1 hour. Please request a new one.
                  </p>
                </div>
                <Link to="/forgot-password">
                  <Button size="sm" className="mt-1 gap-1.5">Request new link</Button>
                </Link>
              </div>
            )}

            {/* Ready — show form */}
            {pageState === 'ready' && (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label className="text-sm font-normal mb-1.5 block">New Password</Label>
                  <div className="relative">
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="Min. 6 characters"
                      className="h-10 pr-10"
                      autoComplete="new-password"
                      autoFocus
                    />
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={() => setShowPassword(v => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-normal mb-1.5 block">Confirm Password</Label>
                  <div className="relative">
                    <Input
                      type={showConfirm ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      placeholder="Repeat your password"
                      className="h-10 pr-10"
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={() => setShowConfirm(v => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <Button type="submit" disabled={loading} className="w-full h-10 font-semibold gap-1.5">
                  {loading ? (
                    <><Loader2 className="h-4 w-4 animate-spin" /> Updating password…</>
                  ) : (
                    'Update Password'
                  )}
                </Button>
              </form>
            )}

            {/* Back link (shown unless loading) */}
            {pageState !== 'loading' && pageState !== 'success' && (
              <div className="mt-4 text-center">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to Sign In
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
