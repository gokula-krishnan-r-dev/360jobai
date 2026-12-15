import { useParams, Link, Navigate } from 'react-router-dom';
import { format } from 'date-fns';
import { Calendar, User, ArrowLeft, Share2, Facebook, Twitter, Linkedin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import PageMeta from '@/components/common/PageMeta';
import {
  getNewsBySlug,
  getPublishedNews,
  NEWS_TYPE_LABELS,
  buildNewsArticleJsonLd,
  getNewsCanonicalUrl,
} from '@/lib/data/news';

export default function NewsArticle() {
  const { slug } = useParams<{ slug: string }>();
  const news = slug ? getNewsBySlug(slug) : undefined;

  if (!news) {
    return <Navigate to="/news" replace />;
  }

  const allNews = getPublishedNews();
  const relatedNews = allNews
    .filter(
      (item) => item.news_type === news.news_type && item.id !== news.id
    )
    .slice(0, 3);

  const encodedTitle = encodeURIComponent(news.title);
  const currentUrl = encodeURIComponent(getNewsCanonicalUrl(news.slug));
  const jsonLd = buildNewsArticleJsonLd(news);

  return (
    <article className="min-h-screen bg-background pb-20">
      <PageMeta
        title={news.meta_title || news.title}
        description={
          news.meta_description ||
          news.summary ||
          `${news.title} - 360JobAI News`
        }
        keywords={news.keywords || '360JobAI, News, AI Recruitment'}
        image={news.featured_image || undefined}
        url={getNewsCanonicalUrl(news.slug)}
        type="article"
        jsonLd={jsonLd}
      />

      {/* Article Header */}
      <header className="bg-muted/30 pt-16 pb-12 border-b">
        <div className="container max-w-4xl mx-auto px-4">
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="-ml-3 text-muted-foreground mb-4"
          >
            <Link to="/news">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to News
            </Link>
          </Button>

          <Badge className="mb-4">
            {NEWS_TYPE_LABELS[news.news_type]}
          </Badge>

          <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-balance leading-tight mb-6">
            {news.title}
          </h1>

          <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                <User className="w-5 h-5 text-muted-foreground" />
              </div>
              <div>
                <p className="font-medium">{news.author}</p>
                <p className="text-xs text-muted-foreground flex items-center">
                  <Calendar className="w-3 h-3 mr-1" />
                  {format(new Date(news.publish_date), 'MMM d, yyyy h:mm a')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-muted-foreground mr-2 flex items-center">
                <Share2 className="w-4 h-4 mr-1" /> Share
              </span>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-full"
                asChild
              >
                <a
                  href={`https://twitter.com/intent/tweet?url=${currentUrl}&text=${encodedTitle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Share on Twitter"
                >
                  <Twitter className="w-4 h-4" />
                </a>
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-full"
                asChild
              >
                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${currentUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Share on LinkedIn"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-full"
                asChild
              >
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${currentUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Share on Facebook"
                >
                  <Facebook className="w-4 h-4" />
                </a>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* 特色图片 */}
      {news.featured_image && (
        <div className="container max-w-5xl mx-auto px-4 -mt-8 mb-12">
          <div className="aspect-video w-full rounded-xl overflow-hidden shadow-lg border bg-card">
            <img
              src={news.featured_image}
              alt={news.title}
              className="w-full h-full object-cover"
              loading="eager"
              decoding="sync"
            />
          </div>
        </div>
      )}

      {/* Article Body */}
      <div
        className={`container max-w-3xl mx-auto px-4 ${
          !news.featured_image ? 'pt-12' : ''
        }`}
      >
        <div
          className="prose prose-lg dark:prose-invert max-w-none
          prose-headings:font-bold prose-h2:text-2xl prose-h2:mt-10 prose-h2:mb-4
          prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-4
          prose-p:text-muted-foreground prose-p:leading-relaxed prose-p:mb-6
          prose-a:text-primary prose-a:no-underline hover:prose-a:underline
          prose-img:rounded-xl prose-img:shadow-sm prose-img:my-8
          prose-ul:list-disc prose-ul:pl-6 prose-li:mb-2
          prose-blockquote:border-l-primary prose-blockquote:bg-muted/30 prose-blockquote:px-4 prose-blockquote:py-1 prose-blockquote:rounded-r-lg prose-blockquote:font-normal prose-blockquote:not-italic"
          dangerouslySetInnerHTML={{ __html: news.content }}
        />

        {/* Related News */}
        {relatedNews.length > 0 && (
          <div className="mt-16 pt-10 border-t">
            <h3 className="text-2xl font-bold mb-6">Related News</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedNews.map((item) => (
                <Link
                  key={item.id}
                  to={`/news/${item.slug}`}
                  className="group block p-5 rounded-xl border bg-card hover:shadow-md transition-shadow"
                >
                  <p className="text-xs text-muted-foreground mb-2">
                    {format(new Date(item.publish_date), 'MMM d, yyyy')}
                  </p>
                  <h4 className="font-semibold line-clamp-3 group-hover:text-primary transition-colors">
                    {item.title}
                  </h4>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Bottom Call to Action */}
        <div className="mt-16 p-8 bg-primary/5 rounded-2xl border text-center">
          <h3 className="text-2xl font-bold mb-3">Join the 360JobAI Ecosystem</h3>
          <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
            Get AI job recommendations, professional resume advice, and apply to top companies in India.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button size="lg" asChild>
              <Link to="/register">Register for Free</Link>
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
