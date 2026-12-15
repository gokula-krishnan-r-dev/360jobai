export const DUMMY_JOBS = [
  { id: 'job-1', slug: 'senior-react-developer-dummy', title: 'Senior React Developer', location: 'Remote, India', salary_min: 1500000, salary_max: 2500000, category: 'Engineering' },
  { id: 'job-2', slug: 'product-manager-dummy', title: 'Product Manager', location: 'Bengaluru, India', salary_min: 1800000, salary_max: 2800000, category: 'Product' },
  { id: 'job-3', slug: 'ui-ux-designer-dummy', title: 'UI/UX Designer', location: 'Mumbai, India', salary_min: 1200000, salary_max: 2000000, category: 'Design' },
  { id: 'job-4', slug: 'devops-engineer-dummy', title: 'DevOps Engineer', location: 'Pune, India', salary_min: 1600000, salary_max: 3000000, category: 'Engineering' },
];

export const DUMMY_COMPANY_PROFILES: Record<string, any> = {
  'google': {
    id: 'dummy-1',
    slug: 'google',
    employer_id: 'dummy-employer-1',
    logo_url: 'https://logo.clearbit.com/google.com',
    banner_url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&q=80',
    tagline: 'Organizing the world’s information.',
    description: 'Google is an American multinational technology company that focuses on search engine technology, online advertising, cloud computing, computer software, quantum computing, e-commerce, artificial intelligence, and consumer electronics.',
    industry: 'Technology',
    location: 'Mountain View, USA',
    employee_count: 156000,
    founded_year: 1998,
    website: 'https://google.com',
    profiles: { company_name: 'Google' }
  },
  'flipkart': {
    id: 'dummy-2',
    slug: 'flipkart',
    employer_id: 'dummy-employer-2',
    logo_url: 'https://logo.clearbit.com/flipkart.com',
    banner_url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&q=80',
    tagline: 'India’s biggest online store.',
    description: 'Flipkart is an Indian e-commerce company, headquartered in Bangalore, Karnataka, India, and incorporated in Singapore as a private limited company.',
    industry: 'E-commerce',
    location: 'Bengaluru, India',
    employee_count: 30000,
    founded_year: 2007,
    website: 'https://flipkart.com',
    profiles: { company_name: 'Flipkart' }
  },
  'tcs': {
    id: 'dummy-3',
    slug: 'tcs',
    employer_id: 'dummy-employer-3',
    logo_url: 'https://logo.clearbit.com/tcs.com',
    banner_url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80',
    tagline: 'Building on belief.',
    description: 'Tata Consultancy Services is an Indian multinational information technology services and consulting company headquartered in Mumbai.',
    industry: 'IT Services',
    location: 'Mumbai, India',
    employee_count: 600000,
    founded_year: 1968,
    website: 'https://tcs.com',
    profiles: { company_name: 'Tata Consultancy Services' }
  },
  'zomato': {
    id: 'dummy-4',
    slug: 'zomato',
    employer_id: 'dummy-employer-4',
    logo_url: 'https://logo.clearbit.com/zomato.com',
    banner_url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80',
    tagline: 'Never have a bad meal.',
    description: 'Zomato is an Indian multinational restaurant aggregator and food delivery company.',
    industry: 'Food Tech',
    location: 'Gurugram, India',
    employee_count: 5000,
    founded_year: 2008,
    website: 'https://zomato.com',
    profiles: { company_name: 'Zomato' }
  }
};
