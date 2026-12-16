"use client";

import { ArrowRight, BookOpen } from "lucide-react";
import { Layout, HStack, VStack } from "@astryxdesign/core/Layout";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { Heading, Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { BlogPostCard } from "@/components/BlogPostCard";
import type { BlogPost } from "@/lib/blogTypes";

export function BlogsSection({ posts }: { posts: BlogPost[] }) {
  return (
    <section
      id="blogs"
      className="border-t border-[var(--color-border)] bg-[var(--color-background-surface)] py-16 sm:py-20 lg:py-24"
    >
      <Layout contentWidth={1320} height="auto">
        <VStack gap={8} paddingInline={5}>
          <HStack justify="between" vAlign="end" wrap="wrap" gap={4}>
            <VStack gap={2}>
              <Heading level={2} type="display-2">
                Sociofy Blogs
              </Heading>
              <Text type="large" color="secondary">
                Weekly playbooks, growth notes, and marketing insights from our team.
              </Text>
            </VStack>

            <Button
              label="View All Articles"
              variant="secondary"
              size="md"
              href="/blog"
              icon={<Icon icon={BookOpen} size="sm" color="inherit" />}
              endContent={<Icon icon={ArrowRight} size="sm" color="inherit" />}
            />
          </HStack>

          {posts.length > 0 ? (
            <Grid columns={{ minWidth: 280, max: 3 }} gap={5}>
              {posts.map((post, index) => (
                <BlogPostCard key={post.id} post={post} index={index} />
              ))}
            </Grid>
          ) : (
            <Card padding={6}>
              <VStack gap={3} align="start">
                <Heading level={3}>Fresh articles coming soon</Heading>
                <Text type="body" color="secondary">
                  Our weekly social media and growth playbooks will appear here once published.
                </Text>
              </VStack>
            </Card>
          )}
        </VStack>
      </Layout>
    </section>
  );
}
