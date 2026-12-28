"use client";

import { useEffect, useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Clock, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { Layout, VStack, HStack } from "@astryxdesign/core/Layout";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { Heading, Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Link } from "@astryxdesign/core/Link";
import { Divider } from "@astryxdesign/core/Divider";
import { TextInput } from "@astryxdesign/core/TextInput";
import { TextArea } from "@astryxdesign/core/TextArea";
import { Selector } from "@astryxdesign/core/Selector";
import { Banner } from "@astryxdesign/core/Banner";
import { siteConfig } from "@/lib/siteConfig";
import { useSiteContext } from "@/components/AstryxProvider";
import { TurnstileWidget, isTurnstileEnabled } from "@/components/TurnstileWidget";

interface FormState {
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
}

const SERVICE_OPTIONS = siteConfig.services.items.map((item) => item.title);

const INITIAL_FORM: FormState = {
  name: "",
  email: "",
  phone: "",
  service: SERVICE_OPTIONS[0],
  message: "",
};

export function ContactSection() {
  const { selectedService, setSelectedService } = useSiteContext();
  const prefersReducedMotion = useReducedMotion();
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");
  const [openedMailFallback, setOpenedMailFallback] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);

  useEffect(() => {
    setForm((prev) =>
      prev.service === selectedService ? prev : { ...prev, service: selectedService }
    );
  }, [selectedService]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isTurnstileEnabled() && !turnstileToken) {
      setStatus("error");
      setFeedback("Please complete the human verification check before sending.");
      return;
    }

    setStatus("submitting");
    setFeedback("");
    setOpenedMailFallback(false);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, turnstileToken }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        code?: string;
        message?: string;
        error?: string;
      };

      if (data.code === "EMAIL_NOT_CONFIGURED") {
        window.location.href = mailtoFallback;
        setOpenedMailFallback(true);
        setStatus("success");
        setFeedback(
          `Opening your email app to send your enquiry directly to ${siteConfig.contact.email}.`
        );
        return;
      }

      if (!res.ok || !data.ok) {
        setStatus("error");
        setFeedback(
          data.error ||
            `Could not send message. Please email ${siteConfig.contact.email} or chat on WhatsApp.`
        );
        return;
      }

      setStatus("success");
      setFeedback(data.message || "Message sent! We will get back to you soon.");
      setForm(INITIAL_FORM);
      setTurnstileToken("");
      setTurnstileResetKey((k) => k + 1);
    } catch {
      setStatus("error");
      setFeedback(
        `Network error while sending. Please message us on WhatsApp or email ${siteConfig.contact.email}.`
      );
    }
  }

  const mailSubject = `Enquiry: ${form.service}`;
  const mailBody = `Name: ${form.name}\nPhone: ${form.phone}\nEmail: ${form.email}\n\n${form.message}`;
  const mailtoFallback = `mailto:${siteConfig.contact.email}?subject=${encodeURIComponent(
    mailSubject
  )}&body=${encodeURIComponent(mailBody)}`;
  const gmailWebFallback = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    siteConfig.contact.email
  )}&su=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(mailBody)}`;

  return (
    <section
      id="contact"
      className="border-t border-[var(--color-border)] bg-[var(--color-background-surface)] py-16 sm:py-20 lg:py-24"
    >
      <Layout contentWidth={1320} height="auto">
        <VStack gap={8} paddingInline={5}>
          <VStack gap={2} align="center" className="mx-auto max-w-2xl text-center">
            <Heading level={2} type="display-2">
              {siteConfig.contactSection.heading}
            </Heading>
            <Heading level={3}>{siteConfig.contactSection.subheading}</Heading>
            <Text as="p" type="body" color="secondary" textWrap="pretty">
              {siteConfig.contactSection.description}
            </Text>
          </VStack>

          <Grid columns={{ minWidth: 300, max: 2 }} gap={6} align="stretch">
            <div className="flex h-full">
              <Card padding={6} elevation="low">
                <VStack gap={5} height="100%" justify="between">
                  <VStack gap={5}>
                    <VStack gap={1}>
                      <Heading level={3}>Direct Contact</Heading>
                      <Text type="supporting" color="secondary">
                        Visit our studio or connect instantly via phone, email, or WhatsApp.
                      </Text>
                    </VStack>

                    <Divider />

                    <VStack gap={4}>
                      <HStack gap={3} vAlign="start">
                        <Icon icon={MapPin} size="sm" color="secondary" />
                        <VStack gap={0.5}>
                          <Text type="body" weight="semibold" color="primary">
                            {siteConfig.brand.legalName}
                          </Text>
                          <Text type="supporting" color="secondary">
                            Thana Chowk, NH-33, Ormanjhi, Jharkhand, India
                          </Text>
                          <Text type="supporting" color="secondary" hasTabularNumbers>
                            {siteConfig.contact.coordinatesLabel}
                          </Text>
                        </VStack>
                      </HStack>

                      <HStack gap={3} vAlign="center">
                        <Icon icon={Phone} size="sm" color="secondary" />
                        <Link href={siteConfig.contact.phoneHref} color="primary" weight="medium">
                          <Text hasTabularNumbers>{siteConfig.contact.phoneFormatted}</Text>
                        </Link>
                      </HStack>

                      <HStack gap={3} vAlign="center">
                        <Icon icon={Mail} size="sm" color="secondary" />
                        <Link href={siteConfig.contact.emailHref} color="primary" weight="medium">
                          {siteConfig.contact.email}
                        </Link>
                      </HStack>

                      <HStack gap={3} vAlign="center">
                        <Icon icon={Clock} size="sm" color="secondary" />
                        <Text type="supporting" color="secondary" hasTabularNumbers>
                          Hours: {siteConfig.contact.hours}
                        </Text>
                      </HStack>
                    </VStack>
                  </VStack>

                  <VStack gap={4}>
                    <Divider />
                    <HStack gap={3} wrap="wrap">
                      <Button
                        label={siteConfig.contactSection.whatsappButtonLabel}
                        variant="primary"
                        size="lg"
                        href={siteConfig.contact.whatsappPrefilledUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        icon={<Icon icon={MessageCircle} size="sm" color="inherit" />}
                      />
                      <Button
                        label="Open in Maps"
                        variant="secondary"
                        size="lg"
                        href={siteConfig.contact.mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        icon={<Icon icon={MapPin} size="sm" color="inherit" />}
                      />
                    </HStack>
                  </VStack>
                </VStack>
              </Card>
            </div>

            <motion.div
              className="flex h-full"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <Card padding={6} elevation="low">
                <form onSubmit={handleSubmit} noValidate className="flex h-full flex-col">
                  <VStack gap={5} height="100%" justify="between">
                    <VStack gap={4}>
                      <VStack gap={1}>
                        <Heading level={3}>Send a Message</Heading>
                        <Text type="supporting" color="secondary">
                          Tell us what you are building and our team will reply within one business day.
                        </Text>
                      </VStack>

                      <Divider />

                      <Grid columns={{ minWidth: 220, max: 2 }} gap={4}>
                        <TextInput
                          label="Name"
                          htmlName="name"
                          type="text"
                          isRequired
                          autoComplete="name"
                          placeholder="Your full name"
                          value={form.name}
                          onChange={(value) => setForm({ ...form, name: value })}
                        />

                        <TextInput
                          label="Email"
                          htmlName="email"
                          type="email"
                          isRequired
                          autoComplete="email"
                          placeholder="you@brand.com"
                          value={form.email}
                          onChange={(value) => setForm({ ...form, email: value })}
                        />

                        <TextInput
                          label="Phone"
                          htmlName="phone"
                          type="tel"
                          isRequired
                          autoComplete="tel"
                          inputMode="tel"
                          placeholder="+91 98765 43210"
                          value={form.phone}
                          onChange={(value) => setForm({ ...form, phone: value })}
                        />

                        <Selector
                          label="Service"
                          htmlName="service"
                          isRequired
                          options={SERVICE_OPTIONS}
                          value={form.service}
                          onChange={(value) => {
                            const next = value ?? SERVICE_OPTIONS[0];
                            setForm({ ...form, service: next });
                            setSelectedService(next);
                          }}
                        />
                      </Grid>

                      <TextArea
                        label="Message"
                        htmlName="message"
                        isRequired
                        rows={4}
                        placeholder="Tell us about your brand, current channels, and what you want to achieve."
                        value={form.message}
                        onChange={(value) => setForm({ ...form, message: value })}
                      />

                      {status === "success" && (
                        <Banner
                          status="success"
                          title={feedback}
                          endContent={
                            openedMailFallback ? (
                              <Button
                                label="Open Gmail Web"
                                variant="secondary"
                                size="sm"
                                href={gmailWebFallback}
                                target="_blank"
                                rel="noopener noreferrer"
                              />
                            ) : undefined
                          }
                        />
                      )}

                      {status === "error" && (
                        <Banner
                          status="error"
                          title={feedback}
                          endContent={
                            <Button
                              label="Open mail app"
                              variant="secondary"
                              size="sm"
                              href={mailtoFallback}
                            />
                          }
                        />
                      )}
                    </VStack>

                    <VStack gap={3}>
                      <TurnstileWidget
                        onToken={setTurnstileToken}
                        resetKey={turnstileResetKey}
                      />
                      <HStack>
                        <Button
                          label={status === "submitting" ? "Sending message…" : "Send Message"}
                          type="submit"
                          variant="primary"
                          size="lg"
                          isLoading={status === "submitting"}
                          icon={<Icon icon={Send} size="sm" color="inherit" />}
                        />
                      </HStack>
                    </VStack>
                  </VStack>
                </form>
              </Card>
            </motion.div>
          </Grid>

          <Card padding={0} elevation="low">
            <VStack gap={0}>
              <div className="h-[300px] w-full overflow-hidden sm:h-[360px]">
                <iframe
                  title="Sociofy.Online pinned location at 23°28'57.3&quot;N 85°28'41.5&quot;E"
                  src={siteConfig.contact.mapEmbedUrl}
                  className="h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              <HStack justify="between" vAlign="center" wrap="wrap" gap={2} padding={4}>
                <Text type="supporting" color="secondary" hasTabularNumbers>
                  Thana Chowk, NH-33, Ormanjhi, Jharkhand · {siteConfig.contact.coordinatesLabel}
                </Text>
                <Link href={siteConfig.contact.mapUrl} isExternalLink size="sm">
                  Open in Google Maps
                </Link>
              </HStack>
            </VStack>
          </Card>
        </VStack>
      </Layout>
    </section>
  );
}
