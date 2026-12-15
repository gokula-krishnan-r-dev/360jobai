import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env' });
const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_SERVICE_ROLE_KEY);

function slugify(text) {
  return text
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+/g, '-');
}

async function run() {
  const { data: jobs, error } = await supabase.from('jobs').select('id, title').limit(2000);
  if (error || !jobs) return console.error(error);
  
  let count = 0;
  for (const job of jobs) {
    const slug = slugify(job.title) + '-' + job.id.substring(0, 8);
    const { error: upErr } = await supabase.from('jobs').update({ slug }).eq('id', job.id);
    if (!upErr) count++;
  }
  console.log(`Updated ${count} jobs with proper slugs.`);
}
run();
