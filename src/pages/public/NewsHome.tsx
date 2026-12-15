import { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { format } from 'date-fns';
import { Calendar, User, ArrowRight, Search, Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import PageMeta from '@/components/common/PageMeta';
import {
  getPublishedNews,
  getNewsTypes,
  NEWS_TYPE_LABELS,
} from '@/lib/data/news';
import type { NewsType } from '@/types/types';

export default function NewsHome() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');

  const allNews = useMemo(() => getPublishedNews(), []);
  const typeOptions = useMemo(() => getNewsTypes(), []);

  const activeType = (searchParams.get('type') as NewsType | null) || '';

  const filteredNews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allNews.filter((item) => {
      const matchesType = activeType ? item.news_type === activeType : true;
      const matchesSearch = q
        ? item.title.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q) ||
          (item.keywords?.toLowerCase().includes(q) ?? false)
        : true;
      return matchesType && matchesSearch;
    });
  }, [allNews, activeType, searchQuery]);

  const latestNews = allNews.slice(0, 5);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const next = new URLSearchParams(searchParams);
    if (searchQuery.trim()) {
      next.set('q', searchQuery.trim());
    } else {
      next.delete('q');
    }
    setSearchParams(next);
  };

  const handleTypeChange = (type: NewsType | '') => {
    const next = new URLSearchParams(searchParams);
    if (type) {
      next.set('type', type);
    } else {
      next.delete('type');
    }
    setSearchParams(next);
  };

  return (
    <div className="min-h-screen bg-background">
      <PageMeta
        title="News Center"
        description="Get the latest platform updates, company announcements, media coverage, and product updates from 360JobAI."
        keywords="360JobAI News, Company Announcements, Media Coverage, AI Recruitment, Career Platform Updates"
        url="https://360jobai.com/news"
      />

      {/* Page Header */}
      <div className="bg-primary/5 py-16 md:py-24 border-b">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            360JobAI <span className="text-primary">News Center</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Discover the latest updates, product releases, media coverage, and industry insights from 360JobAI.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Main Content */}
          <main className="lg:col-span-8">
            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <form onSubmit={handleSearch} className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search news..."
                    className="pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </form>

              <div className="flex flex-wrap gap-2">
                <Button
                  variant={activeType === '' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleTypeChange('')}
                >
                  All
                </Button>
                {typeOptions.map((option) => (
                  <Button
                    key={option.value}
                    variant={activeType === option.value ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handleTypeChange(option.value)}
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
            </div>

            {/* News List */}
            {filteredNews.length === 0 ? (
              <div className="text-center py-20 bg-muted/20 rounded-xl border border-dashed">
                <p className="text-muted-foreground">
                  No news found matching your criteria. Please try different keywords or filters.
                </p>
              </div>
            ) : (
              <div className="space-y-8">
                {filteredNews.map((item) => (
                  <article
                    key={item.id}
                    className="group flex flex-col md:flex-row gap-6 p-6 rounded-2xl border bg-card hover:shadow-md transition-shadow"
                  >
                    {item.featured_image && (
                      <div className="md:w-1/3 shrink-0">
                        <div className="aspect-video rounded-xl overflow-hidden bg-muted">
                          <img
                            src={item.featured_image}
                            alt={item.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            loading="lazy"
                            decoding="async"
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col justify-between flex-1">
                      <div>
                        <div className="flex items-center gap-2 mb-3">
                          <Badge variant="secondary">
                            <Tag className="w-3 h-3 mr-1" />
                            {NEWS_TYPE_LABELS[item.news_type]}
                          </Badge>
                          <span className="text-xs text-muted-foreground flex items-center">
                            <Calendar className="w-3 h-3 mr-1" />
                            {format(
                              new Date(item.publish_date),
                              'MMM d, yyyy'
                            )}
                          </span>
                        </div>

                        <h2 className="text-xl md:text-2xl font-bold leading-tight mb-3 group-hover:text-primary transition-colors">
                          <Link to={`/news/${item.slug}`}>{item.title}</Link>
                        </h2>

                        <p className="text-muted-foreground line-clamp-3 mb-4">
                          {item.summary}
                        </p>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground flex items-center">
                          <User className="w-3 h-3 mr-1" />
                          {item.author}
                        </span>
                        <Button variant="ghost" size="sm" asChild>
                          <Link to={`/news/${item.slug}`}>
                            Read More
                            <ArrowRight className="ml-1 h-4 w-4" />
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </main>

          {/* Sidebar */}
          <aside className="lg:col-span-4 space-y-8">
            <div className="p-6 rounded-2xl border bg-card">
              <h3 className="text-lg font-semibold mb-4">Latest News</h3>
              {latestNews.length === 0 ? (
                <p className="text-sm text-muted-foreground">No news available.</p>
              ) : (
                <ul className="space-y-4">
                  {latestNews.map((item) => (
                    <li key={item.id}>
                      <Link
                        to={`/news/${item.slug}`}
                        className="group block"
                      >
                        <p className="font-medium line-clamp-2 group-hover:text-primary transition-colors">
                          {item.title}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {format(
                            new Date(item.publish_date),
                            'MMM d, yyyy'
                          )}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="p-6 rounded-2xl border bg-primary/5 text-center">
              <h3 className="text-lg font-semibold mb-2">Subscribe to 360JobAI</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Get the latest jobs, product updates, and industry insights.
              </p>
              <Button asChild className="w-full">
                <Link to="/register">Register Now</Link>
              </Button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
