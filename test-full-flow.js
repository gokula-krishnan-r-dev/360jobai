import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env' });
const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);

async function run() {
  // 1. Get an employer that has active jobs
  const { data: jobs } = await supabase.from('jobs').select('employer_id').eq('status', 'active').limit(1);
  if (!jobs || !jobs.length) return console.log("No jobs found");
  const employer_id = jobs[0].employer_id;
  console.log("Found employer with jobs:", employer_id);

  // 2. Query company_profiles for this employer
  const { data: cp } = await supabase.from('company_profiles').select('*').eq('employer_id', employer_id).maybeSingle();
  console.log("Company profile:", cp);

  if (cp) {
    // 3. Query jobs as CompanyPublicProfile does
    const { data: openJobs, error } = await supabase
      .from('jobs')
      .select('id, title, location, salary_min')
      .eq('employer_id', cp.employer_id)
      .eq('status', 'active')
      .limit(5);
    console.log("Open jobs fetched:", openJobs?.length, error);
  }
}
run();
