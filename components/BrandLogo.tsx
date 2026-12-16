"use client";

import Image from "next/image";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Text } from "@astryxdesign/core/Text";
import { useSiteContext } from "@/components/AstryxProvider";
import { siteConfig } from "@/lib/siteConfig";

interface BrandLogoProps {
  showFullBadge?: boolean;
}

export function BrandLogo({ showFullBadge = false }: BrandLogoProps) {
  const { resolvedMode } = useSiteContext();
  const isDark = resolvedMode === "dark";

  if (showFullBadge) {
    return (
      <HStack gap={3} vAlign="center">
        <Image
          src={siteConfig.brand.fullLogoPath}
          alt="Sociofy — Ideas, Content, Growth — A Digital Marketing Agency"
          width={72}
          height={72}
          className={`h-[72px] w-[72px] object-contain ${
            isDark ? "rounded-xl bg-white p-1" : ""
          }`}
        />
        <VStack gap={0.5}>
          <Text type="large" weight="semibold" color="primary">
            {siteConfig.brand.legalName}
          </Text>
          <Text type="supporting" color="secondary">
            Ideas | Content | Growth
          </Text>
        </VStack>
      </HStack>
    );
  }

  return (
    <HStack gap={2} vAlign="center">
      <Image
        src={siteConfig.brand.logoPath}
        alt="Sociofy logo"
        width={26}
        height={44}
        priority
        className={`h-10 w-auto object-contain ${
          isDark ? "rounded-lg bg-white px-1.5 py-0.5" : ""
        }`}
      />
      <Text type="large" weight="semibold" color="primary">
        {siteConfig.brand.name}
      </Text>
    </HStack>
  );
}
