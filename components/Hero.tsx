"use client";

import { motion } from "framer-motion";
import { ArrowDownRight, MessageCircle } from "lucide-react";
import { Layout, VStack, HStack } from "@astryxdesign/core/Layout";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading, Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { siteConfig } from "@/lib/siteConfig";
import { HairlineSociofy } from "@/components/HairlineSociofy";

export function Hero() {
  return (
    <section
      id="home"
      className="border-b border-[var(--color-border)] bg-[var(--color-background-surface)] py-12 sm:py-16 lg:py-20"
    >
      <Layout contentWidth={1320} height="auto">
        <VStack paddingInline={5}>
          <Grid columns={{ minWidth: 280, max: 2 }} gap={8} align="center">
            <motion.div
              initial={{ opacity: 1, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <VStack gap={5}>
                <Text type="body" weight="semibold" color="accent">
                  {siteConfig.hero.subtext}
                </Text>

                <Heading level={1} type="display-1" textWrap="balance">
                  {siteConfig.hero.headline}
                </Heading>

                <Text type="large" color="secondary" textWrap="pretty">
                  {siteConfig.hero.supportingCopy}
                </Text>

                <HStack gap={3} wrap="wrap">
                  <Button
                    label={siteConfig.hero.primaryCtaLabel}
                    variant="primary"
                    size="lg"
                    href={siteConfig.contact.whatsappPrefilledUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    icon={<Icon icon={MessageCircle} size="sm" color="inherit" />}
                  />
                  <Button
                    label={siteConfig.hero.secondaryCtaLabel}
                    variant="secondary"
                    size="lg"
                    href="#about"
                    endContent={<Icon icon={ArrowDownRight} size="sm" color="inherit" />}
                  />
                </HStack>
              </VStack>
            </motion.div>

            <motion.div
              initial={{ opacity: 1, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            >
              <HairlineSociofy />
            </motion.div>
          </Grid>
        </VStack>
      </Layout>
    </section>
  );
}
