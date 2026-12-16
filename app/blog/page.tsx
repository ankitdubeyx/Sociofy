import type { Metadata } from "next";
import { Layout, LayoutContent } from "@astryxdesign/core/Layout";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FloatingActions } from "@/components/Extras";
import { BlogArchiveClient } from "@/components/BlogArchiveClient";
import { listBlogs } from "@/lib/blogs";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Blogs | Sociofy Social Media Marketing Insights",
  description:
    "Weekly articles and playbooks on social media growth, content strategy, Meta performance ads, and brand building by Sociofy.Online.",
};

export default async function BlogArchivePage() {
  const posts = await listBlogs({ includeDrafts: false });

  return (
    <Layout
      height="auto"
      content={
        <LayoutContent role="main" padding={0}>
          <Header />
          <BlogArchiveClient posts={posts} />
          <Footer />
          <FloatingActions />
        </LayoutContent>
      }
    />
  );
}
