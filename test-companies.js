import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env' });
const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY);
async function run() {
  const { data, error } = await supabase
    .from('company_profiles')
    .insert([
      {
        slug: 'test-company-1',
        industry: 'Technology',
        location: 'San Francisco, USA',
        employee_count: 500,
        tagline: 'Innovating the future',
        // Note: employer_id must match a real profile. If we don't provide it, maybe it fails.
      }
    ])
    .select();
  console.log("Insert result:", data, error);
}
run();
