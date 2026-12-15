/**
 * Google Ads conversion tracking utility for 360JobAI
 * Tag: AW-18275641816
 *
 * Fire these functions immediately after a successful user action.
 * Each call pushes a conversion event to window.dataLayer which the
 * gtag snippet (installed in index.html) forwards to Google Ads.
 */

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
  }
}

const ADS_ID = 'AW-18275641816';

/** Safely invoke gtag — no-op if the script hasn't loaded yet */
function gtag(...args: unknown[]) {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag === 'function') {
    window.gtag(...args);
  } else {
    window.dataLayer.push(args);
  }
}

/**
 * Fire on every SPA route change so Google Ads remarketing audiences
 * capture all page visits, not just the initial load.
 * Called automatically from ScrollToTop in App.tsx.
 */
export function trackPageView(path: string) {
  gtag('event', 'page_view', {
    send_to: ADS_ID,
    page_path: path,
  });
}

/**
 * Fire when a visitor views a job listing detail page.
 * Enables "Viewed Job" remarketing audience in Google Ads.
 */
export function trackViewJob(jobId: string, jobTitle?: string) {
  gtag('event', 'view_item', {
    send_to: ADS_ID,
    event_category: 'job',
    event_label: jobTitle ?? jobId,
    items: [{ id: jobId, name: jobTitle ?? jobId, category: 'job' }],
  });
}

/**
 * Fire when a visitor views a freelance project detail page.
 * Enables "Viewed Project" remarketing audience in Google Ads.
 */
export function trackViewProject(projectId: string, projectTitle?: string) {
  gtag('event', 'view_item', {
    send_to: ADS_ID,
    event_category: 'freelance_project',
    event_label: projectTitle ?? projectId,
    items: [{ id: projectId, name: projectTitle ?? projectId, category: 'freelance_project' }],
  });
}
export function trackSignUp(method: 'email' | 'google' = 'email', userType?: 'employer' | 'seeker') {
  gtag('event', 'sign_up', {
    send_to: ADS_ID,
    method,
    user_type: userType,
  });
}

/**
 * Fire when user clicks "Register Free" buttons.
 */
export function trackRegisterClick(location?: string) {
  gtag('event', 'click_register_free', {
    send_to: ADS_ID,
    event_category: 'engagement',
    event_label: location || 'general',
  });
}

/**
 * Fire when an employer purchases a pricing plan.
 */
export function trackPlanPurchase(planId: string, value: number, currency: string = 'INR') {
  gtag('event', 'purchase', {
    send_to: ADS_ID,
    transaction_id: `txn_${Date.now()}`,
    value: value,
    currency: currency,
    items: [{
      item_id: planId,
      item_name: `Employer Plan - ${planId}`,
      item_category: 'subscription',
      price: value,
      quantity: 1,
    }]
  });
}

/**
 * Fire when a job seeker successfully submits a job application.
 * @param jobId  - the job listing ID
 * @param jobTitle - optional human-readable label for reporting
 */
export function trackJobApply(jobId: string, jobTitle?: string) {
  gtag('event', 'generate_lead', {
    send_to: ADS_ID,
    event_category: 'job_apply',
    event_label: jobTitle ?? jobId,
    value: 1,
    currency: 'INR',
  });
}

/**
 * Fire when a freelancer successfully submits a bid on a project.
 * @param projectId    - the freelance project ID
 * @param proposedPrice - bid amount in INR (used as conversion value)
 */
export function trackBidSubmit(projectId: string, proposedPrice?: number) {
  gtag('event', 'submit_application', {
    send_to: ADS_ID,
    event_category: 'bid_submit',
    event_label: projectId,
    value: proposedPrice ?? 1,
    currency: 'INR',
  });
}
