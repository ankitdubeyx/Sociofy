"use client";

import { useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { Facebook, Instagram, Linkedin } from "lucide-react";
import { Layout, VStack, HStack } from "@astryxdesign/core/Layout";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading, Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Link } from "@astryxdesign/core/Link";
import { Divider } from "@astryxdesign/core/Divider";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Banner } from "@astryxdesign/core/Banner";
import { siteConfig } from "@/lib/siteConfig";
import { BrandLogo } from "@/components/BrandLogo";
import { TurnstileWidget, isTurnstileEnabled } from "@/components/TurnstileWidget";

export function Footer() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const resolveHref = (hash: string) => (isHome ? hash : `/${hash}`);

  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);

  const year = new Date().getFullYear();

  async function handleSubscribe(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isTurnstileEnabled() && !turnstileToken) {
      setStatus("error");
      setMessage("Please complete the human verification check first.");
      return;
    }

    setStatus("submitting");
    setMessage("");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, turnstileToken }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setStatus("error");
        setMessage(data.error || "Unable to subscribe right now.");
        return;
      }
      setStatus("success");
      setMessage(data.message || "Subscribed.");
      setEmail("");
      setTurnstileToken("");
      setTurnstileResetKey((k) => k + 1);
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  }

  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-background-body)] py-14 sm:py-16">
      <Layout contentWidth={1320} height="auto">
        <VStack gap={8} paddingInline={5}>
          <Grid columns={{ minWidth: 210, max: 4 }} gap={8}>
            <VStack gap={4}>
              <Link href={resolveHref("#home")} label="Sociofy home">
                <BrandLogo showFullBadge />
              </Link>
              <Text type="supporting" color="secondary" textWrap="pretty">
                {siteConfig.footer.tagline}
              </Text>
              <HStack gap={2}>
                <Button
                  label="Sociofy on Facebook"
                  isIconOnly
                  variant="secondary"
                  size="sm"
                  href={siteConfig.socials.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  icon={<Icon icon={Facebook} size="sm" color="secondary" />}
                />
                <Button
                  label="Sociofy on Instagram"
                  isIconOnly
                  variant="secondary"
                  size="sm"
                  href={siteConfig.socials.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  icon={<Icon icon={Instagram} size="sm" color="secondary" />}
                />
                <Button
                  label="Sociofy on LinkedIn"
                  isIconOnly
                  variant="secondary"
                  size="sm"
                  href={siteConfig.socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  icon={<Icon icon={Linkedin} size="sm" color="secondary" />}
                />
              </HStack>
            </VStack>

            <VStack gap={3}>
              <Heading level={3}>Quick Links</Heading>
              <VStack gap={2}>
                {siteConfig.navigation.map((item) => (
                  <Link key={item.href} href={resolveHref(item.href)} color="secondary">
                    {item.label}
                  </Link>
                ))}
                <Link href="/blog" color="secondary">
                  All Blog Articles
                </Link>
                <Link href="/admin" color="secondary">
                  Writer Portal
                </Link>
              </VStack>
            </VStack>

            <VStack gap={3}>
              <Heading level={3}>Contact</Heading>
              <VStack gap={2}>
                <Text type="supporting" color="secondary">
                  Thana Chowk, NH-33, Ormanjhi, Jharkhand, India
                </Text>
                <Link href={siteConfig.contact.phoneHref} color="secondary">
                  <Text hasTabularNumbers>{siteConfig.contact.phoneFormatted}</Text>
                </Link>
                <Link href={siteConfig.contact.emailHref} color="secondary">
                  {siteConfig.contact.email}
                </Link>
                <Text type="supporting" color="secondary" hasTabularNumbers>
                  Hours: {siteConfig.contact.hours}
                </Text>
              </VStack>
            </VStack>

            <VStack gap={3}>
              <Heading level={3}>{siteConfig.footer.newsletterHeading}</Heading>
              <form onSubmit={handleSubscribe} noValidate>
                <VStack gap={3}>
                  <TextInput
                    label="Email address"
                    isLabelHidden
                    htmlName="newsletter-email"
                    type="email"
                    isRequired
                    autoComplete="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={setEmail}
                  />
                  <TurnstileWidget
                    onToken={setTurnstileToken}
                    resetKey={turnstileResetKey}
                  />
                  <Button
                    label={
                      status === "submitting"
                        ? "Signing up…"
                        : siteConfig.footer.newsletterButtonLabel
                    }
                    type="submit"
                    variant="primary"
                    width="100%"
                    isLoading={status === "submitting"}
                  />
                  {message && (
                    <Banner
                      status={status === "success" ? "success" : "error"}
                      title={message}
                    />
                  )}
                </VStack>
              </form>
            </VStack>
          </Grid>

          <Divider />

          <HStack justify="between" vAlign="center" wrap="wrap" gap={2}>
            <Text type="supporting" color="secondary">
              Copyright © {year} Sociofy.Online - All Rights Reserved.
            </Text>
            <Text type="supporting" color="secondary">
              Crafted with care by{" "}
              <a
                href="https://www.linkedin.com/in/ankittt/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[var(--color-text-primary)] underline-offset-4 hover:underline"
              >
                Ankit
              </a>
            </Text>
          </HStack>
        </VStack>
      </Layout>
    </footer>
  );
}
