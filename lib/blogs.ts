import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  BLOG_CATEGORIES,
  type BlogInput,
  type BlogPost,
  type BlogStatus,
} from "@/lib/blogTypes";

export { BLOG_CATEGORIES, type BlogInput, type BlogPost, type BlogStatus };

interface SupabaseBlogRow {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  cover_image: string | null;
  category: string;
  author: string;
  read_time_minutes: number;
  status: BlogStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

const LOCAL_DATA_PATH = path.join(process.cwd(), "data", "blogs.json");

export function getBlogStorageInfo(): {
  mode: "supabase" | "local";
  writable: boolean;
  bucket: string;
} {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (url && serviceKey) {
    return { mode: "supabase", writable: true, bucket: "blog-images" };
  }
  const isReadOnlyHost = Boolean(process.env.VERCEL || process.env.NETLIFY);
  return { mode: "local", writable: !isReadOnlyHost, bucket: "local" };
}

function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function mapSupabaseRow(row: SupabaseBlogRow): BlogPost {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    content: row.content,
    coverImage: row.cover_image || "/images/about-studio.jpg",
    category: row.category || "Content Strategy",
    author: row.author || "Sociofy Team",
    readTimeMinutes: row.read_time_minutes || 3,
    status: row.status,
    publishedAt: row.published_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function slugifyTitle(text: string): string {
  const base = text
    .toLowerCase()
    .trim()
    .replace(/['’"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
  return base || `post-${Date.now()}`;
}

export function estimateReadTime(html: string): number {
  const plain = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const words = plain ? plain.split(" ").length : 0;
  return Math.max(1, Math.round(words / 200));
}

const ALLOWED_TAGS = new Set([
  "p",
  "br",
  "h2",
  "h3",
  "h4",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "ul",
  "ol",
  "li",
  "blockquote",
  "hr",
  "a",
  "img",
]);

export function sanitizeBlogHtml(raw: string): string {
  if (!raw || typeof raw !== "string") return "";

  let cleaned = raw
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "")
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "");

  // Normalize div wrappers from contentEditable into <p>
  cleaned = cleaned
    .replace(/<div(\s[^>]*)?>/gi, "<p>")
    .replace(/<\/div>/gi, "</p>");

  // Keep only safe tags and safe href on <a>
  cleaned = cleaned.replace(/<\/?([a-zA-Z0-9]+)(\s[^>]*)?>/g, (full, tagName, attrs = "") => {
    const tag = String(tagName).toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) return "";
    if (full.startsWith("</")) return `</${tag}>`;
    if (tag === "br" || tag === "hr") return `<${tag} />`;
    if (tag === "a") {
      const hrefMatch = String(attrs).match(/href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const rawHref = (hrefMatch?.[1] || hrefMatch?.[2] || hrefMatch?.[3] || "").trim();
      const safeHref =
        rawHref.startsWith("https://") ||
        rawHref.startsWith("http://") ||
        rawHref.startsWith("mailto:") ||
        rawHref.startsWith("/")
          ? rawHref
          : "";
      if (!safeHref) return `<a href="#">`;
      return `<a href="${safeHref.replace(/"/g, "&quot;")}" target="_blank" rel="noopener noreferrer">`;
    }
    if (tag === "img") {
      const srcMatch = String(attrs).match(/src\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const altMatch = String(attrs).match(/alt\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const rawSrc = (srcMatch?.[1] || srcMatch?.[2] || srcMatch?.[3] || "").trim();
      const rawAlt = (altMatch?.[1] || altMatch?.[2] || altMatch?.[3] || "").trim();
      const safeSrc =
        rawSrc.startsWith("https://") ||
        rawSrc.startsWith("http://") ||
        rawSrc.startsWith("/")
          ? rawSrc
          : "";
      if (!safeSrc) return "";
      const escapedAlt = rawAlt.replace(/"/g, "&quot;");
      return `<img src="${safeSrc.replace(/"/g, "&quot;")}" alt="${escapedAlt}" loading="lazy" />`;
    }
    return `<${tag}>`;
  });

  cleaned = cleaned.trim();
  if (cleaned && !cleaned.includes("<")) {
    cleaned = cleaned
      .split(/\n{2,}/)
      .map((para) => `<p>${para.trim()}</p>`)
      .join("");
  }
  return cleaned;
}

async function readLocalBlogs(): Promise<BlogPost[]> {
  try {
    const raw = await fs.readFile(LOCAL_DATA_PATH, "utf8");
    const parsed = JSON.parse(raw) as BlogPost[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeLocalBlogs(posts: BlogPost[]): Promise<void> {
  await fs.mkdir(path.dirname(LOCAL_DATA_PATH), { recursive: true });
  await fs.writeFile(LOCAL_DATA_PATH, JSON.stringify(posts, null, 2) + "\n", "utf8");
}

function sortPostsNewestFirst(posts: BlogPost[]): BlogPost[] {
  return [...posts].sort((a, b) => {
    const timeA = Date.parse(a.publishedAt || a.createdAt || "") || 0;
    const timeB = Date.parse(b.publishedAt || b.createdAt || "") || 0;
    return timeB - timeA;
  });
}

async function ensureUniqueSlug(
  desiredSlug: string,
  excludeId?: string
): Promise<string> {
  const base = slugifyTitle(desiredSlug);
  const existing = await listBlogs({ includeDrafts: true });
  const taken = new Set(
    existing.filter((p) => p.id !== excludeId).map((p) => p.slug)
  );
  if (!taken.has(base)) return base;
  let counter = 2;
  while (taken.has(`${base}-${counter}`)) {
    counter += 1;
  }
  return `${base}-${counter}`;
}

export async function listBlogs(options?: {
  includeDrafts?: boolean;
  limit?: number;
}): Promise<BlogPost[]> {
  const includeDrafts = Boolean(options?.includeDrafts);
  const supabase = getSupabaseAdmin();

  if (supabase) {
    let query = supabase
      .from("blogs")
      .select("*")
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false });

    if (!includeDrafts) {
      query = query.eq("status", "published");
    }
    if (options?.limit) {
      query = query.limit(options.limit);
    }

    const { data, error } = await query;
    if (!error && Array.isArray(data)) {
      return data.map((row) => mapSupabaseRow(row as SupabaseBlogRow));
    }
  }

  const allLocal = sortPostsNewestFirst(await readLocalBlogs());
  const filtered = includeDrafts
    ? allLocal
    : allLocal.filter((post) => post.status === "published");
  return options?.limit ? filtered.slice(0, options.limit) : filtered;
}

export async function getBlogBySlug(
  slug: string,
  options?: { includeDrafts?: boolean }
): Promise<BlogPost | null> {
  const includeDrafts = Boolean(options?.includeDrafts);
  const supabase = getSupabaseAdmin();

  if (supabase) {
    let query = supabase.from("blogs").select("*").eq("slug", slug).limit(1);
    if (!includeDrafts) {
      query = query.eq("status", "published");
    }
    const { data, error } = await query;
    if (!error && Array.isArray(data) && data[0]) {
      return mapSupabaseRow(data[0] as SupabaseBlogRow);
    }
  }

  const allLocal = await readLocalBlogs();
  const match = allLocal.find(
    (post) => post.slug === slug && (includeDrafts || post.status === "published")
  );
  return match || null;
}

export async function getBlogById(id: string): Promise<BlogPost | null> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase.from("blogs").select("*").eq("id", id).limit(1);
    if (!error && Array.isArray(data) && data[0]) {
      return mapSupabaseRow(data[0] as SupabaseBlogRow);
    }
  }
  const allLocal = await readLocalBlogs();
  return allLocal.find((post) => post.id === id) || null;
}

export async function createBlog(input: BlogInput): Promise<BlogPost> {
  const storage = getBlogStorageInfo();
  if (!storage.writable) {
    throw new Error(
      "Cannot save posts on this host without Supabase configured. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in environment variables."
    );
  }

  const now = new Date().toISOString();
  const cleanHtml = sanitizeBlogHtml(input.content);
  const slug = await ensureUniqueSlug(input.slug || input.title);
  const readTimeMinutes = estimateReadTime(cleanHtml);
  const publishedAt = input.status === "published" ? now : null;
  const coverImage = input.coverImage?.trim() || "/images/about-studio.jpg";
  const category = input.category?.trim() || "Digital Growth";
  const author = input.author?.trim() || "Sociofy Team";

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from("blogs")
      .insert({
        slug,
        title: input.title.trim(),
        excerpt: input.excerpt.trim(),
        content: cleanHtml,
        cover_image: coverImage,
        category,
        author,
        read_time_minutes: readTimeMinutes,
        status: input.status,
        published_at: publishedAt,
      })
      .select()
      .single();

    if (error || !data) {
      throw new Error(error?.message || "Failed to save blog post to Supabase.");
    }
    return mapSupabaseRow(data as SupabaseBlogRow);
  }

  const existing = await readLocalBlogs();
  const created: BlogPost = {
    id: crypto.randomUUID(),
    slug,
    title: input.title.trim(),
    excerpt: input.excerpt.trim(),
    content: cleanHtml,
    coverImage,
    category,
    author,
    readTimeMinutes,
    status: input.status,
    publishedAt,
    createdAt: now,
    updatedAt: now,
  };
  await writeLocalBlogs([created, ...existing]);
  return created;
}

export async function updateBlog(id: string, input: Partial<BlogInput>): Promise<BlogPost> {
  const storage = getBlogStorageInfo();
  if (!storage.writable) {
    throw new Error(
      "Cannot update posts on this host without Supabase configured. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in environment variables."
    );
  }

  const current = await getBlogById(id);
  if (!current) {
    throw new Error("Blog post not found.");
  }

  const now = new Date().toISOString();
  const nextTitle = input.title !== undefined ? input.title.trim() : current.title;
  const nextSlug =
    input.slug !== undefined && input.slug.trim()
      ? await ensureUniqueSlug(input.slug, id)
      : current.slug;
  const nextContent =
    input.content !== undefined ? sanitizeBlogHtml(input.content) : current.content;
  const nextStatus: BlogStatus = input.status ?? current.status;
  const nextPublishedAt =
    nextStatus === "published" ? current.publishedAt || now : current.publishedAt;
  const nextReadTime = estimateReadTime(nextContent);

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from("blogs")
      .update({
        title: nextTitle,
        slug: nextSlug,
        excerpt: input.excerpt !== undefined ? input.excerpt.trim() : current.excerpt,
        content: nextContent,
        cover_image:
          input.coverImage !== undefined
            ? input.coverImage.trim() || "/images/about-studio.jpg"
            : current.coverImage,
        category: input.category !== undefined ? input.category.trim() : current.category,
        author: input.author !== undefined ? input.author.trim() : current.author,
        read_time_minutes: nextReadTime,
        status: nextStatus,
        published_at: nextPublishedAt,
        updated_at: now,
      })
      .eq("id", id)
      .select()
      .single();

    if (error || !data) {
      throw new Error(error?.message || "Failed to update blog post in Supabase.");
    }
    return mapSupabaseRow(data as SupabaseBlogRow);
  }

  const all = await readLocalBlogs();
  const updated: BlogPost = {
    ...current,
    title: nextTitle,
    slug: nextSlug,
    excerpt: input.excerpt !== undefined ? input.excerpt.trim() : current.excerpt,
    content: nextContent,
    coverImage:
      input.coverImage !== undefined
        ? input.coverImage.trim() || "/images/about-studio.jpg"
        : current.coverImage,
    category: input.category !== undefined ? input.category.trim() : current.category,
    author: input.author !== undefined ? input.author.trim() : current.author,
    readTimeMinutes: nextReadTime,
    status: nextStatus,
    publishedAt: nextPublishedAt,
    updatedAt: now,
  };
  await writeLocalBlogs(all.map((item) => (item.id === id ? updated : item)));
  return updated;
}

export async function deleteBlog(id: string): Promise<{ deletedSlug: string | null }> {
  const storage = getBlogStorageInfo();
  if (!storage.writable) {
    throw new Error(
      "Cannot delete posts on this host without Supabase configured."
    );
  }

  const current = await getBlogById(id);
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { error } = await supabase.from("blogs").delete().eq("id", id);
    if (error) {
      throw new Error(error.message);
    }
    return { deletedSlug: current?.slug || null };
  }

  const all = await readLocalBlogs();
  await writeLocalBlogs(all.filter((item) => item.id !== id));
  return { deletedSlug: current?.slug || null };
}

export async function uploadBlogCoverImage(file: File): Promise<string> {
  const storage = getBlogStorageInfo();
  if (!storage.writable) {
    throw new Error(
      "Cannot upload images on this host without Supabase configured."
    );
  }

  const extMap: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
    "image/avif": "avif",
  };
  const ext = extMap[file.type];
  if (!ext) {
    throw new Error("Unsupported image format. Please upload JPG, PNG, WebP, or AVIF.");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image must be smaller than 5 MB.");
  }

  const fileName = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { error } = await supabase.storage
      .from("blog-images")
      .upload(fileName, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (error) {
      throw new Error(error.message || "Supabase image upload failed.");
    }

    const { data } = supabase.storage.from("blog-images").getPublicUrl(fileName);
    return data.publicUrl;
  }

  const localDir = path.join(process.cwd(), "public", "uploads", "blogs");
  await fs.mkdir(localDir, { recursive: true });
  await fs.writeFile(path.join(localDir, fileName), buffer);
  return `/uploads/blogs/${fileName}`;
}
