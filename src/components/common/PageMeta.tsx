import React from "react";
import { HelmetProvider, Helmet } from "react-helmet-async";

interface PageMetaProps {
  title: string;
  description: string;
  /** Comma-separated keywords for this page */
  keywords?: string;
  /** Absolute URL for og:image — defaults to 360JobAI brand image */
  image?: string;
  /** Canonical URL for this page */
  url?: string;
  type?: "website" | "article";
  /** Optional JSON-LD structured data — accepts a single object or an array for multiple schemas */
  jsonLd?: object | object[];
}

const DEFAULT_IMAGE =
  "https://360jobai.com/logo192.png";
const BASE_KEYWORDS =
  "360JobAI, AI job portal India, jobs in India, job search, career platform India, AI recruitment, hire talent India";
const SITE_NAME = "360JobAI";
const TWITTER_HANDLE = "@threesixtyjobai";

const PageMeta = ({
  title,
  description,
  keywords,
  image = DEFAULT_IMAGE,
  url,
  type = "website",
  jsonLd,
}: PageMetaProps) => {
  const fullTitle = title.includes("360JobAI") ? title : `${title} | ${SITE_NAME}`;
  const allKeywords = keywords ? `${keywords}, ${BASE_KEYWORDS}` : BASE_KEYWORDS;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={allKeywords} />
      <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" />
      {url && <link rel="canonical" href={url} />}

      {/* Open Graph */}
      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:image:alt" content={fullTitle} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content="en_IN" />
      {url && <meta property="og:url" content={url} />}

      {/* Twitter / X */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content={TWITTER_HANDLE} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:image:alt" content={fullTitle} />

      {/* JSON-LD per-page structured data — supports single schema or array of schemas */}
      {jsonLd && (Array.isArray(jsonLd) ? jsonLd : [jsonLd]).map((schema, i) => (
        <script key={i} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
  );
};

export const AppWrapper = ({ children }: { children: React.ReactNode }) => (
  <HelmetProvider>
    {children}
  </HelmetProvider>
);

export default PageMeta;

