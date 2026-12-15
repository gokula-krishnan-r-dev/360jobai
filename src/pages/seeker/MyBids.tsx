import PageMeta from '@/components/common/PageMeta';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import MainLayout from '@/components/layouts/MainLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { IndianRupee, Clock, Trophy, ChevronRight, Send, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { getMyBids, withdrawBid } from '@/lib/api';
import type { FreelanceBid } from '@/types/types';

function statusBadge(status: FreelanceBid['status']) {
  if (status === 'awarded') return (
    <Badge className="bg-warning/15 text-warning border-warning/40 gap-1 text-xs" variant="outline">
      <Trophy className="h-3 w-3" /> Won
    </Badge>
  );
  if (status === 'rejected') return (
    <Badge variant="outline" className="text-xs text-muted-foreground">Not selected</Badge>
  );
  return <Badge variant="secondary" className="text-xs">Pending</Badge>;
}

export default function MyBids() {
  const [bids, setBids] = useState<FreelanceBid[]>([]);
  const [loading, setLoading] = useState(true);
  const [withdrawing, setWithdrawing] = useState<string | null>(null);

  useEffect(() => {
    getMyBids()
      .then(setBids)
      .catch(() => toast.error('Failed to load bids'))
      .finally(() => setLoading(false));
  }, []);

  const handleWithdraw = async (bid: FreelanceBid) => {
    setWithdrawing(bid.id);
    try {
      await withdrawBid(bid.id);
      setBids(prev => prev.filter(b => b.id !== bid.id));
      toast.success('Bid withdrawn');
    } catch {
      toast.error('Failed to withdraw bid');
    } finally {
      setWithdrawing(null);
    }
  };

  return (
    <MainLayout>
      <PageMeta title="My Bids | 360JobAI" description="Track all your freelance project bids and bid status on 360JobAI." />
      <div className="mx-auto max-w-3xl px-4 md:px-6 py-8 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Send className="h-5 w-5 text-primary" /> My Bids
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">Track your submitted bids and their status</p>
          </div>
          {!loading && bids.length > 0 && (
            <Badge variant="secondary" className="text-sm px-2.5 py-1 shrink-0">{bids.length} bid{bids.length !== 1 ? 's' : ''}</Badge>
          )}
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <Card key={i}><CardContent className="p-5"><Skeleton className="h-24 w-full bg-muted" /></CardContent></Card>
            ))}
          </div>
        ) : bids.length === 0 ? (
          <Card className="border border-border">
            <CardContent className="py-20 text-center space-y-3">
              <Send className="h-12 w-12 mx-auto text-muted-foreground/20" />
              <p className="font-medium">No bids submitted yet</p>
              <p className="text-sm text-muted-foreground">Browse the freelance marketplace and submit your first bid</p>
              <Link to="/freelance">
                <Button size="sm" className="mt-2 gap-1.5"><ChevronRight className="h-4 w-4" /> Browse Projects</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {bids.map(bid => {
              const project = bid.freelance_projects;
              const projectStatus = project?.status;
              return (
                <Card key={bid.id} className={`border transition-colors ${bid.status === 'awarded' ? 'border-warning/30 bg-warning/5' : 'border-border'}`}>
                  <CardContent className="p-4">
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                      <div className="flex-1 min-w-0 space-y-2">
                        {/* Status + project badge */}
                        <div className="flex flex-wrap items-center gap-2">
                          {statusBadge(bid.status)}
                          {project?.category && (
                            <Badge variant="secondary" className="text-xs">{project.category}</Badge>
                          )}
                          {projectStatus && projectStatus !== 'open' && (
                            <Badge variant="outline" className="text-xs text-muted-foreground">Project {projectStatus}</Badge>
                          )}
                        </div>

                        {/* Project title */}
                        <Link
                          to={`/freelance/${bid.project_id}`}
                          className="font-semibold text-sm hover:text-primary transition-colors line-clamp-1 block"
                        >
                          {project?.title || 'Freelance Project'}
                        </Link>

                        {/* Bid details row */}
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1 font-medium text-foreground">
                            <IndianRupee className="h-3 w-3 text-warning shrink-0" />
                            ${bid.proposed_price.toLocaleString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3 shrink-0" />
                            {bid.delivery_days}d delivery
                          </span>
                          {project && (
                            <span className="flex items-center gap-1">
                              <IndianRupee className="h-3 w-3 shrink-0" />
                              Budget: ${project.budget_min.toLocaleString()} – ${project.budget_max.toLocaleString()}
                            </span>
                          )}
                        </div>

                        {/* Cover message preview */}
                        <p className="text-xs text-muted-foreground line-clamp-2 text-pretty bg-muted/30 rounded p-2">
                          {bid.cover_message}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 shrink-0">
                        <Link to={`/freelance/${bid.project_id}`}>
                          <Button variant="outline" size="sm" className="gap-1.5 h-7 text-xs">
                            <ChevronRight className="h-3 w-3" /> View
                          </Button>
                        </Link>
                        {bid.status === 'pending' && projectStatus === 'open' && (
                          <Button
                            variant="ghost" size="sm"
                            className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                            disabled={withdrawing === bid.id}
                            onClick={() => handleWithdraw(bid)}
                          >
                            {withdrawing === bid.id
                              ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              : <X className="h-3.5 w-3.5" />}
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
