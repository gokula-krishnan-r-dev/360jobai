import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { saveFreelanceProject, unsaveFreelanceProject } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface Props {
  projectId: string;
  initialSaved?: boolean;
  size?: 'sm' | 'default';
  className?: string;
  onToggle?: (saved: boolean) => void;
}

export default function BookmarkFreelanceButton({
  projectId,
  initialSaved = false,
  size = 'sm',
  className,
  onToggle,
}: Props) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [saved, setSaved] = useState(initialSaved);
  const [loading, setLoading] = useState(false);

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) { navigate('/login'); return; }
    if (loading) return;

    const next = !saved;
    setSaved(next);
    setLoading(true);
    try {
      if (next) {
        await saveFreelanceProject(projectId);
        toast.success('Project saved to bookmarks');
      } else {
        await unsaveFreelanceProject(projectId);
        toast.success('Bookmark removed');
      }
      onToggle?.(next);
    } catch {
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
      title={saved ? 'Remove bookmark' : 'Save project'}
      aria-label={saved ? 'Remove bookmark' : 'Save project'}
    >
      {saved
        ? <BookmarkCheck className={size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'} />
        : <Bookmark className={size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'} />}
    </Button>
  );
}
