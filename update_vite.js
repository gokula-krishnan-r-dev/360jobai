import fs from 'fs';

let content = fs.readFileSync('vite.config.ts', 'utf8');

// Insert rollupOptions with manualChunks inside build
if (!content.includes('rollupOptions')) {
  content = content.replace('chunkSizeWarningLimit: 2000,', `chunkSizeWarningLimit: 2000,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor_react: ['react', 'react-dom', 'react-router-dom'],
          vendor_ui: ['lucide-react', 'framer-motion', 'recharts', 'sonner'],
          vendor_utils: ['date-fns', 'zod', 'react-hook-form', '@hookform/resolvers'],
          vendor_supabase: ['@supabase/supabase-js']
        }
      }
    },`);
  fs.writeFileSync('vite.config.ts', content);
  console.log('Updated vite.config.ts');
}
