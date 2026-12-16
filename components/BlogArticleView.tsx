"use client";

import Image from "next/image";
import { ArrowLeft, Calendar, Clock, MessageCircle, User } from "lucide-react";
import { Layout, LayoutContent, HStack, VStack } from "@astryxdesign/core/Layout";
import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Divider } from "@astryxdesign/core/Divider";
import { Icon } from "@astryxdesign/core/Icon";
import { Heading, Text } from "@astryxdesign/core/Text";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FloatingActions } from "@/components/Extras";
import type { BlogPost } from "@/lib/blogTypes";
import { siteConfig } from "@/lib/siteConfig";

export function BlogArticleView({
  post,
  safeHtml,
}: {
  post: BlogPost;
  safeHtml: string;
}) {
  const dateLabel = new Date(post.publishedAt || post.createdAt).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const isExternalCover = post.coverImage.startsWith("http");

  return (
    <Layout
      height="auto"
      content={
        <LayoutContent role="main" padding={0}>
          <Header />

          <article className="bg-[var(--color-background-body)] py-12 sm:py-16 lg:py-20">
            <Layout contentWidth={880} height="auto">
              <VStack gap={6} paddingInline={5}>
                <HStack>
                  <Button
                    label="All Blog Articles"
                    variant="ghost"
                    size="sm"
                    href="/blog"
                    icon={<Icon icon={ArrowLeft} size="xsm" color="inherit" />}
                  />
                </HStack>

                <VStack gap={4}>
                  <HStack gap={3} vAlign="center" wrap="wrap">
                    <Badge variant="pink" label={post.category} />
                    <HStack gap={1.5} vAlign="center">
                      <Icon icon={Calendar} size="xsm" color="secondary" />
                      <Text type="supporting" color="secondary">
                        {dateLabel}
                      </Text>
                    </HStack>
                    <HStack gap={1.5} vAlign="center">
                      <Icon icon={Clock} size="xsm" color="secondary" />
                      <Text type="supporting" color="secondary" hasTabularNumbers>
                        {post.readTimeMinutes} min read
                      </Text>
                    </HStack>
                    <HStack gap={1.5} vAlign="center">
                      <Icon icon={User} size="xsm" color="secondary" />
                      <Text type="supporting" color="secondary">
                        {post.author}
                      </Text>
                    </HStack>
                  </HStack>

                  <Heading level={1} type="display-1" textWrap="balance">
                    {post.title}
                  </Heading>

                  <Text as="p" type="large" color="secondary" textWrap="pretty">
                    {post.excerpt}
                  </Text>
                </VStack>

                <AspectRatio ratio={16 / 9}>
                  <Image
                    src={post.coverImage || "/images/about-studio.jpg"}
                    alt={post.title}
                    fill
                    unoptimized={isExternalCover}
                    sizes="(max-width: 900px) 100vw, 880px"
                    className="rounded-xl border border-[var(--color-border)] object-cover"
                    priority
                  />
                </AspectRatio>

                <Divider />

                <VStack paddingBlockStart={2}>
                  <section
                    aria-label="Article content"
                    className="sociofy-prose"
                    dangerouslySetInnerHTML={{ __html: safeHtml }}
                  />
                </VStack>

                <Divider />

                <Card padding={6}>
                  <HStack justify="between" vAlign="center" wrap="wrap" gap={5}>
                    <VStack gap={1}>
                      <Text type="supporting" weight="medium" color="accent">
                        Ready to Grow?
                      </Text>
                      <Heading level={3} textWrap="balance">
                        Want Sociofy to build a social strategy like this for your brand?
                      </Heading>
                    </VStack>

                    <HStack gap={3} wrap="wrap">
                      <Button
                        label="Chat on WhatsApp"
                        variant="primary"
                        size="md"
                        href={siteConfig.contact.whatsappPrefilledUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        icon={<Icon icon={MessageCircle} size="sm" color="inherit" />}
                      />
                      <Button
                        label="Contact Us"
                        variant="secondary"
                        size="md"
                        href="/#contact"
                      />
                    </HStack>
                  </HStack>
                </Card>
              </VStack>
            </Layout>
          </article>

          <Footer />
          <FloatingActions />
        </LayoutContent>
      }
    />
  );
}
