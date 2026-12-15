import { supabase } from '@/db/supabase';
import { BlogPost, Profile } from '@/types/types';

export interface BlogPostWithAuthor extends BlogPost {
  author: {
    full_name: string | null;
    avatar_url: string | null;
  } | null;
}

/**
 * Get all published blog posts (for public view)
 */
export async function getPublishedBlogPosts(page = 1, limit = 10, category?: string, search?: string) {
  let query = supabase
    .from('blog_posts')
    .select('id, title, slug, excerpt, featured_image, category, created_at, publish_date, meta_title, meta_description, author_id, status, author:profiles!author_id(full_name, avatar_url)', { count: 'exact' })
    .eq('status', 'published')
    .or('publish_date.is.null,publish_date.lte.now()')
    .order('publish_date', { ascending: false, nullsFirst: false });

  if (category) {
    query = query.eq('category', category);
  }
  
  if (search) {
    query = query.or(`title.ilike.%${search}%,content.ilike.%${search}%`);
  }

  const from = (page - 1) * limit;
  const to = from + limit - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;
  return { posts: data as unknown as BlogPostWithAuthor[], count: count || 0 };
}

/**
 * Get a single published blog post by slug
 */
export async function getBlogPostBySlug(slug: string) {
  const { data, error } = await supabase
    .from('blog_posts')
    .select('*, author:profiles!author_id(full_name, avatar_url)')
    .eq('slug', slug)
    .eq('status', 'published')
    .or('publish_date.is.null,publish_date.lte.now()')
    .single();

  if (error) throw error;
  return data as BlogPostWithAuthor;
}

/**
 * Admin: Get all blog posts (published, draft, scheduled)
 */
export async function getAdminBlogPosts(page = 1, limit = 20, status?: string) {
  let query = supabase
    .from('blog_posts')
    .select('id, title, slug, excerpt, featured_image, category, created_at, publish_date, meta_title, meta_description, author_id, status, author:profiles!author_id(full_name, avatar_url)', { count: 'exact' })
    .order('created_at', { ascending: false });

  if (status) {
    query = query.eq('status', status);
  }

  const from = (page - 1) * limit;
  const to = from + limit - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;
  return { posts: data as unknown as BlogPostWithAuthor[], count: count || 0 };
}

/**
 * Admin: Get blog post by ID
 */
export async function getAdminBlogPostById(id: string) {
  const { data, error } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data as BlogPost;
}

/**
 * Admin: Create a new blog post
 */
export async function createBlogPost(post: Partial<BlogPost>) {
  const { data, error } = await supabase
    .from('blog_posts')
    .insert([post])
    .select()
    .single();

  if (error) throw error;
  return data as BlogPost;
}

/**
 * Admin: Update an existing blog post
 */
export async function updateBlogPost(id: string, post: Partial<BlogPost>) {
  const { data, error } = await supabase
    .from('blog_posts')
    .update(post)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data as BlogPost;
}

/**
 * Admin: Delete a blog post
 */
export async function deleteBlogPost(id: string) {
  const { error } = await supabase
    .from('blog_posts')
    .delete()
    .eq('id', id);

  if (error) throw error;
  return true;
}

/**
 * Get unique blog categories
 */
export async function getBlogCategories() {
  const { data, error } = await supabase
    .from('blog_posts')
    .select('category')
    .eq('status', 'published')
    .not('category', 'is', null);

  if (error) throw error;
  
  // Extract unique categories
  const categories = Array.from(new Set(data.map(d => d.category as string).filter(Boolean)));
  return categories;
}
