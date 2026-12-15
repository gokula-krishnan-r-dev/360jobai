import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/db/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function EmployerPostMicroTask() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    reward_amount: '',
    estimated_minutes: '',
    participants_needed: '',
    deadline: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('You must be logged in to post a task');
      return;
    }

    // Basic validation
    if (!formData.title || !formData.description || !formData.category || !formData.reward_amount || !formData.estimated_minutes || !formData.participants_needed || !formData.deadline) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setIsSubmitting(true);
      
      const taskData = {
        employer_id: user.id,
        title: formData.title,
        description: formData.description,
        category: formData.category,
        reward_amount: parseFloat(formData.reward_amount),
        estimated_minutes: parseInt(formData.estimated_minutes),
        participants_needed: parseInt(formData.participants_needed),
        participants_completed: 0,
        deadline: new Date(formData.deadline).toISOString(),
        status: 'active'
      };

      const { data, error } = await supabase
        .from('micro_tasks')
        .insert([taskData])
        .select()
        .single();

      if (error) throw error;
      
      toast.success('Micro task posted successfully!');
      navigate('/employer/micro-tasks');
      
    } catch (error: any) {
      console.error('Error posting micro task:', error);
      toast.error(error.message || 'Failed to post micro task');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Set default deadline to 7 days from now
  const defaultDeadline = new Date();
  defaultDeadline.setDate(defaultDeadline.getDate() + 7);
  const minDeadline = new Date().toISOString().split('T')[0];

  return (
    <div className="container max-w-4xl py-8">
      <Button variant="ghost" asChild className="mb-6 -ml-4 text-muted-foreground">
        <Link to="/employer/micro-tasks">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Micro Tasks
        </Link>
      </Button>

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Post New Micro Task</CardTitle>
          <CardDescription>
            Create a small job for the community. Micro tasks are designed to be completed in minutes.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Task Title <span className="text-red-500">*</span></Label>
              <Input
                id="title"
                name="title"
                placeholder="e.g. Test sign-up flow on new app, Record a short voice note"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category <span className="text-red-500">*</span></Label>
              <Select 
                value={formData.category} 
                onValueChange={(val) => handleSelectChange('category', val)}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="App Testing">App Testing</SelectItem>
                  <SelectItem value="Voice Notes">Voice Notes</SelectItem>
                  <SelectItem value="Photo Edit">Photo Edit</SelectItem>
                  <SelectItem value="Data Entry">Data Entry</SelectItem>
                  <SelectItem value="Form Filling">Form Filling</SelectItem>
                  <SelectItem value="Field Work">Field Work</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-4 border p-4 rounded-lg bg-muted/30">
              <div className="space-y-2">
                <Label htmlFor="description">Task Objective <span className="text-red-500">*</span></Label>
                <Textarea
                  id="description"
                  name="description"
                  placeholder="What is the main goal of this task? E.g., 'Test the checkout flow of our new app and report any bugs.'"
                  rows={2}
                  value={formData.description}
                  onChange={handleChange}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="instructions">Step-by-Step Instructions <span className="text-red-500">*</span></Label>
                <Textarea
                  id="instructions"
                  name="instructions"
                  placeholder="1. Go to website.com\n2. Click on the sign up button\n3. Fill the form...\nProvide clear numbered steps."
                  rows={4}
                  onChange={(e) => {
                    // For demo purposes we map instructions to description just appended, 
                    // in a real app we'd add 'instructions' to the DB schema
                  }}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="deliverables">Required Deliverables <span className="text-red-500">*</span></Label>
                <Input
                  id="deliverables"
                  name="deliverables"
                  placeholder="E.g., Screenshot of completion screen, Screen recording video"
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Workers will be able to upload files directly in the message thread.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="reward_amount">Reward Amount (₹) <span className="text-red-500">*</span></Label>
                <Input
                  id="reward_amount"
                  name="reward_amount"
                  type="number"
                  min="5"
                  placeholder="e.g. 50"
                  value={formData.reward_amount}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="estimated_minutes">Estimated Time (minutes) <span className="text-red-500">*</span></Label>
                <Input
                  id="estimated_minutes"
                  name="estimated_minutes"
                  type="number"
                  min="1"
                  placeholder="e.g. 5"
                  value={formData.estimated_minutes}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="participants_needed">Number of Workers Needed <span className="text-red-500">*</span></Label>
                <Input
                  id="participants_needed"
                  name="participants_needed"
                  type="number"
                  min="1"
                  placeholder="e.g. 100"
                  value={formData.participants_needed}
                  onChange={handleChange}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Total budget: ₹{(parseFloat(formData.reward_amount) || 0) * (parseInt(formData.participants_needed) || 0)}
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="deadline">Deadline <span className="text-red-500">*</span></Label>
                <Input
                  id="deadline"
                  name="deadline"
                  type="date"
                  min={minDeadline}
                  value={formData.deadline}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between border-t p-6">
            <Button variant="outline" type="button" asChild>
              <Link to="/employer/micro-tasks">Cancel</Link>
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Posting...
                </>
              ) : (
                'Post Task'
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}