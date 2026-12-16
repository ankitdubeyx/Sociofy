export type BlogStatus = "draft" | "published";

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  coverImage: string;
  category: string;
  author: string;
  readTimeMinutes: number;
  status: BlogStatus;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BlogInput {
  title: string;
  slug?: string;
  excerpt: string;
  content: string;
  coverImage?: string;
  category?: string;
  author?: string;
  status: BlogStatus;
}

export const BLOG_CATEGORIES = [
  "Digital Growth",
  "Content Strategy",
  "Performance Marketing",
  "Brand Strategy",
  "Influencer Marketing",
  "SEO & Web",
] as const;
