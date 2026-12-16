"use client";

import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { Layout, HStack, VStack } from "@astryxdesign/core/Layout";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Text } from "@astryxdesign/core/Text";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { siteConfig } from "@/lib/siteConfig";

export function ServicesMarquee() {
  const [paused, setPaused] = useState(false);
  const labels = siteConfig.services.items.map((item) => item.title);

  return (
    <section
      aria-label="Sociofy core capabilities"
      className="border-b border-[var(--color-border)] bg-[var(--color-background-body)] py-3"
    >
      <Layout contentWidth={1320} height="auto">
        <VStack paddingInline={5}>
          <HStack gap={3} vAlign="center">
            <Button
              label={paused ? "Resume services marquee" : "Pause services marquee"}
              isIconOnly
              size="sm"
              variant="secondary"
              icon={<Icon icon={paused ? Play : Pause} size="xsm" />}
              onClick={() => setPaused((p) => !p)}
            />

            <HStack className="marquee-wrapper min-w-0 flex-1 overflow-hidden">
              <HStack gap={8} vAlign="center" className={`marquee-track ${paused ? "is-paused" : ""}`}>
                {[0, 1].map((dup) => (
                  <HStack key={dup} gap={6} vAlign="center" aria-hidden={dup === 1}>
                    {labels.map((title) => (
                      <HStack key={`${dup}-${title}`} gap={2} vAlign="center">
                        <StatusDot variant="accent" label={title} />
                        <Text type="supporting" weight="medium" color="secondary" textWrap="nowrap">
                          {title}
                        </Text>
                      </HStack>
                    ))}
                  </HStack>
                ))}
              </HStack>
            </HStack>
          </HStack>
        </VStack>
      </Layout>
    </section>
  );
}
