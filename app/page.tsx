import { Layout, LayoutContent } from "@astryxdesign/core/Layout";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { ServicesMarquee } from "@/components/ServicesMarquee";
import { AboutSection } from "@/components/AboutSection";
import { ServicesSection } from "@/components/ServicesSection";
import { InstaFeedsSection } from "@/components/InstaFeedsSection";
import { BlogsSection } from "@/components/BlogsSection";
import { QuoteBanner } from "@/components/QuoteBanner";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";
import { CookieBanner, FloatingActions } from "@/components/Extras";
import { getInstagramPosts } from "@/lib/instagram";
import { listBlogs } from "@/lib/blogs";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [{ posts, isLive }, blogPosts] = await Promise.all([
    getInstagramPosts(),
    listBlogs({ includeDrafts: false, limit: 3 }),
  ]);

  return (
    <Layout
      height="auto"
      content={
        <LayoutContent role="main" padding={0}>
          <AnnouncementBar />
          <Header />
          <Hero />
          <ServicesMarquee />
          <AboutSection />
          <ServicesSection />
          <InstaFeedsSection initialPosts={posts} initialIsLive={isLive} />
          <BlogsSection posts={blogPosts} />
          <QuoteBanner />
          <TestimonialsSection />
          <ContactSection />
          <Footer />
          <CookieBanner />
          <FloatingActions />
        </LayoutContent>
      }
    />
  );
}
