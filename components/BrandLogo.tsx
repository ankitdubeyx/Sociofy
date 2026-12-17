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
          src={isDark ? siteConfig.brand.fullLogoDarkPath : siteConfig.brand.fullLogoPath}
          alt="Sociofy — Ideas, Content, Growth — A Digital Marketing Agency"
          width={40}
          height={72}
          className="h-[72px] w-auto object-contain"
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
        src={isDark ? siteConfig.brand.logoDarkPath : siteConfig.brand.logoPath}
        alt="Sociofy logo"
        width={24}
        height={44}
        priority
        className="h-11 w-auto object-contain"
      />
      <Text type="large" weight="semibold" color="primary">
        {siteConfig.brand.name}
      </Text>
    </HStack>
  );
}
