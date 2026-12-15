import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/db/supabase';
import { Loader2 } from 'lucide-react';
import Logo from '@/components/ui/Logo';
import { toast } from 'sonner';

/**
 * OAuth callback handler — Supabase redirects here after Google sign-in.
 * Exchanges the URL hash/code for a session, then redirects to dashboard.
 */
export default function AuthCallback() {
  const navigate = useNavigate();
  const processed = useRef(false);

  useEffect(() => {
    if (processed.current) return;
    processed.current = true;

    const handleCallback = async () => {
      try {
        // Supabase automatically parses the hash/code from the URL
        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;

        if (data.session) {
          // Session established — fetch profile to determine redirect
          const { data: profile } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', data.session.user.id)
            .single();

          toast.success('Signed in with Google!');
          navigate(
            profile?.role === 'employer' ? '/employer/dashboard' : '/dashboard',
            { replace: true }
          );
        } else {
          // No session yet — might still be processing; listen for auth state change
          const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (_event, session) => {
              subscription.unsubscribe();
              if (session) {
                const { data: profile } = await supabase
                  .from('profiles')
                  .select('role')
                  .eq('id', session.user.id)
                  .single();

                toast.success('Signed in with Google!');
                navigate(
                  profile?.role === 'employer' ? '/employer/dashboard' : '/dashboard',
                  { replace: true }
                );
              } else {
                toast.error('Sign-in failed. Please try again.');
                navigate('/login', { replace: true });
              }
            }
          );
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Authentication failed';
        toast.error(msg);
        navigate('/login', { replace: true });
      }
    };

    void handleCallback();
  }, [navigate]);

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center gap-6"
      style={{ background: 'linear-gradient(145deg,#0a0520 0%,#0d0830 50%,#0a0520 100%)' }}
    >
      <Logo size="lg" />
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin" style={{ color: '#a78bfa' }} />
        <p className="text-sm font-medium" style={{ color: 'rgba(255,255,255,0.6)' }}>
          Completing sign-in…
        </p>
      </div>
    </div>
  );
}
