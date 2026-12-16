"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Instagram } from "lucide-react";
import { Layout, VStack, HStack } from "@astryxdesign/core/Layout";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { Heading, Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Divider } from "@astryxdesign/core/Divider";
import { siteConfig, type InstaFeedItem } from "@/lib/siteConfig";

interface InstaFeedsSectionProps {
  initialPosts?: readonly InstaFeedItem[];
  initialIsLive?: boolean;
}

export function InstaFeedsSection({
  initialPosts = siteConfig.instaFeeds.posts,
  initialIsLive = false,
}: InstaFeedsSectionProps) {
  const [posts, setPosts] = useState<readonly InstaFeedItem[]>(initialPosts.slice(0, 6));
  const [isLive, setIsLive] = useState(initialIsLive);
  const [mounted, setMounted] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    setMounted(true);
    let cancelled = false;
    fetch("/api/instagram")
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: { ok?: boolean; isLive?: boolean; posts?: InstaFeedItem[] } | null
        ) => {
          if (cancelled || !data?.ok || !Array.isArray(data.posts) || data.posts.length === 0) {
            return;
          }
          setPosts(data.posts.slice(0, 6));
          setIsLive(Boolean(data.isLive));
        }
      )
      .catch(() => {
        // Keep server-rendered state
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section
      id="insights"
      className="border-t border-[var(--color-border)] bg-[var(--color-background-body)] py-16 sm:py-20 lg:py-24"
    >
      <Layout contentWidth={1320} height="auto">
        <VStack gap={8} paddingInline={5}>
          <HStack justify="between" vAlign="end" wrap="wrap" gap={4}>
            <VStack gap={2}>
              <Heading level={2} type="display-2">
                {siteConfig.instaFeeds.heading}
              </Heading>
              <Text type="large" color="secondary">
                {siteConfig.instaFeeds.subheading}
              </Text>
            </VStack>

            <Button
              label={siteConfig.instaFeeds.followCtaLabel}
              variant="primary"
              size="md"
              href={siteConfig.instaFeeds.followUrl}
              target="_blank"
              rel="noopener noreferrer"
              icon={<Icon icon={Instagram} size="sm" color="inherit" />}
            />
          </HStack>

          {isLive ? (
            <Grid columns={{ minWidth: 260, max: 3 }} gap={5}>
              {posts.map((post, index) => {
                const imageSrc = post.image || "/images/insta-1.jpg";
                const isExternal = imageSrc.startsWith("http");

                return (
                  <motion.div
                    key={post.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.25) }}
                    className="flex h-full transition-transform duration-200 hover:-translate-y-1"
                  >
                    <Card padding={0} elevation="low">
                      <VStack gap={0} height="100%" justify="between">
                        <VStack gap={0}>
                          <AspectRatio ratio={1}>
                            <Image
                              src={imageSrc}
                              alt={post.alt}
                              fill
                              unoptimized={isExternal}
                              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                              className="object-cover"
                              loading="lazy"
                            />
                          </AspectRatio>

                          <VStack gap={2} padding={5}>
                            <Text
                              as="p"
                              type="body"
                              color="primary"
                              textWrap="pretty"
                              className="line-clamp-4"
                            >
                              {post.caption}
                            </Text>
                          </VStack>
                        </VStack>

                        <VStack paddingInline={5} paddingBlockEnd={5}>
                          <Divider />
                          <HStack paddingBlockStart={3} justify="start">
                            <Button
                              label="View on Instagram"
                              variant="secondary"
                              size="sm"
                              href={post.permalink}
                              target="_blank"
                              rel="noopener noreferrer"
                              icon={<Icon icon={Instagram} size="xsm" color="inherit" />}
                              endContent={<Icon icon={ArrowUpRight} size="xsm" color="inherit" />}
                            />
                          </HStack>
                        </VStack>
                      </VStack>
                    </Card>
                  </motion.div>
                );
              })}
            </Grid>
          ) : (
            <Card padding={0} elevation="low">
              <VStack gap={0} className="overflow-hidden rounded-xl bg-white">
                {mounted ? (
                  <iframe
                    title="Sociofy.Online live Instagram posts"
                    src="https://www.instagram.com/sociofy.online/embed"
                    className="h-[440px] w-full border-0 sm:h-[700px] lg:h-[1070px]"
                    loading="eager"
                    scrolling="no"
                  />
                ) : (
                  <VStack padding={8} align="center">
                    <Text type="body" color="secondary">
                      Loading live posts from @sociofy.online…
                    </Text>
                  </VStack>
                )}
              </VStack>
            </Card>
          )}
        </VStack>
      </Layout>
    </section>
  );
}
