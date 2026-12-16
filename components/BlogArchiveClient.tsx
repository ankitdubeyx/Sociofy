"use client";

import { useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Layout, HStack, VStack } from "@astryxdesign/core/Layout";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { Heading, Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { TextInput } from "@astryxdesign/core/TextInput";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { BlogPostCard } from "@/components/BlogPostCard";
import type { BlogPost } from "@/lib/blogTypes";

export function BlogArchiveClient({ posts }: { posts: BlogPost[] }) {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [search, setSearch] = useState("");

  const categories = useMemo(() => {
    const set = new Set(posts.map((p) => p.category));
    return ["all", ...Array.from(set)];
  }, [posts]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesCategory =
        selectedCategory === "all" || post.category === selectedCategory;
      const matchesQuery =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [posts, selectedCategory, search]);

  return (
    <section className="min-h-[65vh] bg-[var(--color-background-surface)] py-14 sm:py-16 lg:py-20">
      <Layout contentWidth={1320} height="auto">
        <VStack gap={8} paddingInline={5}>
          <HStack justify="between" vAlign="end" wrap="wrap" gap={4}>
            <VStack gap={3}>
              <HStack>
                <Button
                  label="Back to Home"
                  variant="ghost"
                  size="sm"
                  href="/"
                  icon={<Icon icon={ArrowLeft} size="xsm" color="inherit" />}
                />
              </HStack>
              <Heading level={1} type="display-1">
                Sociofy Blogs
              </Heading>
              <Text type="large" color="secondary">
                Practical playbooks on reels, content systems, performance ads, and brand growth.
              </Text>
            </VStack>

            <VStack width={280}>
              <TextInput
                label="Search articles"
                htmlName="blogSearch"
                type="search"
                placeholder="Search by topic or keyword…"
                value={search}
                onChange={setSearch}
              />
            </VStack>
          </HStack>

          {categories.length > 2 && (
            <HStack wrap="wrap">
              <SegmentedControl
                label="Filter articles by category"
                value={selectedCategory}
                onChange={setSelectedCategory}
                size="md"
              >
                {categories.map((cat) => (
                  <SegmentedControlItem
                    key={cat}
                    value={cat}
                    label={cat === "all" ? `All (${posts.length})` : cat}
                  />
                ))}
              </SegmentedControl>
            </HStack>
          )}

          {filtered.length > 0 ? (
            <Grid columns={{ minWidth: 280, max: 3 }} gap={5}>
              {filtered.map((post, index) => (
                <BlogPostCard key={post.id} post={post} index={index} />
              ))}
            </Grid>
          ) : (
            <Card padding={6}>
              <VStack gap={3} align="start">
                <Heading level={3}>No matching articles found</Heading>
                <Text type="body" color="secondary">
                  Try clearing your search filter or check back soon for new weekly articles.
                </Text>
                {(selectedCategory !== "all" || search) && (
                  <Button
                    label="Show All Articles"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setSelectedCategory("all");
                      setSearch("");
                    }}
                  />
                )}
              </VStack>
            </Card>
          )}
        </VStack>
      </Layout>
    </section>
  );
}
