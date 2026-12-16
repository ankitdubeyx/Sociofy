import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { createBlog, listBlogs, type BlogInput } from "@/lib/blogs";

export async function GET(request: NextRequest) {
  const scope = request.nextUrl.searchParams.get("scope");
  if (scope === "admin") {
    const authed = await isAdminAuthenticated();
    if (!authed) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }
    const posts = await listBlogs({ includeDrafts: true });
    return NextResponse.json({ ok: true, posts });
  }

  const limitParam = Number(request.nextUrl.searchParams.get("limit"));
  const limit = Number.isFinite(limitParam) && limitParam > 0 ? limitParam : undefined;
  const posts = await listBlogs({ includeDrafts: false, limit });
  return NextResponse.json({ ok: true, posts });
}

export async function POST(request: NextRequest) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<BlogInput>;

    if (!body.title || body.title.trim().length < 3) {
      return NextResponse.json(
        { ok: false, error: "Please enter a blog title (at least 3 characters)." },
        { status: 400 }
      );
    }
    if (!body.excerpt || body.excerpt.trim().length < 10) {
      return NextResponse.json(
        { ok: false, error: "Please write a short summary (at least 10 characters)." },
        { status: 400 }
      );
    }
    if (!body.content || body.content.replace(/<[^>]+>/g, "").trim().length < 20) {
      return NextResponse.json(
        { ok: false, error: "Please write the blog content (at least 20 characters)." },
        { status: 400 }
      );
    }

    const post = await createBlog({
      title: body.title,
      slug: body.slug,
      excerpt: body.excerpt,
      content: body.content,
      coverImage: body.coverImage,
      category: body.category,
      author: body.author,
      status: body.status === "published" ? "published" : "draft",
    });

    revalidatePath("/");
    revalidatePath("/blog");
    revalidatePath(`/blog/${post.slug}`);

    return NextResponse.json({ ok: true, post }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save blog post.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
