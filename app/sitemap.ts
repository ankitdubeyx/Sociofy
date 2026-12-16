import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/siteConfig";
import { listBlogs } from "@/lib/blogs";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const blogs = await listBlogs({ includeDrafts: false });

  return [
    {
      url: siteConfig.brand.domain,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteConfig.brand.domain}/blog`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...blogs.map((post) => ({
      url: `${siteConfig.brand.domain}/blog/${post.slug}`,
      lastModified: new Date(post.updatedAt || post.createdAt),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
