import { NextResponse } from "next/server";
import { getInstagramPosts } from "@/lib/instagram";

export const revalidate = 300;

export async function GET() {
  const result = await getInstagramPosts();
  return NextResponse.json({
    ok: true,
    isLive: result.isLive,
    source: result.source,
    posts: result.posts,
  });
}
