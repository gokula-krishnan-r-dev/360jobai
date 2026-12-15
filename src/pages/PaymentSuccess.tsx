import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import MainLayout from '@/components/layouts/MainLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, CheckCircle, XCircle, Crown } from 'lucide-react';
import { supabase } from '@/db/supabase';
import PageMeta from '@/components/common/PageMeta';

type State = 'loading' | 'success' | 'failed' | 'missing';

export default function PaymentSuccessPage() {
  const [params] = useSearchParams();
  const paymentId = params.get('payment_id');  // Razorpay
  const hasParam = !!paymentId;
  const [state, setState] = useState<State>(hasParam ? 'loading' : 'missing');
  const [plan, setPlan] = useState<string | null>(null);

  useEffect(() => {
    if (!hasParam) return;

    if (paymentId) {
      // Razorpay: payment was already verified in the modal handler before redirect.
      // Just confirm the subscription was provisioned by querying DB.
      const checkSub = async (pid: string): Promise<string | null> => {
        const { data } = await supabase
          .from('subscriptions')
          .select('plan')
          .eq('razorpay_payment_id', pid)
          .eq('status', 'active')
          .maybeSingle();
        return data?.plan ?? null;
      };

      (async () => {
        try {
          let foundPlan = await checkSub(paymentId);
          if (!foundPlan) {
            await new Promise(r => setTimeout(r, 3000));
            foundPlan = await checkSub(paymentId);
          }
          if (foundPlan) { setPlan(foundPlan); setState('success'); }
          else setState('failed');
        } catch {
          setState('failed');
        }
      })();
    }
  }, [paymentId, hasParam]);

  return (
    <MainLayout>
      <PageMeta
        title="Payment Successful | 360JobAI Premium"
        description="Your 360JobAI premium subscription is now active. Enjoy AI-powered job matching, unlimited applications, and priority support."
      />
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <Card className="border border-border">
          <CardContent className="p-8 space-y-5">
            {state === 'loading' && (
              <>
                <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
                <p className="font-semibold text-lg">Verifying payment…</p>
                <p className="text-sm text-muted-foreground">Please wait while we confirm your subscription.</p>
              </>
            )}
            {state === 'success' && (
              <>
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-success/10 mx-auto">
                  <CheckCircle className="h-8 w-8 text-success" />
                </div>
                <div>
                  <p className="font-bold text-xl">Payment Successful!</p>
                  {plan && (
                    <p className="text-sm text-muted-foreground mt-1 capitalize">
                      Your <strong>{plan} Pack</strong> subscription is now active.
                    </p>
                  )}
                </div>
                <div className="flex flex-col gap-2 pt-2">
                  <Link to="/jobs"><Button className="w-full">Browse Jobs</Button></Link>
                  <Link to="/subscription"><Button variant="outline" className="w-full gap-1.5"><Crown className="h-4 w-4" /> View Subscription</Button></Link>
                </div>
              </>
            )}
            {state === 'failed' && (
              <>
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10 mx-auto">
                  <XCircle className="h-8 w-8 text-destructive" />
                </div>
                <div>
                  <p className="font-bold text-xl">Verification Failed</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    We couldn't confirm your payment. If you were charged, visit your subscription page to verify manually or contact support.
                  </p>
                </div>
                <div className="flex flex-col gap-2 pt-2">
                  <Link to="/subscription"><Button className="w-full">My Subscription</Button></Link>
                  <Link to="/pricing"><Button variant="outline" className="w-full">Try Again</Button></Link>
                </div>
              </>
            )}
            {state === 'missing' && (
              <>
                <p className="font-semibold text-lg">No payment session found</p>
                <Link to="/pricing"><Button>View Plans</Button></Link>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
