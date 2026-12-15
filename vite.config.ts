import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";
import path from "path";
import { VitePWA } from "vite-plugin-pwa";

// Inline noop Sentry stub — emitted as a virtual module so @sentry/react
// NEVER touches the real package (which patches React's dispatchEvent and
// causes the "Invalid hook call / null dispatcher" crash).
const SENTRY_NOOP_RESOLVED = "\0virtual:sentry-noop";
const SENTRY_NOOP_CODE = `
export const init = () => {};
export const captureException = () => "";
export const captureMessage = () => "";
export const captureEvent = () => "";
export const addBreadcrumb = () => {};
export const setUser = () => {};
export const setTag = () => {};
export const setTags = () => {};
export const setContext = () => {};
export const setExtra = () => {};
export const setExtras = () => {};
export const withScope = (cb) => { cb({}); };
export const withIsolationScope = (cb) => { cb({}); };
export const startSpan = (_opts, cb) => cb();
export const getClient = () => undefined;
export const flush = () => Promise.resolve(true);
export const close = () => Promise.resolve(true);
export const lastEventId = () => undefined;
export const browserTracingIntegration = () => ({});
export const reactRouterV6BrowserTracingIntegration = () => ({});
export const reactRouterV7BrowserTracingIntegration = () => ({});
export const ErrorBoundary = ({ children }) => children ?? null;
export const withErrorBoundary = (C) => C;
export const withProfiler = (C) => C;
export const useProfiler = () => {};
export const Profiler = ({ children }) => children ?? null;
export const withSentryRouting = (C) => C;
export const withSentryReactRouterV6Routing = (C) => C;
export const wrapCreateBrowserRouterV6 = (fn) => fn;
export const wrapCreateBrowserRouterV7 = (fn) => fn;
export const SDK_VERSION = "0.0.0-noop";
export default { init };
`;

/** Vite plugin: intercepts ALL resolutions of @sentry/react → noop virtual module */
function sentryNoopPlugin() {
  return {
    name: "sentry-noop",
    enforce: "pre" as const,
    resolveId(id: string) {
      if (id === "@sentry/react" || id.startsWith("@sentry/react/")) {
        return SENTRY_NOOP_RESOLVED;
      }
      return null;
    },
    load(id: string) {
      if (id === SENTRY_NOOP_RESOLVED) return SENTRY_NOOP_CODE;
      return null;
    },
  };
}

export default defineConfig({
  plugins: [
    sentryNoopPlugin(),
    react(),
    svgr({
      svgrOptions: {
        icon: true,
        exportType: "named",
        namedExport: "ReactComponent",
      },
    }),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      registerType: 'autoUpdate',
      injectRegister: 'script',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'logo192.png', 'splash/*.png'],
      manifest: false,
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,jpg,jpeg,webp}'],
        maximumFileSizeToCacheInBytes: 30 * 1024 * 1024
      }
    })
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ['react', 'react-dom']
  },
  build: {
    // Use esbuild for fastest minification (default in Vite 5)
    minify: 'esbuild',
    // Target modern browsers — eliminates legacy polyfill bloat
    target: ['es2020', 'chrome90', 'firefox90', 'safari14'],
    assetsInlineLimit: 4096,
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        // Fine-grained manual chunks — vendor libs split by weight/usage frequency
        manualChunks(id) {
          // ── Vendor node_modules ─────────────────────────────────────────
          if (id.includes('node_modules')) {
            // React core — always needed, loads first
            if (id.includes('react-dom')) return 'vendor_react_dom';
            if (id.includes('react/') || id.includes('react-router')) return 'vendor_react';
            // Supabase — needed immediately for auth + data
            if (id.includes('@supabase')) return 'vendor_supabase';
            // Radix UI — large, split from main chunk; only load on interaction
            if (id.includes('@radix-ui')) return 'vendor_radix';
            // Icons — tree-shaken by lucide but still benefits from own chunk
            if (id.includes('lucide')) return 'vendor_icons';
            // Charts — only used on Dashboard/Analytics pages (lazy)
            if (id.includes('recharts') || id.includes('d3-') || id.includes('victory')) return 'vendor_charts';
            // Animation — large, only used where motion is imported
            if (id.includes('framer-motion')) return 'vendor_motion';
            // Toast — small, own chunk keeps vendor_react slim
            if (id.includes('sonner')) return 'vendor_toast';
            // i18n — deferred in main.tsx; own chunk avoids polluting initial load
            if (id.includes('i18n') || id.includes('i18next')) return 'vendor_i18n';
            // date-fns — tree-shaken, but isolate to prevent chunk bloat
            if (id.includes('date-fns')) return 'vendor_dates';
            // Firebase app init — messaging removed; only app/analytics remain (small)
            if (id.includes('firebase')) return 'vendor_firebase';
            // Workbox (SW) — never shipped to browser as a page chunk
            if (id.includes('workbox')) return 'vendor_workbox';
            return 'vendor_misc';
          }

          // ── App source code — split by feature area ──────────────────
          // Admin pages (large, rarely visited)
          if (id.includes('/pages/admin/')) return 'app_admin';
          // Employer pages
          if (id.includes('/pages/employer/')) return 'app_employer';
          // Seeker dashboard pages
          if (id.includes('/pages/seeker/')) return 'app_seeker';
          // Freelance / bidding pages
          if (id.includes('/pages/freelance/') || id.includes('/pages/freelancer/') ||
              id.includes('/pages/FreelanceMarketplace') || id.includes('/pages/FreelanceProjectDetail') ||
              id.includes('/pages/BiddingPage')) return 'app_freelance';
          // Messaging pages
          if (id.includes('/pages/messages/')) return 'app_messages';
          // RentMySkill pages
          if (id.includes('/pages/rentmyskill/') || id.includes('/components/rentmyskill/')) return 'app_rms';
          // Blog / News / public content pages
          if (id.includes('/pages/public/') || id.includes('/pages/Blog') ||
              id.includes('/pages/News')) return 'app_content';
          // StarterKit pages
          if (id.includes('/pages/StarterKit')) return 'app_starterkit';
          // Heavy auth pages
          if (id.includes('/pages/auth/')) return 'app_auth';
          // AI / Chatbot features
          if (id.includes('/pages/ChatbotPage') || id.includes('/pages/CareerAdvicePage') ||
              id.includes('/pages/AppLibraryPage')) return 'app_ai';
        },
        // Deterministic filenames — improves CDN cache hit rate on redeployment
        chunkFileNames: 'assets/[name]-[hash].js',
        entryFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
      }
    },
    cssCodeSplit: true,
    sourcemap: false,
    // Increase workers for faster parallel transform
    reportCompressedSize: false, // skip gzip size report — speeds up build
  },
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-dom/client',
      'react-router-dom',
      '@supabase/supabase-js',
      'lucide-react',
      'recharts',
      '@radix-ui/react-tooltip',
    ],
    // Exclude sentry entirely — sentryNoopPlugin() resolves @sentry/react to a
    // virtual noop module, so pre-bundling it would create a stale @sentry_react.js
    // with the real implementation (duplicate React → invalid hook call crash).
    exclude: ['@sentry/react', '@sentry/browser'],
  },
});
