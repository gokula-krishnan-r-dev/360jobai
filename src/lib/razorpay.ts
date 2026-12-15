/**
 * razorpay.ts — shared Razorpay SDK preloader
 *
 * Call `preloadRazorpaySdk()` as early as possible (page mount, dialog open).
 * The returned Promise is cached at module level, so subsequent calls resolve
 * instantly once the SDK is available — no duplicate <script> tags.
 */

const RZP_SDK_URL = 'https://checkout.razorpay.com/v1/checkout.js';
let _sdkPromise: Promise<boolean> | null = null;

export function preloadRazorpaySdk(): Promise<boolean> {
  if (_sdkPromise) return _sdkPromise;

  _sdkPromise = new Promise<boolean>((resolve) => {
    // Already loaded
    if (typeof window !== 'undefined' && (window as any).Razorpay) {
      return resolve(true);
    }
    // Script tag exists — poll until Razorpay constructor is available
    if (document.querySelector(`script[src="${RZP_SDK_URL}"]`)) {
      const poll = setInterval(() => {
        if ((window as any).Razorpay) { clearInterval(poll); resolve(true); }
      }, 50);
      setTimeout(() => { clearInterval(poll); resolve(!!(window as any).Razorpay); }, 8000);
      return;
    }
    // Inject script tag
    const script = document.createElement('script');
    script.src   = RZP_SDK_URL;
    script.async = true;
    const tid = setTimeout(() => { script.onload = script.onerror = null; resolve(false); }, 8000);
    script.onload  = () => { clearTimeout(tid); resolve(true); };
    script.onerror = () => { clearTimeout(tid); resolve(false); };
    document.head.appendChild(script);
  });

  return _sdkPromise;
}
