"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, useScroll, useSpring } from "framer-motion";
import { Menu, Monitor, Moon, Sun } from "lucide-react";
import { TopNav, TopNavItem } from "@astryxdesign/core/TopNav";
import { Button } from "@astryxdesign/core/Button";
import { Drawer, DrawerHeader } from "@astryxdesign/core/Drawer";
import { HStack, Layout, LayoutContent, VStack } from "@astryxdesign/core/Layout";
import { Icon } from "@astryxdesign/core/Icon";
import { Link } from "@astryxdesign/core/Link";
import { Divider } from "@astryxdesign/core/Divider";
import { Text } from "@astryxdesign/core/Text";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { useSiteContext, type ThemePreference } from "@/components/AstryxProvider";
import { siteConfig } from "@/lib/siteConfig";
import { BrandLogo } from "@/components/BrandLogo";

export function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const resolveHref = (hash: string) => (isHome ? hash : `/${hash}`);

  const [mounted, setMounted] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("#home");
  const { themePreference, setThemePreference, cycleThemePreference } = useSiteContext();

  useEffect(() => {
    setMounted(true);
  }, []);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 32, restDelta: 0.001 });

  useEffect(() => {
    const ids = siteConfig.navigation.map((n) => n.href.replace("#", ""));
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (!elements.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(`#${visible[0].target.id}`);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.25, 0.5] }
    );

    elements.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const ThemeIcon =
    themePreference === "light" ? Sun : themePreference === "dark" ? Moon : Monitor;
  const themeLabel =
    themePreference === "light"
      ? "Theme: Light (click to switch)"
      : themePreference === "dark"
      ? "Theme: Dark (click to switch)"
      : "Theme: Device (click to switch)";

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--color-border)] bg-[var(--color-background-body)]/95 backdrop-blur-md">
      <Layout contentWidth={1320} height="auto" padding={2}>
        <TopNav
          label="Primary navigation"
          heading={
            <Link href={resolveHref("#home")} label="Sociofy home">
              <BrandLogo />
            </Link>
          }
          centerContent={
            <HStack gap={1} vAlign="center" className="hidden lg:flex">
              {siteConfig.navigation.map((item) => (
                <TopNavItem
                  key={item.href}
                  label={item.label}
                  href={resolveHref(item.href)}
                  isSelected={
                    item.href === "#blogs" && pathname.startsWith("/blog")
                      ? true
                      : isHome && activeSection === item.href
                  }
                />
              ))}
            </HStack>
          }
          endContent={
            <HStack gap={2} vAlign="center">
              <Button
                label={themeLabel}
                tooltip={themeLabel}
                isIconOnly
                variant="ghost"
                size="md"
                icon={<Icon icon={ThemeIcon} size="sm" color="secondary" />}
                onClick={cycleThemePreference}
              />
              <HStack className="hidden sm:flex">
                <Button label="Get Started" variant="primary" size="md" href={resolveHref("#contact")} />
              </HStack>
              <HStack className="lg:hidden">
                <Button
                  label="Open navigation menu"
                  isIconOnly
                  variant="secondary"
                  size="md"
                  icon={<Icon icon={Menu} size="sm" />}
                  onClick={() => setDrawerOpen(true)}
                />
              </HStack>
            </HStack>
          }
        />
      </Layout>

      {/* Smooth scroll progress indicator along header base */}
      <motion.div
        style={{ scaleX, transformOrigin: "0% 50%" }}
        className="h-[2px] w-full bg-[var(--color-accent)]"
        aria-hidden="true"
      />

      {mounted && (
        <Drawer
          isOpen={drawerOpen}
          onOpenChange={setDrawerOpen}
          label="Mobile navigation"
          side="end"
        >
          <Layout
            header={<DrawerHeader title="Sociofy" onOpenChange={setDrawerOpen} />}
            content={
              <LayoutContent padding={4}>
                <VStack gap={5} justify="between" height="100%">
                  <VStack gap={1}>
                    {siteConfig.navigation.map((item) => (
                      <TopNavItem
                        key={item.href}
                        label={item.label}
                        href={resolveHref(item.href)}
                        size="lg"
                        isSelected={
                          item.href === "#blogs" && pathname.startsWith("/blog")
                            ? true
                            : isHome && activeSection === item.href
                        }
                        onClick={() => setDrawerOpen(false)}
                      />
                    ))}
                  </VStack>

                  <VStack gap={4}>
                    <Divider />
                    <VStack gap={2}>
                      <Text type="supporting" weight="medium" color="secondary">
                        Appearance
                      </Text>
                      <SegmentedControl
                        label="Color mode"
                        layout="fill"
                        size="sm"
                        value={themePreference}
                        onChange={(val) => setThemePreference(val as ThemePreference)}
                      >
                        <SegmentedControlItem value="system" label="Device" />
                        <SegmentedControlItem value="light" label="Light" />
                        <SegmentedControlItem value="dark" label="Dark" />
                      </SegmentedControl>
                    </VStack>
                    <Button
                      label="Get Started"
                      variant="primary"
                      size="lg"
                      width="100%"
                      href={resolveHref("#contact")}
                      onClick={() => setDrawerOpen(false)}
                    />
                    <Text type="supporting" color="secondary" hasTabularNumbers>
                      {siteConfig.contact.phoneFormatted}
                    </Text>
                  </VStack>
                </VStack>
              </LayoutContent>
            }
          />
        </Drawer>
      )}
    </header>
  );
}
