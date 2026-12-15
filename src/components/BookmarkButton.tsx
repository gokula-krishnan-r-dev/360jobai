import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { saveJob, unsaveJob } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface Props {
  jobId: string;
  initialSaved?: boolean;
  size?: 'sm' | 'default';
  className?: string;
  /** Called after save/unsave toggles so parent can sync its state */
  onToggle?: (saved: boolean) => void;
}

export default function BookmarkButton({ jobId, initialSaved = false, size = 'sm', className, onToggle }: Props) {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [saved, setSaved] = useState(initialSaved);
  const [loading, setLoading] = useState(false);

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user || profile?.role !== 'job_seeker') {
      navigate('/login');
      return;
    }
    if (loading) return;
    // Optimistic toggle
    const next = !saved;
    setSaved(next);
    setLoading(true);
    try {
      if (next) {
        await saveJob(jobId);
        toast.success('Job saved to bookmarks');
      } else {
        await unsaveJob(jobId);
        toast.success('Bookmark removed');
      }
      onToggle?.(next);
    } catch {
      // Revert on failure
      setSaved(!next);
      toast.error('Failed to update bookmark');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant="ghost"
      size={size}
      onClick={handleClick}
      disabled={loading}
      className={cn(
        'shrink-0 transition-colors',
        saved
          ? 'text-primary hover:text-primary/80'
          : 'text-muted-foreground hover:text-foreground',
        className
      )}
      title={saved ? 'Remove bookmark' : 'Save job'}
      aria-label={saved ? 'Remove bookmark' : 'Save job'}
    >
      {saved
        ? <BookmarkCheck className={size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'} />
        : <Bookmark className={size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'} />}
    </Button>
  );
}
