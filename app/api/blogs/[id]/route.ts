import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { deleteBlog, getBlogById, updateBlog, type BlogInput } from "@/lib/blogs";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const before = await getBlogById(id);
    if (!before) {
      return NextResponse.json({ ok: false, error: "Blog post not found." }, { status: 404 });
    }

    const body = (await request.json()) as Partial<BlogInput>;
    if (body.title !== undefined && body.title.trim().length < 3) {
      return NextResponse.json(
        { ok: false, error: "Title must be at least 3 characters." },
        { status: 400 }
      );
    }
    if (body.excerpt !== undefined && body.excerpt.trim().length < 10) {
      return NextResponse.json(
        { ok: false, error: "Summary must be at least 10 characters." },
        { status: 400 }
      );
    }
    if (
      body.content !== undefined &&
      body.content.replace(/<[^>]+>/g, "").trim().length < 20
    ) {
      return NextResponse.json(
        { ok: false, error: "Blog content must be at least 20 characters." },
        { status: 400 }
      );
    }

    const post = await updateBlog(id, body);

    revalidatePath("/");
    revalidatePath("/blog");
    revalidatePath(`/blog/${before.slug}`);
    revalidatePath(`/blog/${post.slug}`);

    return NextResponse.json({ ok: true, post });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not update blog post.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const { deletedSlug } = await deleteBlog(id);

    revalidatePath("/");
    revalidatePath("/blog");
    if (deletedSlug) {
      revalidatePath(`/blog/${deletedSlug}`);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not delete blog post.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
