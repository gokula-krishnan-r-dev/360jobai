import type { NewsArticle, NewsType } from '@/types/types';

// Display labels for NewsType
export const NEWS_TYPE_LABELS: Record<NewsType, string> = {
  platform: 'Platform Updates',
  company: 'Company Announcements',
  media: 'Media Coverage',
  product: 'Product Updates',
  industry: 'Industry Insights',
};

const PUBLISHER_LOGO = 'https://360jobai.com/logo192.png';
const DEFAULT_IMAGE = 'https://360jobai.com/logo192.png';

export const MOCK_NEWS: NewsArticle[] = [
  {
    id: 'news-360jobai-launch-001',
    title: '360JobAI Launches AI-Powered Job Portal to Transform Hiring in India',
    slug: '360jobai-launches-ai-powered-job-portal',
    summary:
      '360JobAI officially unveils its end-to-end AI recruitment platform, combining smart job matching, AI resume building, and a lightning-fast freelance bidding marketplace.',
    content: `
      <p><strong>Mumbai, India — July 28, 2026</strong> — 360JobAI, a next-generation career platform, today announced the public launch of its AI-powered job portal designed to streamline the way professionals find work and employers hire talent across India.</p>

      <h2>AI at the Center of Recruitment</h2>
      <p>The new platform brings together three core innovations:</p>
      <ul>
        <li><strong>Intelligent Job Matching:</strong> AI analyzes a candidate's skills, experience, and preferences to surface highly relevant opportunities.</li>
        <li><strong>AI Resume Builder:</strong> Job seekers can generate polished, recruiter-ready resumes in minutes with AI-driven suggestions.</li>
        <li><strong>Lightning Bidding Marketplace:</strong> Freelancers can bid on time-bound projects with countdown-driven windows, giving employers instant access to competitive proposals.</li>
      </ul>

      <h2>Built for Scale</h2>
      <p>With over <strong>100,000 verified job listings</strong> and a rapidly growing network of employers, 360JobAI is positioning itself as one of India's most comprehensive AI recruitment ecosystems. The platform supports subscription-based access for job seekers and free verified hiring for employers.</p>


      <p>"We believe AI should remove friction from hiring, not add to it," said the 360JobAI team. "Our goal is to make every job search faster, fairer, and more rewarding."</p>

      <h2>About 360JobAI</h2>
      <p>360JobAI is an AI-powered job portal connecting job seekers, freelancers, and employers through intelligent matching, real-time bidding, and virtual career events. The platform is built for the future of work in India and beyond.</p>
    `,
    featured_image: DEFAULT_IMAGE,
    author: '360JobAI Communications',
    news_type: 'company',
    status: 'published',
    publish_date: '2026-07-28T09:00:00+05:30',
    updated_at: '2026-07-28T09:00:00+05:30',
    meta_title: '360JobAI Launches AI-Powered Job Portal | Official Announcement',
    meta_description:
      '360JobAI officially launches its AI-powered job portal with smart job matching, AI resume builder, and a lightning freelance bidding marketplace.',
    keywords:
      '360JobAI launch, AI job portal India, AI recruitment, smart job matching, freelance bidding',
  },
  {
    id: 'news-ai-resume-builder-update',
    title: '360JobAI Rolls Out Enhanced AI Resume Builder with ATS Optimization',
    slug: 'ai-resume-builder-ats-optimization',
    summary:
      'The upgraded resume builder now suggests ATS-friendly keywords and formatting, helping job seekers pass automated screening systems.',
    content: `
      <p><strong>Bangalore, India — July 22, 2026</strong> — 360JobAI has released a major upgrade to its AI Resume Builder, adding ATS (Applicant Tracking System) optimization features that help candidates craft resumes more likely to pass automated recruiter screening tools.</p>

      <h2>New Features</h2>
      <ul>
        <li><strong>Keyword Recommendations:</strong> AI suggests role-specific keywords based on the target job description.</li>
        <li><strong>Format Scoring:</strong> Real-time feedback on readability, section structure, and length.</li>
        <li><strong>One-Click Export:</strong> Download polished PDFs ready for submission.</li>
      </ul>

      <p>The feature is available to all registered users and is included in every subscription plan.</p>
    `,
    featured_image: DEFAULT_IMAGE,
    author: '360JobAI Product Team',
    news_type: 'product',
    status: 'published',
    publish_date: '2026-07-22T14:00:00+05:30',
    updated_at: '2026-07-22T14:00:00+05:30',
    meta_title: '360JobAI AI Resume Builder Now ATS Optimized',
    meta_description:
      '360JobAI releases an upgraded AI resume builder with ATS-friendly keyword suggestions and formatting feedback.',
    keywords:
      'AI resume builder, ATS optimization, resume keywords, job application tips, 360JobAI',
  },
];

/**
 * 获取所有已发布的新闻，按发布日期倒序排列
 */
export function getPublishedNews(): NewsArticle[] {
  return MOCK_NEWS.filter((item) => item.status === 'published')
    .sort(
      (a, b) =>
        new Date(b.publish_date).getTime() - new Date(a.publish_date).getTime()
    );
}

/**
 * 根据 slug 查找已发布的新闻详情
 */
export function getNewsBySlug(slug: string): NewsArticle | undefined {
  return getPublishedNews().find((item) => item.slug === slug);
}

/**
 * 获取所有新闻类型筛选选项
 */
export function getNewsTypes(): { value: NewsType; label: string }[] {
  return (Object.keys(NEWS_TYPE_LABELS) as NewsType[]).map((value) => ({
    value,
    label: NEWS_TYPE_LABELS[value],
  }));
}

/**
 * 生成符合 Google 新闻标准的 NewsArticle JSON-LD 结构化数据
 */
export function buildNewsArticleJsonLd(news: NewsArticle) {
  return {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: news.meta_title || news.title,
    description: news.meta_description || news.summary,
    image: {
      '@type': 'ImageObject',
      url: news.featured_image || DEFAULT_IMAGE,
      width: 1200,
      height: 630,
    },
    datePublished: news.publish_date,
    dateModified: news.updated_at,
    author: {
      '@type': 'Person',
      name: news.author,
    },
    publisher: {
      '@type': 'Organization',
      name: '360JobAI',
      logo: {
        '@type': 'ImageObject',
        url: PUBLISHER_LOGO,
        width: 192,
        height: 192,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://360jobai.com/news/${news.slug}`,
    },
  };
}

/**
 * 生成新闻详情页的规范链接（canonical URL）
 */
export function getNewsCanonicalUrl(slug: string): string {
  return `https://360jobai.com/news/${slug}`;
}
