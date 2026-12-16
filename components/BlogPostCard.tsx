"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Clock } from "lucide-react";
import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Divider } from "@astryxdesign/core/Divider";
import { Icon } from "@astryxdesign/core/Icon";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Heading, Text } from "@astryxdesign/core/Text";
import type { BlogPost } from "@/lib/blogTypes";

function formatBlogDate(iso: string | null): string {
  if (!iso) return "";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function BlogPostCard({
  post,
  index = 0,
}: {
  post: BlogPost;
  index?: number;
}) {
  const prefersReducedMotion = useReducedMotion();
  const isExternal = post.coverImage.startsWith("http");
  const dateLabel = formatBlogDate(post.publishedAt || post.createdAt);

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.06, 0.24) }}
      className="flex h-full transition-transform duration-200 hover:-translate-y-1"
    >
      <Card padding={0} elevation="low">
        <VStack gap={0} height="100%" justify="between">
          <VStack gap={0}>
            <AspectRatio ratio={16 / 10}>
              <Image
                src={post.coverImage || "/images/about-studio.jpg"}
                alt={post.title}
                fill
                unoptimized={isExternal}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover"
                loading="lazy"
              />
            </AspectRatio>

            <VStack gap={3} padding={5}>
              <HStack justify="between" vAlign="center" gap={2} wrap="wrap">
                <Badge variant="pink" label={post.category} />
                <HStack gap={1.5} vAlign="center">
                  <Icon icon={Clock} size="xsm" color="secondary" />
                  <Text type="supporting" color="secondary" hasTabularNumbers>
                    {post.readTimeMinutes} min read
                  </Text>
                </HStack>
              </HStack>

              <Heading level={3} textWrap="balance">
                {post.title}
              </Heading>

              <Text
                as="p"
                type="supporting"
                color="secondary"
                textWrap="pretty"
                className="line-clamp-3"
              >
                {post.excerpt}
              </Text>
            </VStack>
          </VStack>

          <VStack paddingInline={5} paddingBlockEnd={5}>
            <Divider />
            <HStack paddingBlockStart={3} justify="between" vAlign="center" gap={2}>
              <Text type="supporting" color="secondary">
                {dateLabel}
              </Text>
              <Button
                label="Read Article"
                variant="secondary"
                size="sm"
                href={`/blog/${post.slug}`}
                endContent={<Icon icon={ArrowRight} size="xsm" color="inherit" />}
              />
            </HStack>
          </VStack>
        </VStack>
      </Card>
    </motion.div>
  );
}
