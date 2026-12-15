import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { format } from 'date-fns';
import { Calendar, User, ArrowLeft, Loader2, Share2, Facebook, Twitter, Linkedin } from 'lucide-react';
import { getBlogPostBySlug, BlogPostWithAuthor } from '@/lib/api/blog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import PageMeta from '@/components/common/PageMeta';

export default function BlogArticle() {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<BlogPostWithAuthor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function loadPost() {
      if (!slug) return;
      setLoading(true);
      setError(false);
      try {
        const data = await getBlogPostBySlug(slug);
        setPost(data);
      } catch (err) {
        console.error("Failed to load blog post:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    loadPost();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background pb-20">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <Skeleton className="w-24 h-10 mb-8" />
          <div className="space-y-4 mb-8">
            <Skeleton className="w-full h-12" />
            <Skeleton className="w-3/4 h-12" />
          </div>
          <div className="flex items-center gap-4 mb-8 pb-8 border-b">
            <div className="flex items-center gap-2">
              <Skeleton className="w-10 h-10 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="w-32 h-4" />
                <Skeleton className="w-24 h-3" />
              </div>
            </div>
          </div>
          <Skeleton className="w-full aspect-video rounded-xl mb-12" />
          <div className="space-y-6">
            <Skeleton className="w-full h-4" />
            <Skeleton className="w-full h-4" />
            <Skeleton className="w-11/12 h-4" />
            <Skeleton className="w-full h-4" />
            <Skeleton className="w-4/5 h-4" />
            <br/>
            <Skeleton className="w-full h-4" />
            <Skeleton className="w-10/12 h-4" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center text-center px-4">
        <h1 className="text-4xl font-bold mb-4">Article Not Found</h1>
        <p className="text-muted-foreground mb-8">The article you're looking for doesn't exist or has been removed.</p>
        <Button asChild>
          <Link to="/blog">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Blog
          </Link>
        </Button>
      </div>
    );
  }

  // Use URL-friendly title for social sharing
  const encodedTitle = encodeURIComponent(post.title);
  const currentUrl = encodeURIComponent(window.location.href);

  // Parse HTML content string - using dangerouslySetInnerHTML
  return (
    <article className="min-h-screen bg-background pb-20">
      <PageMeta 
        title={post.meta_title || post.title} 
        description={post.meta_description || post.excerpt || `${post.title} - Read more on 360JobAI Blog`} 
        keywords={post.keywords || "360jobai blog, career advice"}
        image={post.featured_image || undefined}
        type="article"
      />
      
      {/* Article Header */}
      <header className="bg-muted/30 pt-16 pb-12 border-b">
        <div className="container max-w-4xl mx-auto px-4">
          <div className="mb-6">
            <Button variant="ghost" size="sm" asChild className="-ml-3 text-muted-foreground mb-4">
              <Link to="/blog">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to all articles
              </Link>
            </Button>
            
            {post.category && (
              <Link to={`/blog/category/${encodeURIComponent(post.category)}`}>
                <Badge className="mb-4 hover:bg-primary/80 transition-colors cursor-pointer">{post.category}</Badge>
              </Link>
            )}
            
            <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-balance leading-tight mb-6">
              {post.title}
            </h1>
            
            <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-muted overflow-hidden flex items-center justify-center">
                  {post.author?.avatar_url ? (
                    <img src={post.author.avatar_url} alt="" className="w-full h-full object-cover" loading="lazy" decoding="async" />
                  ) : (
                    <User className="w-5 h-5 text-muted-foreground" />
                  )}
                </div>
                <div>
                  <p className="font-medium">{post.author?.full_name || '360JobAI Team'}</p>
                  <p className="text-xs text-muted-foreground flex items-center">
                    <Calendar className="w-3 h-3 mr-1" />
                    {format(new Date(post.publish_date || post.created_at), 'MMMM d, yyyy')}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-muted-foreground mr-2 flex items-center">
                  <Share2 className="w-4 h-4 mr-1" /> Share
                </span>
                <Button variant="outline" size="icon" className="h-8 w-8 rounded-full" asChild>
                  <a href={`https://twitter.com/intent/tweet?url=${currentUrl}&text=${encodedTitle}`} target="_blank" rel="noopener noreferrer" aria-label="Share on Twitter">
                    <Twitter className="w-4 h-4" />
                  </a>
                </Button>
                <Button variant="outline" size="icon" className="h-8 w-8 rounded-full" asChild>
                  <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${currentUrl}`} target="_blank" rel="noopener noreferrer" aria-label="Share on LinkedIn">
                    <Linkedin className="w-4 h-4" />
                  </a>
                </Button>
                <Button variant="outline" size="icon" className="h-8 w-8 rounded-full" asChild>
                  <a href={`https://www.facebook.com/sharer/sharer.php?u=${currentUrl}`} target="_blank" rel="noopener noreferrer" aria-label="Share on Facebook">
                    <Facebook className="w-4 h-4" />
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Featured Image */}
      {post.featured_image && (
        <div className="container max-w-5xl mx-auto px-4 -mt-8 mb-12">
          <div className="aspect-video w-full rounded-xl overflow-hidden shadow-lg border bg-card">
            <img 
              src={post.featured_image} 
              alt={post.title}
              className="w-full h-full object-cover"
              loading="eager"
              decoding="sync"
            />
          </div>
        </div>
      )}

      {/* Article Body */}
      <div className={`container max-w-3xl mx-auto px-4 ${!post.featured_image ? 'pt-12' : ''}`}>
        <div 
          className="prose prose-lg dark:prose-invert max-w-none 
          prose-headings:font-bold prose-h2:text-2xl prose-h2:mt-10 prose-h2:mb-4
          prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-4
          prose-p:text-muted-foreground prose-p:leading-relaxed prose-p:mb-6
          prose-a:text-primary prose-a:no-underline hover:prose-a:underline
          prose-img:rounded-xl prose-img:shadow-sm prose-img:my-8
          prose-blockquote:border-l-primary prose-blockquote:bg-muted/30 prose-blockquote:px-4 prose-blockquote:py-1 prose-blockquote:rounded-r-lg prose-blockquote:font-normal prose-blockquote:not-italic"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />
        
        {/* Call to action at bottom of post */}
        <div className="mt-16 p-8 bg-primary/5 rounded-2xl border text-center">
          <h3 className="text-2xl font-bold mb-3">Accelerate Your Career with 360JobAI</h3>
          <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
            Get personalized job matches, professional resume reviews, and apply to top companies across India with our AI-powered platform.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button size="lg" asChild>
              <Link to="/register">Join Now for Free</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/jobs">Browse Jobs</Link>
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
