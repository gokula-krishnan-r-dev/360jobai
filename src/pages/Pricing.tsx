import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import MainLayout from '@/components/layouts/MainLayout';
import PageMeta from '@/components/common/PageMeta';
import { buildBreadcrumbJsonLd, buildSoftwareAppJsonLd } from '@/lib/seo';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/db/supabase';
import { toast } from 'sonner';
import { Check, Star, Zap, Crown, Loader2, ChevronDown } from 'lucide-react';
import { useCurrency } from '@/contexts/CurrencyContext';
import { preloadRazorpaySdk } from '@/lib/razorpay';

// ── Price calculations ───────────────────────────────────────────────────────
function calcPrice(base: number) {
  const gst       = +(base * 0.18).toFixed(2);
  const txn       = +(base * 0.02).toFixed(2);
  const gstOnTxn  = +(txn * 0.18).toFixed(2);
  const total     = Math.round(base + gst + txn + gstOnTxn);
  return { base, total };
}

const PLANS = [
  {
    key: 'basic',
    name: 'Starter',
    icon: <Zap className="h-5 w-5" />,
    price: calcPrice(206.87),
    accentColor: '#60a5fa',
    glow: 'rgba(96,165,250,0.14)',
    badge: null,
    description: 'Perfect for individuals just getting started',
    features: [
      '10 Job Applications / month',
      '5 Freelance Bids / month',
      'Basic analytics dashboard',
      'Community forum access',
      'Email support (48h SLA)',
    ],
  },
  {
    key: 'gold',
    name: 'Professional',
    icon: <Star className="h-5 w-5" />,
    price: calcPrice(605.69),
    accentColor: '#a78bfa',
    glow: 'rgba(167,139,250,0.18)',
    badge: 'Most Popular',
    description: 'Advanced tools for active professionals',
    features: [
      'Everything in Starter, plus:',
      '50 Job Applications / month',
      '20 Freelance Bids / month',
      'Advanced reporting & insights',
      'Priority email support (24h SLA)',
    ],
  },
  {
    key: 'premium',
    name: 'Enterprise',
    icon: <Crown className="h-5 w-5" />,
    price: calcPrice(2009.80),
    accentColor: '#f472b6',
    glow: 'rgba(244,114,182,0.14)',
    badge: 'Best Value',
    description: 'Maximum power and white-glove support',
    features: [
      'Everything in Professional, plus:',
      'Unlimited Job Applications',
      'Unlimited Freelance Bids',
      'Dedicated account manager',
      '24/7 Phone & Live chat support',
    ],
  },
];

const FAQS = [
  { q: 'Can I change my plan later?', a: 'Yes! Upgrade anytime. Your new plan activates immediately and the billing cycle resets.' },
  { q: 'Is the price shown final? Any hidden charges?', a: 'The shown figure is the complete amount — it already includes 18% GST and the 2% payment gateway charge. No hidden costs.' },
  { q: 'Does the subscription auto-renew?', a: 'Subscriptions renew monthly on the same date each month. You can cancel anytime from your settings.' },
  { q: 'How are payments processed?', a: "Payments go through Razorpay, India's leading payment gateway. We accept all major debit/credit cards, UPI, net banking, and wallets. Your card data is never stored on our servers." },
  { q: 'Can I get a refund?', a: 'We offer a 3-day refund window for first-time subscribers. Contact support within 3 days of purchase.' },
];

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }} className="last:border-0">
      <button onClick={() => setOpen(v => !v)}
        className="flex w-full items-center justify-between py-4 text-left text-sm font-medium transition-colors"
        style={{ color: open ? '#a78bfa' : 'rgba(255,255,255,0.75)' }}>
        <span>{q}</span>
        <ChevronDown className={`h-4 w-4 shrink-0 ml-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          style={{ color: 'rgba(255,255,255,0.35)' }} />
      </button>
      <div className={`grid transition-all duration-200 ease-in-out ${open ? 'grid-rows-[1fr] opacity-100 pb-4' : 'grid-rows-[0fr] opacity-0'}`}>
        <p className="overflow-hidden text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.45)' }}>{a}</p>
      </div>
    </div>
  );
}

export default function PricingPage() {
  const { user } = useAuth();
  const { convertAmount } = useCurrency();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  // Track in-flight order creation to prevent duplicate clicks
  const inFlightRef = useRef(false);

  // ── Preload Razorpay SDK as soon as the Pricing page mounts ───────────────
  useEffect(() => {
    preloadRazorpaySdk();
  }, []);

  const handleSubscribe = async (baseKey: string) => {
    if (!user) { toast.error('Please sign in to subscribe'); return; }
    // Prevent duplicate concurrent submissions
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setLoadingPlan(baseKey);

    try {
      // SDK should already be loaded from page-mount preload — resolves instantly
      const loaded = await preloadRazorpaySdk();
      if (!loaded || !(window as any).Razorpay) {
        throw new Error(
          'Razorpay checkout was blocked (ad-blocker?). Please disable it for this site and try again.'
        );
      }

      // Grab access token from cached session — no extra round trip
      const { data: { session } } = await supabase.auth.getSession();

      const res = await supabase.functions.invoke('razorpay_create_order', {
        body: { plan: baseKey },
        headers: { Authorization: `Bearer ${session?.access_token}` },
      });

      if (res.error) {
        let errMsg = 'Network error connecting to payment server.';
        try {
          if ((res.error as any).context && typeof (res.error as any).context.json === 'function') {
            const errJson = await (res.error as any).context.json();
            if (errJson?.message) errMsg = errJson.message;
          } else if (res.error.message && res.error.message !== 'Edge Function returned a non-2xx status code') {
            errMsg = res.error.message;
          }
        } catch { /* ignore */ }
        throw new Error(errMsg);
      }

      const { code, data: orderData, message } = res.data || {};
      if (code !== 'SUCCESS' || !orderData) throw new Error(message || 'Order creation failed on the server.');

      // Open checkout immediately — no delays, no intermediate state updates
      const rzp = new (window as any).Razorpay({
        key:         orderData.keyId,
        amount:      orderData.amount,
        currency:    orderData.currency,
        name:        '360JobAI',
        description: orderData.planName,
        order_id:    orderData.razorpayOrderId,
        // Prefill from authenticated user — faster UX on the checkout screen
        prefill: {
          email: user.email  ?? '',
          name:  user.user_metadata?.full_name ?? '',
          contact: user.user_metadata?.phone ?? '',
        },
        theme: { color: '#7c3aed' },
        handler: async (response: any) => {
          try {
            const verifyRes = await supabase.functions.invoke('razorpay_verify_payment', {
              body: {
                razorpay_order_id:   response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature:  response.razorpay_signature,
              },
            });
            if (verifyRes.error) {
              toast.error('Payment verification failed. Contact support if you were charged.');
              return;
            }
            if (verifyRes.data?.code === 'SUCCESS') {
              window.location.href = `/payment-success?payment_id=${response.razorpay_payment_id}`;
            } else {
              toast.error('Verification failed. Please contact support.');
            }
          } finally {
            setLoadingPlan(null);
            inFlightRef.current = false;
          }
        },
        modal: {
          ondismiss: () => {
            setLoadingPlan(null);
            inFlightRef.current = false;
          },
        },
      });

      rzp.on('payment.failed', (response: any) => {
        toast.error(response.error?.description || 'Payment failed');
        setLoadingPlan(null);
        inFlightRef.current = false;
      });

      rzp.open();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to start checkout. Please try again.';
      toast.error(msg);
      setLoadingPlan(null);
      inFlightRef.current = false;
    }
  };

  return (
    <MainLayout>
      <PageMeta
        title="Pricing | Upgrade Your Experience"
        description="Choose the perfect plan. Start for free and upgrade as you grow."
        url="https://360jobai.com/pricing"
        jsonLd={[
          buildBreadcrumbJsonLd([{ name: 'Home', url: 'https://360jobai.com' }, { name: 'Pricing', url: 'https://360jobai.com/pricing' }]),
          buildSoftwareAppJsonLd(),
        ]}
      />

      <div className="relative min-h-screen overflow-hidden"
        style={{ background: 'linear-gradient(180deg,#0d0820 0%,#0f0a2a 60%,#0d0820 100%)' }}>
        {/* Background glows */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute left-1/2 -translate-x-1/2 -top-32 h-96 w-[700px] rounded-full opacity-25"
            style={{ background: 'radial-gradient(ellipse,#7c3aed 0%,transparent 70%)' }} />
          <div className="absolute left-1/4 top-1/2 h-72 w-72 rounded-full opacity-10"
            style={{ background: 'radial-gradient(ellipse,#a78bfa 0%,transparent 70%)' }} />
          <div className="absolute right-1/4 top-1/3 h-72 w-72 rounded-full opacity-10"
            style={{ background: 'radial-gradient(ellipse,#f472b6 0%,transparent 70%)' }} />
        </div>

        <div className="relative mx-auto max-w-6xl px-4 md:px-6 py-16 md:py-24 space-y-16">

          {/* ── Hero header ── */}
          <motion.div
            initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.0, 0.0, 0.2, 1] as const }}
            className="text-center space-y-5 max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold mb-2"
              style={{ background: 'rgba(167,139,250,0.1)', border: '1px solid rgba(167,139,250,0.25)', color: '#a78bfa' }}>
              <Zap className="h-3.5 w-3.5" /> Simple, transparent pricing
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white text-balance">
              Invest in your{' '}
              <span style={{ background: 'linear-gradient(135deg,#a78bfa,#f472b6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                career growth
              </span>
            </h1>
            <p className="text-base md:text-lg text-pretty" style={{ color: 'rgba(255,255,255,0.5)' }}>
              No hidden fees. Monthly billing — cancel anytime.
            </p>
          </motion.div>

          {/* ── Pricing cards ── */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {PLANS.map((plan, i) => {
              const isPopular = plan.badge === 'Most Popular';
              const isLoading = loadingPlan === plan.key;
              return (
                <motion.div key={plan.key}
                  initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 + i * 0.1, ease: [0.0, 0.0, 0.2, 1] as const }}
                  className={`relative flex flex-col rounded-2xl p-6 gap-6 ${isPopular ? 'md:-translate-y-3' : ''}`}
                  style={{
                    background: isPopular
                      ? `linear-gradient(145deg,rgba(124,58,237,0.22) 0%,rgba(13,8,32,0.95) 100%)`
                      : 'rgba(255,255,255,0.035)',
                    border: isPopular
                      ? '1px solid rgba(167,139,250,0.45)'
                      : '1px solid rgba(255,255,255,0.08)',
                    boxShadow: isPopular ? `0 0 40px rgba(124,58,237,0.2)` : 'none',
                  }}>
                  {/* Popular glow */}
                  {isPopular && (
                    <div className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 h-28 w-28 rounded-full opacity-40"
                      style={{ background: 'radial-gradient(ellipse,#7c3aed 0%,transparent 70%)' }} />
                  )}

                  {/* Badge */}
                  {plan.badge && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider"
                        style={isPopular
                          ? { background: 'linear-gradient(135deg,#7c3aed,#9333ea)', color: '#fff' }
                          : { background: 'rgba(244,114,182,0.15)', color: '#f472b6', border: '1px solid rgba(244,114,182,0.3)' }}>
                        {plan.badge}
                      </span>
                    </div>
                  )}

                  {/* Icon + name */}
                  <div className="space-y-3 pt-1">
                    <div className="h-12 w-12 rounded-2xl flex items-center justify-center"
                      style={{ background: plan.glow, color: plan.accentColor }}>
                      {plan.icon}
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-white">{plan.name}</h3>
                      <p className="text-sm mt-0.5 text-pretty" style={{ color: 'rgba(255,255,255,0.45)' }}>{plan.description}</p>
                    </div>
                  </div>

                  {/* Price */}
                  <div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-black tracking-tight tabular-nums text-white">
                        {convertAmount(plan.price.total)}
                      </span>
                      <span className="font-medium text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>/mo</span>
                    </div>
                    <p className="text-[11px] mt-1" style={{ color: 'rgba(255,255,255,0.3)' }}>
                      Incl. 18% GST &amp; gateway fees
                    </p>
                  </div>

                  {/* CTA */}
                  <button
                    disabled={isLoading}
                    onClick={() => handleSubscribe(plan.key)}
                    className="w-full py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-opacity hover:opacity-90 disabled:opacity-60"
                    style={isPopular
                      ? { background: 'linear-gradient(135deg,#7c3aed,#9333ea)', color: '#fff' }
                      : { background: plan.glow, color: plan.accentColor, border: `1px solid ${plan.accentColor}40` }}>
                    {isLoading ? <><Loader2 className="h-4 w-4 animate-spin" />Processing…</> : user ? 'Upgrade Plan' : 'Get Started'}
                  </button>
                  {!user && (
                    <p className="text-xs text-center -mt-3" style={{ color: 'rgba(255,255,255,0.35)' }}>
                      <Link to="/login" className="hover:underline" style={{ color: plan.accentColor }}>Sign in</Link> to subscribe
                    </p>
                  )}

                  {/* Divider */}
                  <div className="h-px" style={{ background: 'rgba(255,255,255,0.07)' }} />

                  {/* Features */}
                  <div className="flex-1 space-y-3">
                    <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.35)' }}>What's included</p>
                    <ul className="space-y-2.5">
                      {plan.features.map((feature, fi) => (
                        <li key={fi} className="flex items-start gap-2.5 text-sm">
                          <div className="h-4 w-4 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                            style={{ background: plan.glow }}>
                            <Check className="h-2.5 w-2.5" style={{ color: plan.accentColor }} strokeWidth={3} />
                          </div>
                          <span className="leading-snug" style={{ color: 'rgba(255,255,255,0.6)' }}>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* ── Trust strip ── */}
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.55 }}
            className="flex flex-wrap items-center justify-center gap-6 text-xs"
            style={{ color: 'rgba(255,255,255,0.35)' }}>
            {['Secure Razorpay checkout', 'No hidden fees', '3-day refund window', 'Cancel anytime'].map(item => (
              <span key={item} className="flex items-center gap-1.5">
                <Check className="h-3 w-3" style={{ color: '#a78bfa' }} strokeWidth={3} />{item}
              </span>
            ))}
          </motion.div>

          {/* ── FAQ ── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.65 }}
            className="max-w-3xl mx-auto space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl md:text-3xl font-black text-white">Frequently asked questions</h2>
              <p className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>Everything you need to know about our plans and billing.</p>
            </div>
            <div className="rounded-2xl px-6"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
              {FAQS.map(faq => <FaqItem key={faq.q} q={faq.q} a={faq.a} />)}
            </div>
          </motion.div>

        </div>
      </div>
    </MainLayout>
  );
}

