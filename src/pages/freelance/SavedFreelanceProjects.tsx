import PageMeta from '@/components/common/PageMeta';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Bookmark, ArrowRight, IndianRupee, Calendar, Briefcase, Gavel, Timer,
} from 'lucide-react';
import { getSavedFreelanceProjects, unsaveFreelanceProject } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useCurrency } from '@/contexts/CurrencyContext';
import { toast } from 'sonner';
import type { FreelanceProject } from '@/types/types';

interface SavedEntry {
  id: string;
  created_at: string;
  project_id: string;
  freelance_projects: FreelanceProject;
}

function timeLeft(expiresAt: string | null | undefined): string | null {
  if (!expiresAt) return null;
  const ms = new Date(expiresAt).getTime() - Date.now();
  if (ms <= 0) return 'Expired';
  const totalMins = Math.floor(ms / 60_000);
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  if (h > 0) return `${h}h ${m}m left`;
  if (m > 0) return `${m}m left`;
  return 'Closing soon';
}

export default function SavedFreelanceProjectsPage() {
  const { user } = useAuth();
  const { convertAmount } = useCurrency();
  const [entries, setEntries] = useState<SavedEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    getSavedFreelanceProjects(user.id)
      .then(data => setEntries(data as unknown as SavedEntry[]))
      .catch(() => toast.error('Failed to load saved projects'))
      .finally(() => setLoading(false));
  }, [user]);

  const handleRemove = async (entry: SavedEntry) => {
    setRemovingId(entry.project_id);
    try {
      await unsaveFreelanceProject(entry.project_id);
      setEntries(prev => prev.filter(e => e.project_id !== entry.project_id));
      toast.success('Bookmark removed');
    } catch {
      toast.error('Failed to remove bookmark');
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <DashboardLayout>
      <PageMeta title="Saved Projects | 360JobAI" description="View all the freelance projects you've bookmarked on 360JobAI." />
      <div className="space-y-6 max-w-4xl">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h1 className="text-xl md:text-2xl font-bold flex items-center gap-2">
              <Bookmark className="h-5 w-5 text-primary" /> Saved Projects
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {loading ? 'Loading…' : `${entries.length} bookmarked project${entries.length !== 1 ? 's' : ''}`}
            </p>
          </div>
          <Link to="/freelance">
            <Button variant="outline" size="sm" className="gap-1.5 shrink-0">
              <Briefcase className="h-3.5 w-3.5" /> Browse More Projects
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <Card key={i}><CardContent className="p-4"><Skeleton className="h-20 bg-muted" /></CardContent></Card>
            ))}
          </div>
        ) : entries.length === 0 ? (
          <Card className="border border-border">
            <CardContent className="py-16 text-center">
              <Bookmark className="h-12 w-12 mx-auto text-muted-foreground/30 mb-3" />
              <h3 className="font-semibold mb-2">No saved projects yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Click the bookmark icon on any project to save it for later.
              </p>
              <Link to="/freelance">
                <Button className="gap-2"><Briefcase className="h-4 w-4" />Browse Projects</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {entries.map(entry => {
              const project = entry.freelance_projects;
              if (!project) return null;
              const savedDate = new Date(entry.created_at).toLocaleDateString('en-US', {
                month: 'short', day: 'numeric', year: 'numeric',
              });
              const deadline = timeLeft(project.expires_at);
              const expired = deadline === 'Expired';

              return (
                <Card key={entry.id} className={`border transition-all hover:shadow-card ${
                  expired ? 'border-muted opacity-70' : 'border-border hover:border-primary/30'
                }`}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      {/* Category icon */}
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Briefcase className="h-5 w-5" />
                      </div>

                      {/* Project info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 flex-wrap">
                          <div className="min-w-0">
                            <Link
                              to={`/freelance/${project.id}`}
                              className="text-sm font-semibold hover:text-primary transition-colors line-clamp-1 block"
                            >
                              {project.title}
                            </Link>
                            <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                              {project.category}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {project.status === 'open' && !expired ? (
                              <span className="flex items-center gap-1 text-[10px] text-success font-semibold">
                                <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" /> Open
                              </span>
                            ) : (
                              <Badge variant="outline" className="text-[10px] capitalize">{project.status}</Badge>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1 font-medium text-foreground">
                            <IndianRupee className="h-3 w-3 text-warning" />
                            {convertAmount(project.budget_min)} – {convertAmount(project.budget_max)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Gavel className="h-3 w-3" />
                            {(project.bid_count ?? 0)} bid{(project.bid_count ?? 0) !== 1 ? 's' : ''}
                          </span>
                          {deadline && (
                            <span className={`flex items-center gap-1 ${
                              deadline === 'Expired'      ? 'text-muted-foreground/50' :
                              deadline === 'Closing soon' ? 'text-orange-500 font-semibold' :
                              deadline.startsWith('0') || deadline.startsWith('1h') || deadline.startsWith('2h') ? 'text-orange-400' : ''
                            }`}>
                              <Timer className="h-3 w-3" />{deadline}
                            </span>
                          )}
                          <span className="flex items-center gap-1 text-muted-foreground/70">
                            <Calendar className="h-3 w-3" />Saved {savedDate}
                          </span>
                        </div>

                        {/* Skills */}
                        {project.required_skills?.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {project.required_skills.slice(0, 4).map(s => (
                              <span key={s} className="text-[10px] px-2 py-0.5 rounded-full border bg-muted/60 text-muted-foreground border-border">
                                {s}
                              </span>
                            ))}
                            {project.required_skills.length > 4 && (
                              <span className="text-[10px] text-muted-foreground">+{project.required_skills.length - 4}</span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-2 mt-3 pt-3 border-t border-border">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs text-muted-foreground hover:text-destructive gap-1"
                        disabled={removingId === entry.project_id}
                        onClick={() => handleRemove(entry)}
                      >
                        <Bookmark className="h-3 w-3" />
                        {removingId === entry.project_id ? 'Removing…' : 'Remove'}
                      </Button>
                      <Link to={`/freelance/${project.id}`}>
                        <Button size="sm" className="h-7 text-xs gap-1">
                          View Project <ArrowRight className="h-3 w-3" />
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
