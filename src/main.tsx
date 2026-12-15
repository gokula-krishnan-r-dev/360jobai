import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { AppWrapper } from "./components/common/PageMeta.tsx";
import { initVitals } from "./lib/vitals.ts";
import "./index.css";

// Defer i18n initialisation — runs after first paint so it never blocks LCP
setTimeout(() => import("./i18n/config"), 0);
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    // Register the Workbox SW. skipWaiting() + clients.claim() in sw.ts means
    // any new SW version activates automatically — NO manual reload needed here.
    // Calling reg.update() + window.location.reload() on every install caused
    // an infinite auto-refresh loop on the landing page.
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
  });
}
// Anti-watermark observer: deferred via requestIdleCallback so it NEVER
// runs during first paint / LCP. Uses a debounced rAF-scheduled scan
// instead of querying the entire DOM on every MutationObserver tick.
function removeWatermarks() {
  document.querySelectorAll('a, div, span, button').forEach(node => {
    const text = node.textContent?.toLowerCase() || '';
    const isWatermark = text.includes('by medo') || text.includes('by miaoda') || text.includes('medo.dev') || text.includes('miaoda');
    const isLink = node instanceof HTMLAnchorElement && (node.href.includes('medo.dev') || node.href.includes('miaoda'));
    if (isWatermark || isLink) {
      let target: HTMLElement | null = node as HTMLElement;
      while (target && target.parentElement && target.parentElement !== document.body) {
        target = target.parentElement;
      }
      if (target) target.style.setProperty('display', 'none', 'important');
    }
  });
}

// Start watching only after the browser is idle — zero LCP impact
const _scheduleWatermarkRemoval = (cb: () => void) =>
  'requestIdleCallback' in window
    ? (window as any).requestIdleCallback(cb, { timeout: 5000 })
    : setTimeout(cb, 3000);

_scheduleWatermarkRemoval(() => {
  removeWatermarks(); // initial pass

  let _rafPending = false;
  const observer = new MutationObserver(() => {
    // Debounce: collapse burst mutations into a single rAF tick
    if (_rafPending) return;
    _rafPending = true;
    requestAnimationFrame(() => {
      _rafPending = false;
      removeWatermarks();
    });
  });
  observer.observe(document.body, { childList: true, subtree: true });
});


function ErrorFallback({ error }: { error?: Error }) {
  return (
    <div style={{ padding: '24px', background: '#0f0f0f', color: '#e5e5e5', minHeight: '100vh' }}>
      <h2>Something went wrong</h2>
      <pre style={{ color: 'red', overflow: 'auto' }}>
        {error?.message}
        {'\n'}
        {error?.stack}
      </pre>
      <button onClick={() => window.location.reload()}>Refresh Page</button>
    </div>
  );
}

class AppErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean, error?: Error }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("APP ERROR BOUNDARY CAUGHT ERROR:", error);
    console.error("COMPONENT STACK:", info.componentStack);
  }
  render() {
    if (this.state.hasError) return <ErrorFallback error={this.state.error} />;
    return this.props.children;
  }
}

initVitals();
if (typeof window !== 'undefined') (window as Window & { __appStarted?: boolean }).__appStarted = true;

// Override invokeGuardedCallbackDev to prevent crash during replay
if (import.meta.env.DEV && typeof window !== 'undefined') {
  window.addEventListener('error', (e) => {
    console.error('REAL GLOBAL ERROR:', e.error || e.message);
  });
  window.addEventListener('unhandledrejection', (e) => {
    console.error('REAL UNHANDLED REJECTION:', e.reason);
  });
}

class RootErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean, error?: Error }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(error: Error) { return { hasError: true, error }; }
  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("ROOT ERROR CAUGHT:", error, info);
  }
  render() {
    if (this.state.hasError) return <ErrorFallback error={this.state.error} />;
    return this.props.children;
  }
}

createRoot(document.getElementById("root")!).render(
  <RootErrorBoundary>
    <AppWrapper>
      <AppErrorBoundary>
        <App />
      </AppErrorBoundary>
    </AppWrapper>
  </RootErrorBoundary>
);
