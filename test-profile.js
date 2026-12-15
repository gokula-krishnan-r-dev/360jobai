import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env' });
const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);
async function run() {
  const { data } = await supabase.from('profiles').select('*').eq('id', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890');
  console.log("Profile:", data);
}
run();
