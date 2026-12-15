import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Save, Loader2, Image as ImageIcon } from 'lucide-react';
import { getAdminBlogPostById, createBlogPost, updateBlogPost } from '@/lib/api/blog';
import { BlogPost } from '@/types/types';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import PageMeta from '@/components/common/PageMeta';

export default function BlogEditor() {
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState<Partial<BlogPost>>({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    featured_image: '',
    category: '',
    status: 'draft',
    meta_title: '',
    meta_description: '',
    keywords: ''
  });

  useEffect(() => {
    if (isEditing && id) {
      loadPost(id);
    }
  }, [id, isEditing]);

  const loadPost = async (postId: string) => {
    try {
      const post = await getAdminBlogPostById(postId);
      setFormData(post);
    } catch (error: any) {
      toast.error('Failed to load post');
      navigate('/admin/blog');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof BlogPost, value: string) => {
    setFormData((prev: Partial<BlogPost>) => {
      const newData = { ...prev, [field]: value };
      
      // Auto-generate slug from title if it's a new post and title changes
      if (!isEditing && field === 'title' && !prev.slug) {
        newData.slug = value
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)+/g, '');
      }
      
      return newData;
    });
  };

  const validateForm = () => {
    if (!formData.title) return 'Title is required';
    if (!formData.slug) return 'Slug is required';
    if (!formData.content) return 'Content is required';
    return null;
  };

  const handleSave = async (publishNow = false) => {
    const error = validateForm();
    if (error) {
      toast.error(error);
      return;
    }

    setSaving(true);
    try {
      const postToSave = {
        ...formData,
        status: publishNow ? 'published' : formData.status,
        author_id: user?.id,
      };

      if (publishNow && !postToSave.publish_date) {
        postToSave.publish_date = new Date().toISOString();
      }

      if (isEditing && id) {
        await updateBlogPost(id, postToSave);
        toast.success(`Post ${publishNow ? 'published' : 'updated'} successfully`);
      } else {
        await createBlogPost(postToSave);
        toast.success(`Post ${publishNow ? 'published' : 'created'} successfully`);
        navigate('/admin/blog'); // Navigate back on create to avoid duplicate inserts
      }
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to save post. Note: Slugs must be unique.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl pb-32">
      <PageMeta title={`${isEditing ? 'Edit' : 'Create'} Blog Post | Admin`} description="Admin blog editor" />
      
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="icon" onClick={() => navigate('/admin/blog')} className="shrink-0">
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{isEditing ? 'Edit Article' : 'Create New Article'}</h1>
        </div>
        <div className="ml-auto flex gap-2">
          <Button variant="outline" onClick={() => handleSave(false)} disabled={saving}>
            {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
            Save Draft
          </Button>
          <Button onClick={() => handleSave(true)} disabled={saving || formData.status === 'published'}>
            Publish Now
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Article Content</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Post Title</Label>
                <Input 
                  id="title" 
                  value={formData.title || ''} 
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  placeholder="Enter an engaging title..."
                  className="text-lg"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="content">Article Body (HTML supported)</Label>
                <Textarea 
                  id="content" 
                  value={formData.content || ''} 
                  onChange={(e) => handleInputChange('content', e.target.value)}
                  placeholder="<p>Start writing your article here...</p>"
                  className="min-h-[400px] font-mono text-sm"
                />
                <p className="text-xs text-muted-foreground">
                  Use standard HTML tags like &lt;h2&gt;, &lt;p&gt;, &lt;strong&gt;, &lt;ul&gt; for formatting.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="excerpt">Excerpt (Optional)</Label>
                <Textarea 
                  id="excerpt" 
                  value={formData.excerpt || ''} 
                  onChange={(e) => handleInputChange('excerpt', e.target.value)}
                  placeholder="A short summary of the article..."
                  className="h-24"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Settings */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Publishing</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Status</Label>
                <Select 
                  value={formData.status || 'draft'} 
                  onValueChange={(val: any) => handleInputChange('status', val)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="slug">URL Slug</Label>
                <Input 
                  id="slug" 
                  value={formData.slug || ''} 
                  onChange={(e) => handleInputChange('slug', e.target.value)}
                  placeholder="my-article-title"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Input 
                  id="category" 
                  value={formData.category || ''} 
                  onChange={(e) => handleInputChange('category', e.target.value)}
                  placeholder="e.g., Career Advice"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Media</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="featured_image">Featured Image URL</Label>
                <Input 
                  id="featured_image" 
                  value={formData.featured_image || ''} 
                  onChange={(e) => handleInputChange('featured_image', e.target.value)}
                  placeholder="https://example.com/image.jpg"
                />
                {formData.featured_image ? (
                  <div className="mt-2 aspect-video w-full rounded-md overflow-hidden bg-muted border">
                    <img src={formData.featured_image} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="mt-2 aspect-video w-full rounded-md bg-muted border border-dashed flex items-center justify-center">
                    <ImageIcon className="w-8 h-8 text-muted-foreground opacity-50" />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>SEO Meta Data</CardTitle>
              <CardDescription>Optimize for search engines</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="meta_title">Meta Title</Label>
                <Input 
                  id="meta_title" 
                  value={formData.meta_title || ''} 
                  onChange={(e) => handleInputChange('meta_title', e.target.value)}
                  placeholder="SEO Title (defaults to post title)"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="meta_description">Meta Description</Label>
                <Textarea 
                  id="meta_description" 
                  value={formData.meta_description || ''} 
                  onChange={(e) => handleInputChange('meta_description', e.target.value)}
                  placeholder="Brief description for search results"
                  className="h-20"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="keywords">Keywords</Label>
                <Input 
                  id="keywords" 
                  value={formData.keywords || ''} 
                  onChange={(e) => handleInputChange('keywords', e.target.value)}
                  placeholder="Comma separated keywords"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
