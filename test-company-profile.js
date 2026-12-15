import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env' });
const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);

async function run() {
  const employer_id = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, company_name, company_website, company_description, avatar_url, banner_url, location, employee_count, founded_year, created_at')
    .eq('id', employer_id)
    .eq('role', 'employer')
    .maybeSingle();
  console.log("Profile:", data, "Error:", error);
}
run();
