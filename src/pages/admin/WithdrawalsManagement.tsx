import React, { useState } from 'react';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import PageMeta from '@/components/common/PageMeta';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { IndianRupee, Clock, CheckCircle2, XCircle, User, Banknote } from 'lucide-react';
import { toast } from 'sonner';

const MOCK_WITHDRAWALS = [
  { id: '1', user: 'Rahul Kumar', amount: 1500, method: 'UPI', details: 'rahul@okhdfcbank', status: 'pending', date: '2026-06-28' },
  { id: '2', user: 'Priya Singh', amount: 5000, method: 'Bank Transfer', details: 'A/C: *******1234, IFSC: SBIN000123', status: 'pending', date: '2026-06-27' },
  { id: '3', user: 'Amit Patel', amount: 800, method: 'UPI', details: 'amit@icici', status: 'approved', date: '2026-06-26' },
  { id: '4', user: 'Sneha Sharma', amount: 12000, method: 'Bank Transfer', details: 'A/C: *******9876, IFSC: HDFC000456', status: 'rejected', date: '2026-06-25', reason: 'Invalid IFSC code' },
];

export default function WithdrawalsManagement() {
  const [activeTab, setActiveTab] = useState('pending');

  const filteredWithdrawals = MOCK_WITHDRAWALS.filter(w => {
    if (activeTab === 'all') return true;
    return w.status === activeTab;
  });

  return (
    <DashboardLayout>
      <PageMeta 
        title="Manage Withdrawals | Admin Panel" 
        description="Approve or reject wallet withdrawal requests."
      />
      
      <div className="container max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight mb-2">Withdrawal Requests</h1>
          <p className="text-muted-foreground">Approve or reject wallet withdrawal requests from users.</p>
        </div>

        <Tabs defaultValue="pending" value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-muted/50 p-1">
            <TabsTrigger value="pending">Pending ({MOCK_WITHDRAWALS.filter(w => w.status === 'pending').length})</TabsTrigger>
            <TabsTrigger value="approved">Approved</TabsTrigger>
            <TabsTrigger value="rejected">Rejected</TabsTrigger>
            <TabsTrigger value="all">All Requests</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="space-y-4 m-0">
            {filteredWithdrawals.length === 0 ? (
              <div className="text-center py-12 border rounded-xl border-dashed">
                <p className="text-muted-foreground">No withdrawal requests found.</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {filteredWithdrawals.map(request => (
                  <WithdrawalCard key={request.id} request={request} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}

function WithdrawalCard({ request }: { request: any }) {
  const isPending = request.status === 'pending';
  const isApproved = request.status === 'approved';
  const isRejected = request.status === 'rejected';

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-5 flex flex-col sm:flex-row justify-between gap-4 border-l-4" style={{ 
          borderLeftColor: isApproved ? 'hsl(var(--success))' : isRejected ? 'hsl(var(--destructive))' : 'hsl(var(--warning))' 
        }}>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="font-semibold flex items-center gap-2"><User className="h-4 w-4" /> {request.user}</h3>
            {isPending && <Badge className="bg-warning/15 text-warning border-warning/30">Pending</Badge>}
            {isApproved && <Badge className="bg-success/15 text-success border-success/30">Approved</Badge>}
            {isRejected && <Badge className="bg-destructive/15 text-destructive border-destructive/30">Rejected</Badge>}
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-muted-foreground mt-4">
            <div>
              <span className="block text-xs font-medium uppercase text-muted-foreground/70 mb-1">Method & Details</span>
              <div className="font-medium text-foreground">{request.method}</div>
              <div className="font-mono text-xs mt-1 bg-muted px-2 py-1 rounded inline-block">{request.details}</div>
            </div>
            <div>
              <span className="block text-xs font-medium uppercase text-muted-foreground/70 mb-1">Date Requested</span>
              <div className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> {request.date}</div>
            </div>
          </div>

          {isRejected && request.reason && (
            <div className="mt-3 text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-md">
              <span className="font-semibold">Reason:</span> {request.reason}
            </div>
          )}
        </div>
        
        <div className="flex flex-col gap-4 items-end sm:min-w-[150px]">
          <div className="text-right">
            <span className="text-xs text-muted-foreground block mb-1">Amount</span>
            <span className={`text-2xl font-bold flex items-center justify-end ${isApproved ? 'text-success' : 'text-foreground'}`}>
              <IndianRupee className="h-5 w-5" /> {request.amount}
            </span>
          </div>

          {isPending && (
            <div className="flex gap-2 w-full mt-auto">
              <Button 
                variant="outline" 
                className="flex-1 border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
                onClick={() => toast("Withdrawal rejected")}
              >
                Reject
              </Button>
              <Button 
                className="flex-1 bg-success hover:bg-success/90"
                onClick={() => toast.success("Withdrawal approved successfully")}
              >
                Approve
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
