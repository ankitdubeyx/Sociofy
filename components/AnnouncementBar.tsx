"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CheckCircle2, Mail, MessageCircle, Sparkles } from "lucide-react";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Heading, Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Badge } from "@astryxdesign/core/Badge";
import { Divider } from "@astryxdesign/core/Divider";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { BrandLogo } from "@/components/BrandLogo";
import { siteConfig } from "@/lib/siteConfig";

const STORAGE_KEY = "sociofy_offer_popup_dismissed_v1";

const OFFER_HIGHLIGHTS = [
  "Free 1-on-1 social media & content audit",
  "30-day Reels & campaign roadmap tailored to your brand",
  "Launch pricing for first-time retainers",
];

export function AnnouncementBar() {
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [showContactOptions, setShowContactOptions] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    setMounted(true);

    try {
      const dismissed = window.sessionStorage.getItem(STORAGE_KEY);
      if (dismissed) return;
    } catch {
      // Ignore storage access errors in private contexts
    }

    const timer = window.setTimeout(() => {
      // Frame the top of the site behind the translucent popup instead of a restored scroll position
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      setIsOpen(true);
    }, 350);

    return () => window.clearTimeout(timer);
  }, []);

  function dismissToWebsite() {
    setIsOpen(false);
    setShowContactOptions(false);
    try {
      window.sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore storage errors
    }
    if (window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname);
    }
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  }

  if (!mounted) return null;

  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) dismissToWebsite();
      }}
      width={480}
      purpose="info"
    >
      <VStack gap={4}>
        <DialogHeader
          title={
            <HStack gap={2} vAlign="center">
              <Icon icon={Sparkles} size="sm" color="pink" />
              <Text type="body" weight="semibold" color="primary">
                Sociofy Offer
              </Text>
            </HStack>
          }
          onOpenChange={(open) => {
            if (!open) dismissToWebsite();
          }}
          hasDivider
        />

        <AnimatePresence mode="wait">
          {!showContactOptions ? (
            <motion.div
              key="offer-intro"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <VStack gap={4}>
                <VStack gap={3}>
                  <HStack justify="between" vAlign="center">
                    <BrandLogo />
                    <Badge variant="pink" label="Limited Offer" />
                  </HStack>

                  <Heading level={3} type="display-3" textWrap="balance">
                    {siteConfig.announcement.message}
                  </Heading>

                  <Text as="p" type="body" color="secondary" textWrap="pretty">
                    Explore what we’re offering new partner brands this month—from reels production to full-funnel ad growth.
                  </Text>
                </VStack>

                <Divider />

                <HStack justify="end" gap={3} wrap="wrap">
                  <Button
                    label="Close"
                    variant="secondary"
                    size="md"
                    onClick={dismissToWebsite}
                  />
                  <Button
                    label={siteConfig.announcement.ctaLabel}
                    variant="primary"
                    size="md"
                    onClick={() => setShowContactOptions(true)}
                    endContent={<Icon icon={ArrowRight} size="sm" color="inherit" />}
                  />
                </HStack>
              </VStack>
            </motion.div>
          ) : (
            <motion.div
              key="offer-details"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <VStack gap={4}>
                <VStack gap={3}>
                  <Badge variant="pink" label="What’s Included" />
                  <Heading level={3} textWrap="balance">
                    Claim Your Free Brand Growth Walkthrough
                  </Heading>

                  <VStack gap={2}>
                    {OFFER_HIGHLIGHTS.map((item) => (
                      <HStack key={item} gap={2} vAlign="start">
                        <Icon icon={CheckCircle2} size="sm" color="pink" />
                        <Text type="supporting" color="secondary">
                          {item}
                        </Text>
                      </HStack>
                    ))}
                  </VStack>
                </VStack>

                <Divider />

                <VStack gap={3}>
                  <Text type="supporting" weight="semibold" color="primary">
                    Ready to connect with Sociofy?
                  </Text>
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
                      label="Email Us"
                      variant="secondary"
                      size="md"
                      href={`mailto:${siteConfig.contact.email}?subject=${encodeURIComponent(
                        "New Offer Inquiry"
                      )}`}
                      icon={<Icon icon={Mail} size="sm" color="inherit" />}
                    />
                    <Button
                      label="Go to Website"
                      variant="ghost"
                      size="md"
                      onClick={dismissToWebsite}
                    />
                  </HStack>
                </VStack>
              </VStack>
            </motion.div>
          )}
        </AnimatePresence>
      </VStack>
    </Dialog>
  );
}
