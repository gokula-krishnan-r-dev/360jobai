import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import PageMeta from '@/components/common/PageMeta';

export default function PostFreelanceProject() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      navigate('/employer/freelance/manage');
    }, 1000);
  };

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 sm:px-6">
      <PageMeta title="Post Freelance Project | 360JobAI" description="Post a new freelance project" />
      <h1 className="text-3xl font-bold mb-8">Post a Freelance Project</h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="title">Project Title</Label>
          <Input id="title" placeholder="e.g. Build a React component" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea id="description" placeholder="Describe the project requirements..." rows={5} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="budget">Budget (INR)</Label>
          <Input id="budget" type="number" placeholder="e.g. 5000" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="duration">Flash Expiry Duration</Label>
          <select id="duration" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
            <option value="5">5 Minutes</option>
            <option value="15">15 Minutes</option>
            <option value="30">30 Minutes</option>
            <option value="60">1 Hour</option>
          </select>
        </div>
        <Button type="submit" disabled={loading} className="w-full">
          {loading ? 'Posting...' : 'Post Project'}
        </Button>
      </form>
    </div>
  );
}