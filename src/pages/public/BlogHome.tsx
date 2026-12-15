import { useState, useEffect } from 'react';
import { Link, useSearchParams, useParams, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { Calendar, User, ArrowRight, Search, Tag, Loader2 } from 'lucide-react';
import { getPublishedBlogPosts, getBlogCategories, BlogPostWithAuthor } from '@/lib/api/blog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import PageMeta from '@/components/common/PageMeta';

export default function BlogHome() {
  const { category: routeCategory } = useParams<{ category: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = routeCategory || searchParams.get('category') || '';
  const searchParam = searchParams.get('q') || '';
  
  const [posts, setPosts] = useState<BlogPostWithAuthor[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParam);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [postsData, categoriesData] = await Promise.all([
          getPublishedBlogPosts(1, 20, categoryParam, searchParam),
          getBlogCategories()
        ]);
        setPosts(postsData.posts);
        setCategories(categoriesData);
      } catch (error) {
        console.error("Failed to load blog posts:", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [categoryParam, searchParam]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery) {
      searchParams.set('q', searchQuery);
    } else {
      searchParams.delete('q');
    }
    setSearchParams(searchParams);
  };

  const handleCategorySelect = (category: string) => {
    if (categoryParam === category) {
      if (routeCategory) {
        navigate('/blog');
      } else {
        searchParams.delete('category');
        setSearchParams(searchParams);
      }
    } else {
      navigate(`/blog/category/${encodeURIComponent(category)}`);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <PageMeta 
        title="Blog" 
        description="Career advice, resume tips, and recruitment insights from India's leading AI-powered job portal." 
        keywords="career blog, recruitment advice, AI hiring trends, resume tips, job search strategies"
      />
      
      {/* Header Section */}
      <div className="bg-primary/5 py-16 md:py-24 border-b">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            360JobAI <span className="text-primary">Insights</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Discover the latest trends in AI hiring, career development strategies, and insights for navigating the modern job market.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row gap-8">
          
          {/* Main Content - Blog Posts */}
          <div className="w-full md:w-2/3">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex flex-col rounded-xl border bg-card overflow-hidden">
                    <Skeleton className="w-full aspect-video rounded-none" />
                    <div className="flex-1 p-6 flex flex-col w-full gap-3">
                      <Skeleton className="w-24 h-4" />
                      <Skeleton className="w-full h-6" />
                      <Skeleton className="w-3/4 h-6" />
                      <div className="mt-2 space-y-2">
                        <Skeleton className="w-full h-4" />
                        <Skeleton className="w-5/6 h-4" />
                      </div>
                      <div className="flex items-center justify-between w-full mt-auto pt-4 border-t">
                        <div className="flex items-center gap-2">
                          <Skeleton className="w-6 h-6 rounded-full" />
                          <Skeleton className="w-20 h-4" />
                        </div>
                        <Skeleton className="w-16 h-8" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : posts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {posts.map(post => (
                  <article key={post.id} className="group relative flex flex-col items-start justify-between bg-card rounded-xl border overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                    <div className="relative w-full aspect-video bg-muted overflow-hidden">
                      {post.featured_image ? (
                        <img 
                          src={post.featured_image} 
                          alt={post.title} 
                          className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center bg-primary/10 text-primary">
                          <span className="font-semibold text-xl">{post.title.substring(0, 2).toUpperCase()}</span>
                        </div>
                      )}
                      {post.category && (
                        <Link to={`/blog/category/${encodeURIComponent(post.category)}`} className="absolute top-4 left-4 z-10" onClick={(e) => e.stopPropagation()}>
                          <Badge className="hover:bg-primary/80 transition-colors cursor-pointer">{post.category}</Badge>
                        </Link>
                      )}
                    </div>
                    <div className="flex-1 p-6 flex flex-col w-full">
                      <div className="flex items-center gap-x-4 text-xs text-muted-foreground mb-3">
                        <time dateTime={post.publish_date || post.created_at} className="flex items-center">
                          <Calendar className="w-3 h-3 mr-1" />
                          {format(new Date(post.publish_date || post.created_at), 'MMM d, yyyy')}
                        </time>
                      </div>
                      <h3 className="text-xl font-semibold mb-2 line-clamp-2 text-balance group-hover:text-primary transition-colors">
                        <Link to={`/blog/${post.slug}`}>
                          <span className="absolute inset-0" />
                          {post.title}
                        </Link>
                      </h3>
                      <p className="text-muted-foreground line-clamp-3 text-sm mb-4 flex-1">
                        {post.excerpt || (post.content ? post.content.substring(0, 150).replace(/<[^>]*>?/gm, '') + '...' : '')}
                      </p>
                      <div className="flex items-center justify-between w-full mt-auto pt-4 border-t">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-muted overflow-hidden flex items-center justify-center shrink-0">
                            {post.author?.avatar_url ? (
                              <img src={post.author.avatar_url} alt="" className="w-full h-full object-cover" loading="lazy" decoding="async" />
                            ) : (
                              <User className="w-3 h-3 text-muted-foreground" />
                            )}
                          </div>
                          <span className="text-sm font-medium text-muted-foreground line-clamp-1">
                            {post.author?.full_name || '360JobAI Team'}
                          </span>
                        </div>
                        <Button variant="ghost" size="sm" asChild className="h-8 gap-1 p-0 px-2 shrink-0">
                          <Link to={`/blog/${post.slug}`}>
                            Read <ArrowRight className="w-3 h-3" />
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-muted/30 rounded-xl border border-dashed">
                <h3 className="text-xl font-semibold mb-2">No articles found</h3>
                <p className="text-muted-foreground">
                  {searchParam || categoryParam 
                    ? "Try adjusting your search query or selecting a different category." 
                    : "Check back later for new insights and updates."}
                </p>
                {(searchParam || categoryParam) && (
                  <Button variant="outline" className="mt-4" onClick={() => {
                    setSearchQuery('');
                    setSearchParams({});
                  }}>
                    Clear Filters
                  </Button>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="w-full md:w-1/3 space-y-8">
            <div className="bg-card rounded-xl border p-6">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                <Search className="w-4 h-4 text-primary" />
                Search Articles
              </h3>
              <form onSubmit={handleSearch} className="flex gap-2">
                <Input 
                  placeholder="Keywords..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-background"
                />
                <Button type="submit" size="icon" variant="secondary" className="shrink-0">
                  <Search className="w-4 h-4" />
                </Button>
              </form>
            </div>

            {categories.length > 0 && (
              <div className="bg-card rounded-xl border p-6">
                <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                  <Tag className="w-4 h-4 text-primary" />
                  Categories
                </h3>
                <div className="flex flex-wrap gap-2">
                  {categories.map(category => (
                    <Badge 
                      key={category} 
                      variant={categoryParam === category ? "default" : "secondary"}
                      className="cursor-pointer hover:bg-primary/80 transition-colors py-1.5 px-3"
                      onClick={() => handleCategorySelect(category)}
                    >
                      {category}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            
            <div className="bg-primary/5 rounded-xl border p-6">
              <h3 className="font-semibold text-lg mb-2">Ready for your next role?</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Join 250,000+ professionals discovering AI-matched jobs on 360JobAI.
              </p>
              <Button asChild className="w-full">
                <Link to="/register">Create Free Account</Link>
              </Button>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}
