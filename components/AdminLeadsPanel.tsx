"use client";

import { useState } from "react";
import { Copy, Mail, MessageCircle, Phone, RefreshCw, Trash2 } from "lucide-react";
import { Badge } from "@astryxdesign/core/Badge";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Divider } from "@astryxdesign/core/Divider";
import { Grid } from "@astryxdesign/core/Grid";
import { Icon } from "@astryxdesign/core/Icon";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Link } from "@astryxdesign/core/Link";
import { Heading, Text } from "@astryxdesign/core/Text";
import type { ContactEnquiry, NewsletterSubscriber } from "@/lib/leads";

interface AdminLeadsPanelProps {
  enquiries: ContactEnquiry[];
  subscribers: NewsletterSubscriber[];
  loading: boolean;
  onRefresh: () => void;
  onDelete: (type: "enquiry" | "subscriber", id: string) => Promise<void>;
}

function formatDateTime(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function toWhatsAppLink(phone: string, name: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  const formatted = digits.length === 10 ? `91${digits}` : digits;
  const text = encodeURIComponent(`Hi ${name}, thanks for reaching out to Sociofy.Online!`);
  return `https://wa.me/${formatted}?text=${text}`;
}

export function AdminLeadsPanel({
  enquiries,
  subscribers,
  loading,
  onRefresh,
  onDelete,
}: AdminLeadsPanelProps) {
  const [copiedEmails, setCopiedEmails] = useState(false);

  async function copyAllSubscribers() {
    if (subscribers.length === 0) return;
    await navigator.clipboard.writeText(subscribers.map((s) => s.email).join(", "));
    setCopiedEmails(true);
    setTimeout(() => setCopiedEmails(false), 2500);
  }

  return (
    <Grid columns={{ minWidth: 320, max: 2 }} gap={6} align="start">
      {/* Contact Form Enquiries */}
      <Card padding={5}>
        <VStack gap={4}>
          <HStack justify="between" vAlign="center" wrap="wrap" gap={2}>
            <VStack gap={0.5}>
              <Heading level={2} type="display-3">
                Contact Enquiries
              </Heading>
              <Text type="supporting" color="secondary" hasTabularNumbers>
                {enquiries.length} {enquiries.length === 1 ? "message" : "messages"} received
              </Text>
            </VStack>
            <Button
              label="Refresh"
              variant="secondary"
              size="sm"
              isLoading={loading}
              icon={<Icon icon={RefreshCw} size="xsm" color="inherit" />}
              onClick={onRefresh}
            />
          </HStack>

          <Divider />

          {loading && enquiries.length === 0 ? (
            <Text type="supporting" color="secondary">
              Loading enquiries…
            </Text>
          ) : enquiries.length === 0 ? (
            <Text type="supporting" color="secondary">
              No contact enquiries yet. Submissions from the Contact Us form appear here automatically.
            </Text>
          ) : (
            <VStack gap={3}>
              {enquiries.map((item) => (
                <Card key={item.id} padding={4} elevation="low">
                  <VStack gap={3}>
                    <HStack justify="between" vAlign="center" wrap="wrap" gap={2}>
                      <Badge variant="pink" label={item.service} />
                      <Text type="supporting" color="secondary">
                        {formatDateTime(item.createdAt)}
                      </Text>
                    </HStack>

                    <Heading level={3}>{item.name}</Heading>

                    <Text as="p" type="body" color="secondary" textWrap="pretty">
                      {item.message}
                    </Text>

                    <HStack gap={4} wrap="wrap">
                      <HStack gap={1.5} vAlign="center">
                        <Icon icon={Mail} size="xsm" color="secondary" />
                        <Link href={`mailto:${item.email}`} size="sm" color="primary">
                          {item.email}
                        </Link>
                      </HStack>
                      <HStack gap={1.5} vAlign="center">
                        <Icon icon={Phone} size="xsm" color="secondary" />
                        <Link href={`tel:${item.phone}`} size="sm" color="primary">
                          {item.phone}
                        </Link>
                      </HStack>
                    </HStack>

                    <Divider />

                    <HStack justify="between" vAlign="center" wrap="wrap" gap={2}>
                      <HStack gap={2} wrap="wrap">
                        <Button
                          label="WhatsApp"
                          variant="primary"
                          size="sm"
                          href={toWhatsAppLink(item.phone, item.name)}
                          target="_blank"
                          rel="noopener noreferrer"
                          icon={<Icon icon={MessageCircle} size="xsm" color="inherit" />}
                        />
                        <Button
                          label="Reply Email"
                          variant="secondary"
                          size="sm"
                          href={`mailto:${item.email}?subject=${encodeURIComponent(
                            `Re: ${item.service} — Sociofy.Online`
                          )}`}
                          icon={<Icon icon={Mail} size="xsm" color="inherit" />}
                        />
                      </HStack>
                      <Button
                        label={`Delete enquiry from ${item.name}`}
                        isIconOnly
                        variant="ghost"
                        size="sm"
                        icon={<Icon icon={Trash2} size="xsm" color="secondary" />}
                        onClick={() => onDelete("enquiry", item.id)}
                      />
                    </HStack>
                  </VStack>
                </Card>
              ))}
            </VStack>
          )}
        </VStack>
      </Card>

      {/* Newsletter Subscribers */}
      <Card padding={5}>
        <VStack gap={4}>
          <HStack justify="between" vAlign="center" wrap="wrap" gap={2}>
            <VStack gap={0.5}>
              <Heading level={2} type="display-3">
                Newsletter Subscribers
              </Heading>
              <Text type="supporting" color="secondary" hasTabularNumbers>
                {subscribers.length} {subscribers.length === 1 ? "subscriber" : "subscribers"}
              </Text>
            </VStack>
            <Button
              label={copiedEmails ? "Copied!" : "Copy All Emails"}
              variant="secondary"
              size="sm"
              isDisabled={subscribers.length === 0}
              icon={<Icon icon={Copy} size="xsm" color="inherit" />}
              onClick={copyAllSubscribers}
            />
          </HStack>

          <Divider />

          {copiedEmails && (
            <Banner status="success" title="All subscriber emails copied to clipboard." />
          )}

          {loading && subscribers.length === 0 ? (
            <Text type="supporting" color="secondary">
              Loading subscribers…
            </Text>
          ) : subscribers.length === 0 ? (
            <Text type="supporting" color="secondary">
              No newsletter subscribers yet. Emails entered in the footer Subscribe box appear here.
            </Text>
          ) : (
            <VStack gap={2}>
              {subscribers.map((sub) => (
                <Card key={sub.id} padding={3} elevation="low">
                  <HStack justify="between" vAlign="center" gap={2}>
                    <VStack gap={0.5}>
                      <Link href={`mailto:${sub.email}`} color="primary" weight="medium">
                        {sub.email}
                      </Link>
                      <Text type="supporting" color="secondary">
                        Subscribed {formatDateTime(sub.createdAt)}
                      </Text>
                    </VStack>
                    <Button
                      label={`Remove ${sub.email}`}
                      isIconOnly
                      variant="ghost"
                      size="sm"
                      icon={<Icon icon={Trash2} size="xsm" color="secondary" />}
                      onClick={() => onDelete("subscriber", sub.id)}
                    />
                  </HStack>
                </Card>
              ))}
            </VStack>
          )}
        </VStack>
      </Card>
    </Grid>
  );
}
