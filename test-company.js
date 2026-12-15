import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env' });
const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);
async function run() {
  const { data } = await supabase
    .from('company_profiles')
    .select('*')
    .limit(10);
  console.log("Company profiles count:", data?.length);
  console.log("Data:", data);
}
run();
