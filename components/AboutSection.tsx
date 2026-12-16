"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Layout, VStack } from "@astryxdesign/core/Layout";
import { Grid } from "@astryxdesign/core/Grid";
import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { Heading, Text } from "@astryxdesign/core/Text";
import { Divider } from "@astryxdesign/core/Divider";
import { siteConfig, type StatCounterItem } from "@/lib/siteConfig";

function AnimatedCounter({ stat }: { stat: StatCounterItem }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const prefersReducedMotion = useReducedMotion();
  const [count, setCount] = useState(stat.value);

  useEffect(() => {
    if (!inView || prefersReducedMotion) {
      setCount(stat.value);
      return;
    }

    let frame = 0;
    const duration = 900;
    const start = performance.now();
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * stat.value));
      if (progress < 1) {
        frame = requestAnimationFrame(step);
      }
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [inView, prefersReducedMotion, stat.value]);

  return (
    <motion.div
      whileHover={prefersReducedMotion ? undefined : { y: -3 }}
      transition={{ duration: 0.2 }}
    >
      <VStack ref={ref} gap={2}>
        <Divider />
        <Text type="display-3" weight="medium" color="primary" hasTabularNumbers>
          {count.toLocaleString("en-IN")}
          {stat.suffix}
        </Text>
        <Text type="supporting" weight="medium" color="secondary">
          {stat.label}
        </Text>
      </VStack>
    </motion.div>
  );
}

export function AboutSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="about"
      className="bg-[var(--color-background-body)] py-16 sm:py-20 lg:py-24"
    >
      <Layout contentWidth={1320} height="auto">
        <VStack paddingInline={5}>
          <Grid columns={{ minWidth: 280, max: 2 }} gap={8} align="center">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <AspectRatio ratio={4 / 3}>
                <Image
                  src={siteConfig.about.image}
                  alt={siteConfig.about.imageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="rounded-xl border border-[var(--color-border)] object-cover"
                  loading="lazy"
                />
              </AspectRatio>
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            >
              <VStack gap={5}>
                <Heading level={2} type="display-2" textWrap="balance">
                  {siteConfig.about.heading}
                </Heading>

                <VStack gap={4}>
                  {siteConfig.about.paragraphs.map((paragraph, idx) => (
                    <Text key={idx} as="p" type="body" color="secondary" textWrap="pretty">
                      {paragraph}
                    </Text>
                  ))}
                </VStack>

                <Grid columns={{ minWidth: 140, max: 3 }} gap={5}>
                  {siteConfig.about.stats.map((stat) => (
                    <AnimatedCounter key={stat.id} stat={stat} />
                  ))}
                </Grid>
              </VStack>
            </motion.div>
          </Grid>
        </VStack>
      </Layout>
    </section>
  );
}
