"use client";

import { useEffect, useState } from "react";
import { ArrowUp, MessageCircle } from "lucide-react";
import { HStack, Layout, VStack } from "@astryxdesign/core/Layout";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { siteConfig } from "@/lib/siteConfig";

const COOKIE_STORAGE_KEY = "sociofy_cookie_consent_v1";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(COOKIE_STORAGE_KEY);
      if (!saved) setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  function acceptCookies() {
    try {
      window.localStorage.setItem(COOKIE_STORAGE_KEY, "accepted");
    } catch {
      // Ignore storage failures in private browsing
    }
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <aside
      role="dialog"
      aria-label="Cookie consent"
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-[var(--color-border)] bg-[var(--color-background-body)] py-3 shadow-lg"
    >
      <Layout contentWidth={1320} height="auto">
        <VStack paddingInline={5}>
          <HStack justify="between" vAlign="center" gap={4} wrap="wrap">
            <Text type="supporting" color="secondary" textWrap="pretty">
              {siteConfig.cookieConsent.message}
            </Text>
            <HStack justify="end" width="100%">
              <Button
                label={siteConfig.cookieConsent.acceptLabel}
                variant="primary"
                size="sm"
                onClick={acceptCookies}
              />
            </HStack>
          </HStack>
        </VStack>
      </Layout>
    </aside>
  );
}

export function FloatingActions() {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowTop(window.scrollY > 420);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <aside aria-label="Quick actions" className="fixed bottom-16 right-5 z-40 sm:bottom-16">
      <VStack gap={3} hAlign="end">
        {showTop && (
          <Button
            label="Back to top"
            isIconOnly
            variant="secondary"
            size="md"
            elevation="high"
            icon={<Icon icon={ArrowUp} size="sm" color="primary" />}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          />
        )}

        <Button
          label="WhatsApp"
          variant="primary"
          size="md"
          elevation="high"
          href={siteConfig.contact.whatsappPrefilledUrl}
          target="_blank"
          rel="noopener noreferrer"
          icon={<Icon icon={MessageCircle} size="sm" color="inherit" />}
        />
      </VStack>
    </aside>
  );
}
