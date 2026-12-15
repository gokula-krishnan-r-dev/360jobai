import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env' });
const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);
async function run() {
  const { data, error } = await supabase.rpc('get_table_columns', { table_name: 'company_profiles' });
  console.log("RPC Error:", error);
  // Alternative way to check columns if RPC doesn't exist
  const { data: cols } = await supabase.from('company_profiles').select('*').limit(0);
  console.log("Cols:", cols);
}
run();
