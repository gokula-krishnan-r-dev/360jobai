import PageMeta from '@/components/common/PageMeta';
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layouts/MainLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Briefcase, Plus, IndianRupee, Users, Calendar, Eye,
  Trash2, Trophy, Clock,
} from 'lucide-react';
import { toast } from 'sonner';
import { getMyFreelanceProjects, deleteFreelanceProject, getProjectBidCount } from '@/lib/api';
import type { FreelanceProject } from '@/types/types';

function statusBadge(status: FreelanceProject['status']) {
  if (status === 'open') return <Badge className="bg-success/15 text-success border-success/30 text-xs" variant="outline">● Open</Badge>;
  if (status === 'awarded') return <Badge className="bg-warning/15 text-warning border-warning/40 text-xs" variant="outline">★ Awarded</Badge>;
  return <Badge variant="outline" className="text-xs text-muted-foreground">Closed</Badge>;
}

export default function MyFreelanceProjects() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<FreelanceProject[]>([]);
  const [bidCounts, setBidCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const data = await getMyFreelanceProjects();
        setProjects(data);
        // Fetch bid counts in parallel
        const counts = await Promise.all(data.map(p => getProjectBidCount(p.id)));
        const map: Record<string, number> = {};
        data.forEach((p, i) => { map[p.id] = counts[i]; });
        setBidCounts(map);
      } catch {
        toast.error('Failed to load projects');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleDelete = async (id: string, title: string) => {
    try {
      await deleteFreelanceProject(id);
      setProjects(prev => prev.filter(p => p.id !== id));
      toast.success(`"${title}" deleted`);
    } catch {
      toast.error('Failed to delete project');
    }
  };

  return (
    <MainLayout>
      <PageMeta title="My Freelance Projects | 360JobAI" description="Manage all the freelance projects you've posted on 360JobAI, review bids, and award contracts." />
      <div className="mx-auto max-w-5xl px-4 md:px-6 py-8 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-primary" /> My Freelance Projects
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">Manage your posted projects and review bids</p>
          </div>
          <Link to="/freelance/post">
            <Button size="sm" className="gap-1.5 shrink-0">
              <Plus className="h-4 w-4" /> Post Project
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <Card key={i}><CardContent className="p-5"><Skeleton className="h-24 w-full bg-muted" /></CardContent></Card>
            ))}
          </div>
        ) : projects.length === 0 ? (
          <Card className="border border-border">
            <CardContent className="py-20 text-center space-y-3">
              <Briefcase className="h-12 w-12 mx-auto text-muted-foreground/20" />
              <p className="font-medium">No projects posted yet</p>
              <p className="text-sm text-muted-foreground">Post your first freelance project to start receiving bids</p>
              <Link to="/freelance/post">
                <Button size="sm" className="mt-2 gap-1.5"><Plus className="h-4 w-4" /> Post a Project</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {projects.map(project => (
              <Card key={project.id} className="border border-border hover:border-primary/30 transition-colors">
                <CardContent className="p-4">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {statusBadge(project.status)}
                        <Badge variant="secondary" className="text-xs">{project.category}</Badge>
                      </div>
                      <h3 className="font-semibold text-sm truncate">{project.title}</h3>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <IndianRupee className="h-3 w-3 text-warning shrink-0" />
                          ${project.budget_min.toLocaleString()} – ${project.budget_max.toLocaleString()}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="h-3 w-3 text-primary shrink-0" />
                          <span className="font-medium text-foreground">{bidCounts[project.id] ?? '…'}</span> bids
                        </span>
                        {project.deadline && (
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3 shrink-0" />
                            {project.expires_at
                              ? (() => { const ms = new Date(project.expires_at).getTime() - Date.now(); if (ms <= 0) return 'Closed'; const m = Math.floor(ms / 60_000); const h = Math.floor(m / 60); return h > 0 ? `${h}h ${m % 60}m left` : `${m}m left`; })()
                              : 'Open'}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3 shrink-0" />
                          {new Date(project.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        variant="outline" size="sm" className="gap-1.5 h-7 text-xs"
                        onClick={() => navigate(`/freelance/${project.id}`)}
                      >
                        {project.status === 'open' && (bidCounts[project.id] ?? 0) > 0
                          ? <><Trophy className="h-3 w-3" /> Review Bids</>
                          : <><Eye className="h-3 w-3" /> View</>}
                      </Button>
                      {project.status !== 'awarded' && (
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive">
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete this project?</AlertDialogTitle>
                              <AlertDialogDescription>
                                "{project.title}" will be permanently deleted along with all its bids. This cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                className="bg-destructive hover:bg-destructive/90"
                                onClick={() => handleDelete(project.id, project.title)}
                              >Delete</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
