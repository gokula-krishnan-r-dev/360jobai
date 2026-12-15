import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env' });
const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);
async function run() {
  const { data: job } = await supabase.from('jobs').select('employer_id').limit(1);
  const id = job[0].employer_id;
  console.log("Testing employer_id:", id);

  const { data, error, count } = await supabase
    .from('jobs')
    .select('*, profiles!employer_id(id, company_name, avatar_url, location)', { count: 'exact' })
    .eq('employer_id', id)
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .range(0, 11);
  
  console.log("Jobs found:", data?.length, "Error:", error);
}
run();
