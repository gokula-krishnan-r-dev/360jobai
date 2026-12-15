import { supabase } from '@/db/supabase';

export async function getFraudMonitoringData() {
  const { data: profiles, error: profilesError } = await supabase
    .from('profiles')
    .select('id, full_name, role, trust_score, account_status, is_email_verified, is_phone_verified, risk_flags, created_at')
    .order('trust_score', { ascending: true })
    .limit(50);
    
  if (profilesError) throw profilesError;

  const { data: reports, error: reportsError } = await supabase
    .from('user_reports')
    .select('id, reporter_id, reported_id, reason, status, created_at, reporter:profiles!reporter_id(full_name), reported:profiles!reported_id(full_name)')
    .order('created_at', { ascending: false })
    .limit(50);

  if (reportsError) throw reportsError;

  return { profiles, reports };
}

export async function updateUserAccountStatus(userId: string, status: string) {
  const { error } = await supabase
    .from('profiles')
    .update({ account_status: status })
    .eq('id', userId);
  if (error) throw error;
}

export async function updateUserTrustScore(userId: string, score: number) {
  const { error } = await supabase
    .from('profiles')
    .update({ trust_score: score })
    .eq('id', userId);
  if (error) throw error;
}

export async function resolveUserReport(reportId: string, status: string, adminNotes: string) {
  const { error } = await supabase
    .from('user_reports')
    .update({ status, admin_notes: adminNotes, updated_at: new Date().toISOString() })
    .eq('id', reportId);
  if (error) throw error;
}
