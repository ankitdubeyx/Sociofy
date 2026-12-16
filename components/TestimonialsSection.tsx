"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { MessageCircle, Pause, Play, Quote } from "lucide-react";
import { Layout, VStack, HStack } from "@astryxdesign/core/Layout";
import { Card } from "@astryxdesign/core/Card";
import { Heading, Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Divider } from "@astryxdesign/core/Divider";
import { siteConfig } from "@/lib/siteConfig";

export function TestimonialsSection() {
  const items = siteConfig.testimonials.items;
  const [paused, setPaused] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="testimonials"
      className="border-t border-[var(--color-border)] bg-[var(--color-background-body)] py-16 sm:py-20 lg:py-24"
    >
      <Layout contentWidth={1320} height="auto">
        <VStack gap={8} paddingInline={5}>
          <HStack justify="between" vAlign="end" wrap="wrap" gap={4}>
            <VStack gap={2}>
              <Heading level={2} type="display-2">
                {siteConfig.testimonials.heading}
              </Heading>
              <Text type="large" color="secondary">
                Stories and outcomes shared by brands partnering with Sociofy.Online.
              </Text>
            </VStack>

            <Button
              label={paused ? "Resume testimonials" : "Pause testimonials"}
              variant="secondary"
              size="md"
              icon={<Icon icon={paused ? Play : Pause} size="sm" />}
              onClick={() => setPaused((p) => !p)}
            />
          </HStack>

          {/* Infinite horizontally scrolling comment marquee */}
          <HStack className="marquee-wrapper w-full overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <HStack
              gap={5}
              align="stretch"
              className={`testimonial-marquee-track ${paused || prefersReducedMotion ? "is-paused" : ""}`}
            >
              {[0, 1].map((dup) => (
                <HStack
                  key={dup}
                  gap={5}
                  align="stretch"
                  aria-hidden={dup === 1}
                >
                  {items.map((item) => (
                    <VStack
                      key={`${dup}-${item.id}`}
                      className="w-[300px] shrink-0 sm:w-[390px] lg:w-[440px]"
                    >
                      <Card padding={6} elevation="low">
                        <VStack gap={5} justify="between" height="100%">
                          <VStack gap={4}>
                            <Icon icon={Quote} size="sm" color="pink" />
                            <Text as="p" type="large" color="primary" textWrap="pretty">
                              “{item.quote}”
                            </Text>
                          </VStack>

                          <VStack gap={4}>
                            <Divider />
                            <VStack gap={0.5}>
                              <Text type="body" weight="bold" color="primary">
                                {item.author}
                              </Text>
                              <Text type="supporting" color="secondary">
                                {item.role}, {item.company}
                              </Text>
                            </VStack>
                          </VStack>
                        </VStack>
                      </Card>
                    </VStack>
                  ))}
                </HStack>
              ))}
            </HStack>
          </HStack>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4 }}
          >
            <Card padding={6}>
              <HStack justify="between" vAlign="center" wrap="wrap" gap={5}>
                <VStack gap={1}>
                  <Text type="supporting" weight="medium" color="accent">
                    Free Brand Audit
                  </Text>
                  <Heading level={3} textWrap="balance">
                    {siteConfig.testimonials.ctaBannerText}
                  </Heading>
                </VStack>

                <Button
                  label="Chat on WhatsApp"
                  variant="primary"
                  size="lg"
                  href={siteConfig.contact.whatsappPrefilledUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  icon={<Icon icon={MessageCircle} size="sm" color="inherit" />}
                />
              </HStack>
            </Card>
          </motion.div>
        </VStack>
      </Layout>
    </section>
  );
}
