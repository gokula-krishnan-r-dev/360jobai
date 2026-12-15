import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import PageMeta from '@/components/common/PageMeta';
import { toast } from 'sonner';

export default function QuickAwardPanel() {
  const { id } = useParams();
  const navigate = useNavigate();

  const handleAward = (freelancerName: string) => {
    toast.success(`Project awarded to ${freelancerName}!`);
    navigate('/employer/freelance/manage');
  };

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6">
      <PageMeta title="Quick Award Panel | 360JobAI" description="Quickly award freelance projects to bidders" />
      <h1 className="text-3xl font-bold mb-2">Quick Award Panel</h1>
      <p className="text-muted-foreground mb-8">Review bids and award your project instantly.</p>

      <div className="grid gap-4">
        {[
          { id: 'b1', name: 'Alex Johnson', price: '₹4,500', time: '2 days', message: 'I have extensive experience with React and can deliver this quickly.' },
          { id: 'b2', name: 'Priya Sharma', price: '₹5,000', time: '3 days', message: 'Specialized in Tailwind CSS. Check my portfolio for similar data grids.' },
        ].map(bid => (
          <Card key={bid.id}>
            <CardContent className="flex items-center justify-between p-6">
              <div className="flex items-center gap-4">
                <Avatar>
                  <AvatarFallback>{bid.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold text-lg">{bid.name}</h3>
                  <p className="text-sm text-muted-foreground mb-2">{bid.message}</p>
                  <div className="flex gap-4 text-sm font-medium">
                    <span>Price: <span className="text-primary">{bid.price}</span></span>
                    <span>Delivery: {bid.time}</span>
                  </div>
                </div>
              </div>
              <Button onClick={() => handleAward(bid.name)}>Award Project</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}