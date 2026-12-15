import React from 'react';
import { Link } from 'react-router-dom';
import InfiniteMarquee from '@/components/InfiniteMarquee';
import { Building2 } from 'lucide-react';

// World-class companies with their profile IDs from the DB + logo via Clearbit / ui-avatars
interface Company {
  id: string;
  name: string;
  website: string;
  location: string;
  category: string;
}

// Top row scrolls left, bottom row scrolls right for visual depth
const ROW1: Company[] = [
  { id: 'd713b34e-b412-4fb3-a3f8-5a64c44237cb', name: 'Google',        website: 'google.com',        location: 'Mountain View, USA',  category: 'Technology' },
  { id: '3670308b-60a0-4500-9d70-2299f4e4f496', name: 'Apple',         website: 'apple.com',          location: 'Cupertino, USA',      category: 'Technology' },
  { id: 'efb05981-1fbe-4766-b9d9-f2099b6c0eb3', name: 'Microsoft',     website: 'microsoft.com',      location: 'Redmond, USA',        category: 'Technology' },
  { id: '15144c75-a0ce-4d27-9230-ab857f41cb89', name: 'Amazon',        website: 'amazon.com',          location: 'Seattle, USA',        category: 'E-Commerce' },
  { id: '07c53c58-0c3a-4532-9934-9ef3c870fe21', name: 'Meta',          website: 'meta.com',            location: 'Menlo Park, USA',     category: 'Social Media' },
  { id: '899b28cf-14b7-441b-bb5c-71eb5c2c5936', name: 'Tesla',         website: 'tesla.com',           location: 'Austin, USA',         category: 'Automotive' },
  { id: '6db5b5a9-a562-43a5-b404-7e59a34d723b', name: 'SpaceX',        website: 'spacex.com',          location: 'Hawthorne, USA',      category: 'Aerospace' },
  { id: '2a74b1f8-5b5d-424c-a576-953f98f53d4c', name: 'Stripe',        website: 'stripe.com',          location: 'San Francisco, USA',  category: 'FinTech' },
  { id: 'd3a27732-7919-435a-9f8b-f52ca134e7a3', name: 'Netflix',       website: 'netflix.com',         location: 'Los Gatos, USA',      category: 'Entertainment' },
  { id: '13069281-53dc-4c51-88aa-08dcde7aa8c4', name: 'Spotify',       website: 'spotify.com',         location: 'Stockholm, Sweden',   category: 'Music' },
  { id: '812407a7-bd6b-43b4-9ea9-1f74c34d09f6', name: 'Salesforce',    website: 'salesforce.com',      location: 'San Francisco, USA',  category: 'CRM' },
  { id: '8aa68a46-fd19-4774-b103-c4a5b57f1c46', name: 'Atlassian',     website: 'atlassian.com',       location: 'Sydney, Australia',   category: 'Software' },
  { id: 'a1d8f45f-2950-4dd1-930b-0ef6768d89bd', name: 'Airbnb',        website: 'airbnb.com',          location: 'San Francisco, USA',  category: 'Travel' },
  { id: 'f9fa313a-e704-4af8-8a22-35d1e667f238', name: 'Uber',          website: 'uber.com',            location: 'San Francisco, USA',  category: 'Transport' },
  { id: '7bfe6841-a53e-4dce-9766-7d66ca659071', name: 'Twilio',        website: 'twilio.com',          location: 'San Francisco, USA',  category: 'Cloud Comm' },
];

const ROW2: Company[] = [
  { id: '7cc4d375-a959-4358-b93b-2b48a5041f8e', name: 'ByteDance',     website: 'bytedance.com',       location: 'Beijing, China',      category: 'Social Media' },
  { id: '332d7d19-e8d6-42a1-80ce-8d36d1e3f273', name: 'LinkedIn',      website: 'linkedin.com',        location: 'Sunnyvale, USA',      category: 'Professional' },
  { id: 'b379f3ca-5479-4b98-ae6b-c937ff82fa0b', name: 'JPMorgan',      website: 'jpmorgan.com',        location: 'New York, USA',       category: 'Finance' },
  { id: '5339e9a5-857f-42cf-81a9-b1ed3f6a16ad', name: 'Goldman Sachs', website: 'goldmansachs.com',    location: 'New York, USA',       category: 'Finance' },
  { id: '9effb2aa-f2a4-449f-a7ca-2845e2b37657', name: 'Deloitte',      website: 'deloitte.com',        location: 'London, UK',          category: 'Consulting' },
  { id: '591cb4e4-d45b-4e92-a543-9b70ae7c71a2', name: 'Accenture',     website: 'accenture.com',       location: 'Dublin, Ireland',     category: 'Consulting' },
  { id: 'c325600d-c408-43ce-98d1-70b272d0b311', name: 'IBM',           website: 'ibm.com',             location: 'Armonk, USA',         category: 'Technology' },
  { id: 'e418e60e-08b0-47d2-9fdc-ce68c25a5d5c', name: 'Oracle',        website: 'oracle.com',          location: 'Austin, USA',         category: 'Database' },
  { id: 'ed77c35a-ea76-4cc2-87dc-006d4f0b9176', name: 'SAP',           website: 'sap.com',             location: 'Walldorf, Germany',   category: 'ERP' },
  { id: '1e81f5ff-ace0-4d10-91f6-d0da0dfca7f4', name: 'Shopify',       website: 'shopify.com',         location: 'Ottawa, Canada',      category: 'E-Commerce' },
  { id: '1513425e-f363-4d9a-b17d-b896a58e166e', name: 'Grab',          website: 'grab.com',            location: 'Singapore',           category: 'Super App' },
  { id: 'c222acc8-cdb9-409a-9076-95f7e57c1abe', name: 'Zoom',          website: 'zoom.us',             location: 'San Jose, USA',       category: 'Communication' },
  { id: '2e953f2a-cb91-4d6a-8ac6-702ff87d10a2', name: 'Palantir',      website: 'palantir.com',        location: 'Denver, USA',         category: 'Analytics' },
  { id: 'd9a6c8cd-6c62-4840-b350-1674a2893b13', name: 'Mercado Libre', website: 'mercadolibre.com',    location: 'Buenos Aires, AR',    category: 'E-Commerce' },
  { id: 'f6af1744-a972-4f9f-a759-3837efe5b6e4', name: 'Twitter / X',   website: 'x.com',               location: 'San Francisco, USA',  category: 'Social Media' },
];

function logoUrl(website: string) {
  return `https://www.google.com/s2/favicons?domain=${website}&sz=128`;
}

function autoLogoUrl(name: string) {
  const encoded = encodeURIComponent(name.slice(0, 2).toUpperCase());
  return `https://ui-avatars.com/api/?name=${encoded}&size=64&background=6366f1&color=ffffff&bold=true&format=svg`;
}

function CompanyChip({ company }: { company: Company }) {
  const [imgError, setImgError] = React.useState(false);

  return (
    <Link
      to={`/jobs?search=${encodeURIComponent(company.name)}`}
      className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-sm hover:border-primary/40 hover:shadow-md transition-all duration-150 group shrink-0 min-w-[180px] sm:min-w-[200px]"
    >
      <div className="h-9 w-9 rounded-lg overflow-hidden bg-muted flex items-center justify-center shrink-0">
        {!imgError ? (
          <img
            src={logoUrl(company.website)}
            alt={company.name}
            width="36"
            height="36"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-contain bg-white p-1.5"
            onError={() => setImgError(true)}
          />
        ) : (
          <span className="text-sm font-bold text-muted-foreground">{company.name.charAt(0).toUpperCase()}</span>
        )}
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors truncate">{company.name}</p>
        <p className="text-xs text-muted-foreground truncate">{company.location}</p>
      </div>
      <span className="ml-auto shrink-0 text-xs font-medium bg-primary/10 text-primary rounded-full px-2 py-0.5 hidden md:block">
        {company.category}
      </span>
    </Link>
  );
}

export default function BrowseCompanies() {
  return (
    <section className="py-14 border-y border-border bg-muted/30 overflow-hidden">
      <div className="mx-auto max-w-5xl px-4 md:px-6 mb-8">
        <div className="flex items-center justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary mb-3">
              <Building2 className="h-3.5 w-3.5" /> 5,000+ Companies & Jobs Listed
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-balance">Browse Companies Hiring Now</h2>
            <p className="text-sm text-muted-foreground mt-1">Thousands of openings across top global employers</p>
          </div>
          <Link
            to="/jobs"
            className="text-sm font-medium text-primary hover:text-primary/80 transition-colors hidden md:block"
          >
            View all jobs →
          </Link>
        </div>
      </div>

      <div className="space-y-4">
        <InfiniteMarquee direction="left" speed={38} gap={16}>
          {ROW1.map(c => <CompanyChip key={c.id} company={c} />)}
        </InfiniteMarquee>
        <InfiniteMarquee direction="right" speed={30} gap={16}>
          {ROW2.map(c => <CompanyChip key={c.id} company={c} />)}
        </InfiniteMarquee>
      </div>
    </section>
  );
}
