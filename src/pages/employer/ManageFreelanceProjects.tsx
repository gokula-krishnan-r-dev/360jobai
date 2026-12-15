import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import PageMeta from '@/components/common/PageMeta';

export default function ManageFreelanceProjects() {
  return (
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6">
      <PageMeta title="Manage Freelance Projects | 360JobAI" description="Manage your posted freelance projects" />
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">My Freelance Projects</h1>
        <Link to="/employer/freelance/post">
          <Button>Post New Project</Button>
        </Link>
      </div>

      <div className="grid gap-6">
        {/* Placeholder Project */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xl">Build a React Component</CardTitle>
            <Badge variant="outline">Open</Badge>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">Looking for a frontend developer to build a complex data grid component using React and Tailwind CSS.</p>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">12 Bids Received</span>
              <div className="flex gap-2">
                <Link to="/employer/freelance/1/award">
                  <Button variant="outline" size="sm">Quick Award</Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}