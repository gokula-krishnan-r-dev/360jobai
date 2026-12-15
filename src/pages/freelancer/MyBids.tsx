import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import PageMeta from '@/components/common/PageMeta';

export default function MyBids() {
  return (
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6">
      <PageMeta title="My Bids | 360JobAI" description="View and manage your bids on freelance projects" />
      <h1 className="text-3xl font-bold mb-8">My Bids</h1>

      <div className="grid gap-6">
        {[
          { id: '1', project: 'Build a React Component', amount: '₹4,500', status: 'Pending', date: '2 hours ago' },
          { id: '2', project: 'E-commerce UI Design', amount: '₹12,000', status: 'Rejected', date: '1 day ago' },
        ].map(bid => (
          <Card key={bid.id}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xl">{bid.project}</CardTitle>
              <Badge variant={bid.status === 'Pending' ? 'outline' : 'secondary'}>{bid.status}</Badge>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Submitted: {bid.date}</span>
                <span className="font-medium text-primary">Bid Amount: {bid.amount}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}