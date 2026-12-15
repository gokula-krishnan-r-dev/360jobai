import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env' });
const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY);

const companies = [
  { name: 'Google', domain: 'google.com', loc: 'Mountain View, USA' },
  { name: 'Microsoft', domain: 'microsoft.com', loc: 'Redmond, USA' },
  { name: 'Apple', domain: 'apple.com', loc: 'Cupertino, USA' },
  { name: 'Amazon', domain: 'amazon.com', loc: 'Seattle, USA' },
  { name: 'Meta', domain: 'meta.com', loc: 'Menlo Park, USA' },
  { name: 'Netflix', domain: 'netflix.com', loc: 'Los Gatos, USA' },
  { name: 'Tesla', domain: 'tesla.com', loc: 'Austin, USA' },
  { name: 'Stripe', domain: 'stripe.com', loc: 'San Francisco, USA' },
  { name: 'Airbnb', domain: 'airbnb.com', loc: 'San Francisco, USA' },
  { name: 'Spotify', domain: 'spotify.com', loc: 'Stockholm, Sweden' }
];

async function run() {
  // We can't insert into auth.users directly via SQL if we don't use service role. Wait, we can insert directly into `profiles`? 
  // No, `profiles.id` is a FK to `auth.users(id)`. We must insert into auth.users.
  // Actually, we can use supabase_execute_sql tool to do it!
}
run();
