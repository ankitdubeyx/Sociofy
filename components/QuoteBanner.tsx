"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Layout, VStack } from "@astryxdesign/core/Layout";
import { Blockquote } from "@astryxdesign/core/Blockquote";
import { Heading } from "@astryxdesign/core/Text";
import { siteConfig } from "@/lib/siteConfig";

export function QuoteBanner() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      aria-label="Featured quote"
      className="border-y border-[var(--color-border)] bg-[var(--color-background-surface)] py-14 sm:py-16 lg:py-20"
    >
      <Layout contentWidth={1320} height="auto">
        <VStack paddingInline={5}>
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <Blockquote cite={`— ${siteConfig.quote.author}`}>
              <Heading level={2} type="display-2" textWrap="balance">
                “{siteConfig.quote.text}”
              </Heading>
            </Blockquote>
          </motion.div>
        </VStack>
      </Layout>
    </section>
  );
}
