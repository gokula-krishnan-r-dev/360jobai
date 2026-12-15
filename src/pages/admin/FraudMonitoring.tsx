import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getFraudMonitoringData, updateUserAccountStatus, updateUserTrustScore, resolveUserReport } from '@/lib/api/admin';
import { ShieldAlert, UserX, Activity, CheckCircle, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

export default function FraudMonitoring() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>({ profiles: [], reports: [] });

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await getFraudMonitoringData();
      setData(res);
    } catch (error: any) {
      toast.error('Failed to load fraud monitoring data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUpdateStatus = async (userId: string, status: string) => {
    try {
      await updateUserAccountStatus(userId, status);
      toast.success(`Account status updated to ${status}`);
      fetchData();
    } catch (e) {
      toast.error('Failed to update status');
    }
  };

  const handleUpdateScore = async (userId: string, score: number) => {
    try {
      await updateUserTrustScore(userId, score);
      toast.success(`Trust score updated to ${score}`);
      fetchData();
    } catch (e) {
      toast.error('Failed to update score');
    }
  };

  const handleResolveReport = async (reportId: string, status: string) => {
    try {
      await resolveUserReport(reportId, status, 'Actioned by admin');
      toast.success(`Report marked as ${status}`);
      fetchData();
    } catch (e) {
      toast.error('Failed to update report');
    }
  };

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Fraud Monitoring</h1>
          <p className="text-muted-foreground mt-1">Monitor trust scores and user reports to prevent abuse.</p>
        </div>
        <Button onClick={fetchData} variant="outline" size="sm">
          <Activity className="w-4 h-4 mr-2" /> Refresh Data
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Low Trust Score Profiles */}
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-destructive" />
              Low Trust Profiles
            </CardTitle>
            <CardDescription>Users with low trust scores (≤ 40) or risky account states.</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 overflow-auto max-h-[600px] min-h-0">
            {loading ? (
              <div className="text-center py-8">Loading profiles...</div>
            ) : data.profiles.filter((p: any) => p.trust_score <= 40 || p.account_status !== 'active').length === 0 ? (
              <div className="text-center py-8 text-muted-foreground flex flex-col items-center">
                <CheckCircle className="w-8 h-8 text-primary mb-2 opacity-50" />
                No low trust profiles found
              </div>
            ) : (
              <div className="space-y-4">
                {data.profiles
                  .filter((p: any) => p.trust_score <= 40 || p.account_status !== 'active')
                  .map((profile: any) => (
                  <div key={profile.id} className="border rounded-lg p-4 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-medium">{profile.full_name || 'Anonymous User'}</div>
                        <div className="text-xs text-muted-foreground font-mono mt-1">{profile.id}</div>
                      </div>
                      <div className="text-right">
                        <div className={`text-xl font-bold ${profile.trust_score < 30 ? 'text-destructive' : 'text-warning'}`}>
                          {profile.trust_score}
                        </div>
                        <div className="text-xs text-muted-foreground">Trust Score</div>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 text-xs">
                      <Badge variant={profile.account_status === 'active' ? 'secondary' : 'destructive'}>
                        {profile.account_status}
                      </Badge>
                      <Badge variant={profile.is_email_verified ? 'secondary' : 'outline'}>
                        {profile.is_email_verified ? 'Email ✓' : 'Email ✗'}
                      </Badge>
                      <Badge variant="outline">{profile.role}</Badge>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2 border-t">
                      <Button size="sm" variant="outline" onClick={() => handleUpdateScore(profile.id, 50)}>
                        Reset Score
                      </Button>
                      {profile.account_status === 'active' ? (
                        <Button size="sm" variant="destructive" onClick={() => handleUpdateStatus(profile.id, 'suspended')}>
                          Suspend User
                        </Button>
                      ) : (
                        <Button size="sm" variant="secondary" onClick={() => handleUpdateStatus(profile.id, 'active')}>
                          Reactivate
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* User Reports */}
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-warning" />
              Pending User Reports
            </CardTitle>
            <CardDescription>Reports submitted by users against other users.</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 overflow-auto max-h-[600px] min-h-0">
            {loading ? (
              <div className="text-center py-8">Loading reports...</div>
            ) : data.reports.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground flex flex-col items-center">
                <CheckCircle className="w-8 h-8 text-primary mb-2 opacity-50" />
                No pending reports
              </div>
            ) : (
              <div className="space-y-4">
                {data.reports.map((report: any) => (
                  <div key={report.id} className="border rounded-lg p-4 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-medium text-sm">Reported: {report.reported?.full_name || report.reported_id}</div>
                        <div className="text-xs text-muted-foreground mt-1">By: {report.reporter?.full_name || report.reporter_id}</div>
                      </div>
                      <Badge variant={report.status === 'pending' ? 'default' : 'secondary'}>
                        {report.status}
                      </Badge>
                    </div>
                    
                    <div className="bg-muted p-2 rounded text-sm">
                      {report.reason}
                    </div>

                    <div className="text-xs text-muted-foreground">
                      {format(new Date(report.created_at), 'MMM d, yyyy HH:mm')}
                    </div>

                    {report.status === 'pending' && (
                      <div className="flex flex-wrap gap-2 pt-2 border-t">
                        <Button size="sm" variant="destructive" onClick={() => handleResolveReport(report.id, 'actioned')}>
                          Take Action
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleResolveReport(report.id, 'dismissed')}>
                          Dismiss
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
