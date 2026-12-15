import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { CheckCircle2, XCircle, MessageSquare, Clock, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { useSubscription } from '@/hooks/useSubscription';
import {
  getMyEnquiriesAsProvider, getMyEnquiriesAsCustomer,
  updateEnquiryStatus,
} from '@/lib/rentmyskill';
import type { RmsEnquiry } from '@/lib/rentmyskill';

function EnquiryCard({
  enq, asProvider, onAccept, onReject,
}: {
  enq: RmsEnquiry;
  asProvider: boolean;
  onAccept?: (id: string) => void;
  onReject?: (id: string) => void;
}) {
  const other = asProvider ? enq.customer : enq.provider;
  const otherName = other?.full_name ?? 'User';
  const initials = otherName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  const badgeColor: Record<string, string> = {
    pending:   'bg-warning/10 text-warning border-warning/30',
    accepted:  'bg-success/10 text-success border-success/30',
    rejected:  'bg-destructive/10 text-destructive border-destructive/30',
    cancelled: 'bg-muted text-muted-foreground',
  };

  return (
    <Card className="border border-border">
      <CardContent className="p-5 space-y-3">
        <div className="flex items-start gap-3 flex-wrap">
          <Avatar className="h-9 w-9 shrink-0">
            <AvatarImage src={other?.avatar_url ?? ''} />
            <AvatarFallback className="text-xs">{initials}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="font-semibold text-sm">{otherName}</p>
              <Badge className={`text-[10px] ${badgeColor[enq.status]}`}>{enq.status}</Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">{enq.rms_skills?.title}</p>
          </div>
          <span className="text-xs text-muted-foreground shrink-0">{new Date(enq.created_at).toLocaleDateString()}</span>
        </div>
        <p className="text-sm bg-card/60 rounded-lg p-3 border border-border/50">{enq.message}</p>
        <div className="flex items-center gap-2 flex-wrap text-xs text-muted-foreground">
          {enq.service_type && <span>Type: {enq.service_type}</span>}
          {enq.budget && <span>Budget: ₹{enq.budget}</span>}
        </div>
        {asProvider && enq.status === 'pending' && (
          <div className="flex gap-2 pt-1">
            <Button size="sm" className="gap-1.5 h-8 text-xs" onClick={() => onAccept?.(enq.id)}>
              <CheckCircle2 className="h-3.5 w-3.5" /> Accept
            </Button>
            <Button variant="outline" size="sm" className="gap-1.5 h-8 text-xs" onClick={() => onReject?.(enq.id)}>
              <XCircle className="h-3.5 w-3.5" /> Reject
            </Button>
            <Link to="/messages">
              <Button variant="ghost" size="sm" className="gap-1.5 h-8 text-xs">
                <MessageSquare className="h-3.5 w-3.5" /> Chat
              </Button>
            </Link>
          </div>
        )}
        {!asProvider && (
          <div className="flex gap-2 pt-1">
            <Link to="/messages">
              <Button variant="outline" size="sm" className="gap-1.5 h-8 text-xs">
                <MessageSquare className="h-3.5 w-3.5" /> Open Chat
              </Button>
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function RentMySkillRequests() {
  const { profile } = useAuth();
  const { sub } = useSubscription();
  const navigate = useNavigate();

  const [providerEnqs, setProviderEnqs] = useState<RmsEnquiry[]>([]);
  const [customerEnqs, setCustomerEnqs] = useState<RmsEnquiry[]>([]);
  const [loading, setLoading] = useState(true);

  const hasAccess = !!sub;

  const load = () => {
    Promise.all([
      getMyEnquiriesAsProvider(),
      getMyEnquiriesAsCustomer(),
    ]).then(([p, c]) => {
      setProviderEnqs(p);
      setCustomerEnqs(c);
    }).catch(() => toast.error('Failed to load requests'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const accept = async (id: string) => {
    await updateEnquiryStatus(id, 'accepted');
    toast.success('Enquiry accepted!');
    load();
  };

  const reject = async (id: string) => {
    await updateEnquiryStatus(id, 'rejected');
    toast.success('Enquiry rejected.');
    load();
  };

  const filterByStatus = (enqs: RmsEnquiry[], statuses: string[]) =>
    enqs.filter(e => statuses.includes(e.status));

  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="border-2 border-primary/30 bg-primary/5 max-w-md w-full">
          <CardContent className="p-8 text-center">
            <p className="font-semibold mb-4">Subscription required to manage requests.</p>
            <Link to="/pricing"><Button>View Plans</Button></Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const EmptyState = () => (
    <div className="text-center py-16">
      <AlertCircle className="h-10 w-10 text-muted-foreground mx-auto mb-3 opacity-40" />
      <p className="text-sm text-muted-foreground">No requests here.</p>
    </div>
  );

  const renderList = (list: RmsEnquiry[], asProvider: boolean) =>
    list.length === 0 ? <EmptyState /> : (
      <div className="space-y-3 mt-4">
        {list.map(e => <EnquiryCard key={e.id} enq={e} asProvider={asProvider} onAccept={accept} onReject={reject} />)}
      </div>
    );

  return (
    <div className="min-h-screen bg-background pb-16">
      <div className="border-b border-border bg-card/40 py-8">
        <div className="container mx-auto px-4 max-w-4xl">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" /> My Requests
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Manage incoming and outgoing enquiries.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-4xl py-8">
        {loading ? (
          <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-32 rounded-xl" />)}</div>
        ) : (
          <Tabs defaultValue="received">
            <TabsList className="mb-6">
              <TabsTrigger value="received">Received ({providerEnqs.length})</TabsTrigger>
              <TabsTrigger value="sent">Sent ({customerEnqs.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="received">
              <Tabs defaultValue="pending">
                <TabsList className="mb-4">
                  {['pending','accepted','rejected'].map(s => (
                    <TabsTrigger key={s} value={s} className="capitalize">
                      {s} ({filterByStatus(providerEnqs, [s]).length})
                    </TabsTrigger>
                  ))}
                </TabsList>
                {['pending','accepted','rejected'].map(s => (
                  <TabsContent key={s} value={s}>
                    {renderList(filterByStatus(providerEnqs, [s]), true)}
                  </TabsContent>
                ))}
              </Tabs>
            </TabsContent>

            <TabsContent value="sent">
              <Tabs defaultValue="pending">
                <TabsList className="mb-4">
                  {['pending','accepted','rejected'].map(s => (
                    <TabsTrigger key={s} value={s} className="capitalize">
                      {s} ({filterByStatus(customerEnqs, [s]).length})
                    </TabsTrigger>
                  ))}
                </TabsList>
                {['pending','accepted','rejected'].map(s => (
                  <TabsContent key={s} value={s}>
                    {renderList(filterByStatus(customerEnqs, [s]), false)}
                  </TabsContent>
                ))}
              </Tabs>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}
