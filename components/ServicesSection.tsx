"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Clapperboard,
  Compass,
  Mail,
  MessageSquarePlus,
  Phone,
  SearchCheck,
  Share2,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { Layout, VStack, HStack } from "@astryxdesign/core/Layout";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { Heading, Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Badge } from "@astryxdesign/core/Badge";
import { Divider } from "@astryxdesign/core/Divider";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { siteConfig, type ServiceItem } from "@/lib/siteConfig";
import { useSiteContext } from "@/components/AstryxProvider";

const ICON_MAP = {
  Share2,
  Clapperboard,
  TrendingUp,
  SearchCheck,
  Users,
  Compass,
  Sparkles,
} as const;

const SERVICE_ICON_COLORS = [
  "pink",
  "green",
  "blue",
  "teal",
  "orange",
  "purple",
] as const;

type ServiceCategory = "all" | "growth" | "creative" | "web";

const SERVICE_CATEGORY_MAP: Record<string, Exclude<ServiceCategory, "all">> = {
  "social-media-marketing": "growth",
  "performance-marketing": "growth",
  "influencer-marketing": "growth",
  "content-marketing": "creative",
  "brand-strategy-consulting": "creative",
  "other-services": "creative",
  "seo-web-optimization": "web",
};

export function ServicesSection() {
  const [category, setCategory] = useState<ServiceCategory>("all");
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const { selectServiceAndScroll } = useSiteContext();

  const items = siteConfig.services.items;
  const flagship = items[0];
  const FlagshipIcon = ICON_MAP[flagship.iconName];

  const filteredItems =
    category === "all"
      ? items.slice(1)
      : items.filter((item) => SERVICE_CATEGORY_MAP[item.id] === category);

  const isFlagshipSelected = highlightedId === flagship.id;

  return (
    <section
      id="services"
      className="border-t border-[var(--color-border)] bg-[var(--color-background-surface)] py-16 sm:py-20 lg:py-24"
    >
      <Layout contentWidth={1320} height="auto">
        <VStack gap={8} paddingInline={5}>
          <HStack justify="between" vAlign="end" wrap="wrap" gap={4}>
            <VStack gap={2}>
              <Heading level={2} type="display-2">
                {siteConfig.services.heading}
              </Heading>
              <Text type="large" color="secondary">
                {siteConfig.services.subheading}
              </Text>
            </VStack>

            <HStack gap={3} vAlign="center" wrap="wrap">
              <SegmentedControl
                label="Filter services by discipline"
                value={category}
                onChange={(val) => setCategory(val as ServiceCategory)}
                size="md"
              >
                <SegmentedControlItem value="all" label="All (7)" />
                <SegmentedControlItem value="growth" label="Growth & Ads" />
                <SegmentedControlItem value="creative" label="Creative & Brand" />
                <SegmentedControlItem value="web" label="SEO & Web" />
              </SegmentedControl>

              <Button
                label="Discuss a custom plan"
                variant="secondary"
                size="md"
                href="#contact"
              />
            </HStack>
          </HStack>

          {/* Flagship feature card shown prominently in the "All" view */}
          {category === "all" && (
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="transition-transform duration-200 hover:-translate-y-1"
            >
              <Card padding={6} elevation="low">
                <VStack
                  gap={4}
                  className={
                    isFlagshipSelected
                      ? "rounded-lg ring-2 ring-[var(--color-text-accent)] ring-offset-8 ring-offset-[var(--color-background-body)]"
                      : undefined
                  }
                >
                  <HStack justify="between" vAlign="center" wrap="wrap" gap={6}>
                    <VStack gap={4} maxWidth={760}>
                      <HStack gap={3} vAlign="center" wrap="wrap">
                        <Icon icon={FlagshipIcon} size="md" color="accent" />
                        <Heading level={3} type="display-3">
                          {flagship.title}
                        </Heading>
                        <Badge variant="pink" label="Flagship" />
                      </HStack>

                      <Text as="p" type="large" color="secondary" textWrap="pretty">
                        {flagship.description}
                      </Text>

                      <HStack gap={2} wrap="wrap">
                        <Badge variant="neutral" label="Social Media" />
                        <Badge variant="neutral" label="Content Strategy" />
                        <Badge variant="neutral" label="Meta Ads" />
                        <Badge variant="neutral" label="ORM" />
                        <Badge variant="neutral" label="Influencer Marketing" />
                      </HStack>
                    </VStack>

                    <HStack gap={3} wrap="wrap">
                      <Button
                        label="Select in Form"
                        variant="secondary"
                        size="lg"
                        icon={<Icon icon={MessageSquarePlus} size="sm" color="inherit" />}
                        onClick={() => {
                          setHighlightedId(flagship.id);
                          selectServiceAndScroll(flagship.title);
                        }}
                      />
                      <Button
                        label={flagship.ctaLabel}
                        variant="primary"
                        size="lg"
                        href={flagship.href}
                        icon={<Icon icon={Mail} size="sm" color="inherit" />}
                        endContent={<Icon icon={ArrowUpRight} size="sm" color="inherit" />}
                      />
                    </HStack>
                  </HStack>
                </VStack>
              </Card>
            </motion.div>
          )}

          {/* Clean 3x2 grid on All view, or filtered cards */}
          <Grid columns={{ minWidth: 280, max: 3 }} gap={5}>
            {filteredItems.map((service: ServiceItem, index: number) => {
              const ServiceIcon = ICON_MAP[service.iconName];
              const isPhone = service.actionType === "phone";
              const serviceIndex = items.findIndex((item) => item.id === service.id) + 1;
              const iconColor = SERVICE_ICON_COLORS[index % SERVICE_ICON_COLORS.length];
              const isSelected = highlightedId === service.id;

              return (
                <motion.div
                  key={service.id}
                  layout={!prefersReducedMotion}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.25) }}
                  className="flex h-full transition-transform duration-200 hover:-translate-y-1"
                >
                  <Card padding={6} elevation="low">
                    <VStack
                      gap={5}
                      justify="between"
                      height="100%"
                      className={
                        isSelected
                          ? "rounded-lg ring-2 ring-[var(--color-text-accent)] ring-offset-8 ring-offset-[var(--color-background-body)]"
                          : undefined
                      }
                    >
                      <VStack gap={3}>
                        <HStack justify="between" vAlign="center">
                          <Icon icon={ServiceIcon} size="md" color={iconColor} />
                          <Text type="supporting" color="secondary" hasTabularNumbers>
                            0{serviceIndex}
                          </Text>
                        </HStack>

                        <Heading level={3}>{service.title}</Heading>

                        <Text as="p" type="body" color="secondary" textWrap="pretty">
                          {service.description}
                        </Text>
                      </VStack>

                      <VStack gap={4}>
                        <Divider />
                        <HStack justify="between" vAlign="center" wrap="wrap" gap={2}>
                          <Button
                            label={
                              isPhone
                                ? `Call ${siteConfig.contact.phoneDisplay}`
                                : service.ctaLabel
                            }
                            variant="secondary"
                            size="sm"
                            href={service.href}
                            icon={
                              <Icon
                                icon={isPhone ? Phone : Mail}
                                size="xsm"
                                color="inherit"
                              />
                            }
                            endContent={
                              <Icon icon={ArrowUpRight} size="xsm" color="inherit" />
                            }
                          />

                          <Button
                            label={isSelected ? "Selected" : "Enquire"}
                            variant={isSelected ? "primary" : "ghost"}
                            size="sm"
                            onClick={() => {
                              setHighlightedId(service.id);
                              selectServiceAndScroll(service.title);
                            }}
                          />
                        </HStack>
                      </VStack>
                    </VStack>
                  </Card>
                </motion.div>
              );
            })}
          </Grid>
        </VStack>
      </Layout>
    </section>
  );
}
