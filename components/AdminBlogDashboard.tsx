"use client";

import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  ImagePlus,
  Lock,
  LogOut,
  Pencil,
  Plus,
  Send,
  Trash2,
} from "lucide-react";
import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { Badge } from "@astryxdesign/core/Badge";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { Divider } from "@astryxdesign/core/Divider";
import { Grid } from "@astryxdesign/core/Grid";
import { Icon } from "@astryxdesign/core/Icon";
import { HStack, Layout, VStack } from "@astryxdesign/core/Layout";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Selector } from "@astryxdesign/core/Selector";
import { Heading, Text } from "@astryxdesign/core/Text";
import { TextArea } from "@astryxdesign/core/TextArea";
import { TextInput } from "@astryxdesign/core/TextInput";
import { AdminLeadsPanel } from "@/components/AdminLeadsPanel";
import { BrandLogo } from "@/components/BrandLogo";
import { RichBlogEditor } from "@/components/RichBlogEditor";
import { BLOG_CATEGORIES, type BlogPost, type BlogStatus } from "@/lib/blogTypes";
import type { ContactEnquiry, NewsletterSubscriber } from "@/lib/leads";

interface AuthStatusPayload {
  authenticated: boolean;
  storage: { mode: "supabase" | "local"; writable: boolean; bucket: string };
  authConfig: { hasConfiguredPassword: boolean; isFallbackDev: boolean };
}

interface EditorDraft {
  id: string | null;
  title: string;
  excerpt: string;
  content: string;
  coverImage: string;
  category: string;
  author: string;
  status: BlogStatus;
}

const EMPTY_DRAFT: EditorDraft = {
  id: null,
  title: "",
  excerpt: "",
  content: "<p></p>",
  coverImage: "/images/about-studio.jpg",
  category: BLOG_CATEGORIES[0],
  author: "Sociofy Team",
  status: "draft",
};

const COVER_PRESETS = [
  { label: "Studio Desk", path: "/images/about-studio.jpg" },
  { label: "Reels Phone", path: "/images/insta-1.jpg" },
  { label: "Ring Light BTS", path: "/images/insta-2.jpg" },
  { label: "Camera Setup", path: "/images/insta-camera.jpg" },
] as const;

export function AdminBlogDashboard({
  initialStatus,
}: {
  initialStatus: AuthStatusPayload;
}) {
  const [authStatus, setAuthStatus] = useState<AuthStatusPayload>(initialStatus);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [enquiries, setEnquiries] = useState<ContactEnquiry[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [activeTab, setActiveTab] = useState<"blogs" | "leads">("blogs");
  const [draft, setDraft] = useState<EditorDraft>(EMPTY_DRAFT);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
    publishedSlug?: string;
  } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BlogPost | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadAdminPosts = useCallback(async () => {
    setLoadingPosts(true);
    try {
      const res = await fetch("/api/blogs?scope=admin");
      if (!res.ok) return;
      const data = (await res.json()) as { ok?: boolean; posts?: BlogPost[] };
      if (data.ok && Array.isArray(data.posts)) {
        setPosts(data.posts);
      }
    } finally {
      setLoadingPosts(false);
    }
  }, []);

  const loadAdminLeads = useCallback(async () => {
    setLoadingLeads(true);
    try {
      const res = await fetch("/api/leads");
      if (!res.ok) return;
      const data = (await res.json()) as {
        ok?: boolean;
        enquiries?: ContactEnquiry[];
        subscribers?: NewsletterSubscriber[];
      };
      if (data.ok) {
        setEnquiries(Array.isArray(data.enquiries) ? data.enquiries : []);
        setSubscribers(Array.isArray(data.subscribers) ? data.subscribers : []);
      }
    } finally {
      setLoadingLeads(false);
    }
  }, []);

  useEffect(() => {
    if (authStatus.authenticated) {
      loadAdminPosts();
      loadAdminLeads();
    }
  }, [authStatus.authenticated, loadAdminPosts, loadAdminLeads]);

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError("");
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        storage?: AuthStatusPayload["storage"];
        authConfig?: AuthStatusPayload["authConfig"];
      };
      if (!res.ok || !data.ok) {
        setLoginError(data.error || "Sign in failed.");
        return;
      }
      setAuthStatus({
        authenticated: true,
        storage: data.storage || authStatus.storage,
        authConfig: data.authConfig || authStatus.authConfig,
      });
      setPassword("");
    } catch {
      setLoginError("Network error while signing in.");
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthStatus((prev) => ({ ...prev, authenticated: false }));
    setPosts([]);
    setEnquiries([]);
    setSubscribers([]);
    setDraft(EMPTY_DRAFT);
  }

  async function handleDeleteLead(type: "enquiry" | "subscriber", id: string) {
    const res = await fetch(`/api/leads?type=${type}&id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await loadAdminLeads();
      setFeedback({
        type: "success",
        text: type === "enquiry" ? "Enquiry removed." : "Subscriber removed.",
      });
    }
  }

  function startNewPost() {
    setActiveTab("blogs");
    setDraft(EMPTY_DRAFT);
    setFeedback(null);
  }

  function editPost(post: BlogPost) {
    setDraft({
      id: post.id,
      title: post.title,
      excerpt: post.excerpt,
      content: post.content,
      coverImage: post.coverImage,
      category: post.category,
      author: post.author,
      status: post.status,
    });
    setFeedback(null);
  }

  async function handleImageUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    setFeedback(null);

    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/blogs/upload", { method: "POST", body });
      const data = (await res.json()) as { ok?: boolean; url?: string; error?: string };
      if (!res.ok || !data.ok || !data.url) {
        setFeedback({ type: "error", text: data.error || "Image upload failed." });
        return;
      }
      setDraft((prev) => ({ ...prev, coverImage: data.url! }));
      setFeedback({ type: "success", text: "Cover image uploaded cleanly." });
    } catch {
      setFeedback({ type: "error", text: "Network error during image upload." });
    } finally {
      setUploading(false);
    }
  }

  async function savePost(targetStatus: BlogStatus) {
    setSaving(true);
    setFeedback(null);

    try {
      const payload = {
        title: draft.title,
        excerpt: draft.excerpt,
        content: draft.content,
        coverImage: draft.coverImage,
        category: draft.category,
        author: draft.author,
        status: targetStatus,
      };

      const isEditing = Boolean(draft.id);
      const res = await fetch(isEditing ? `/api/blogs/${draft.id}` : "/api/blogs", {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { ok?: boolean; post?: BlogPost; error?: string };

      if (!res.ok || !data.ok || !data.post) {
        setFeedback({
          type: "error",
          text: data.error || "Could not save blog post.",
        });
        return;
      }

      setDraft({
        id: data.post.id,
        title: data.post.title,
        excerpt: data.post.excerpt,
        content: data.post.content,
        coverImage: data.post.coverImage,
        category: data.post.category,
        author: data.post.author,
        status: data.post.status,
      });

      await loadAdminPosts();
      setFeedback({
        type: "success",
        text:
          targetStatus === "published"
            ? "Published live on Sociofy.Online!"
            : "Saved to drafts.",
        publishedSlug: targetStatus === "published" ? data.post.slug : undefined,
      });
    } catch {
      setFeedback({ type: "error", text: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  }

  async function quickTogglePublish(post: BlogPost) {
    const nextStatus: BlogStatus = post.status === "published" ? "draft" : "published";
    const res = await fetch(`/api/blogs/${post.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      await loadAdminPosts();
      if (draft.id === post.id) {
        setDraft((prev) => ({ ...prev, status: nextStatus }));
      }
      setFeedback({
        type: "success",
        text: nextStatus === "published" ? "Post published live!" : "Moved back to drafts.",
        publishedSlug: nextStatus === "published" ? post.slug : undefined,
      });
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    setDeleteTarget(null);
    const res = await fetch(`/api/blogs/${id}`, { method: "DELETE" });
    if (res.ok) {
      if (draft.id === id) setDraft(EMPTY_DRAFT);
      await loadAdminPosts();
      setFeedback({ type: "success", text: "Post deleted." });
    }
  }

  if (!authStatus.authenticated) {
    return (
      <section className="flex min-h-screen items-center bg-[var(--color-background-surface)] py-16">
        <Layout contentWidth={460} height="auto">
          <VStack paddingInline={5}>
            <Card padding={6}>
              <form onSubmit={handleLogin}>
                <VStack gap={5}>
                  <HStack justify="between" vAlign="center">
                    <BrandLogo />
                    <Badge variant="pink" label="Writer Portal" />
                  </HStack>

                  <VStack gap={1.5}>
                    <Heading level={1} type="display-3">
                      Sociofy Blog Dashboard
                    </Heading>
                    <Text type="supporting" color="secondary">
                      Sign in with your writer password to create, edit, or publish weekly articles.
                    </Text>
                  </VStack>

                  {authStatus.authConfig.isFallbackDev && (
                    <Banner
                      status="info"
                      title="Local dev mode: default password is sociofy-admin (set ADMIN_PASSWORD in .env.local before deploying)."
                    />
                  )}

                  <TextInput
                    label="Writer Password"
                    htmlName="password"
                    type="password"
                    isRequired
                    placeholder="Enter password…"
                    value={password}
                    onChange={setPassword}
                  />

                  {loginError && <Banner status="error" title={loginError} />}

                  <VStack gap={3}>
                    <Button
                      label={loggingIn ? "Signing in…" : "Sign In to Dashboard"}
                      type="submit"
                      variant="primary"
                      size="lg"
                      width="100%"
                      isLoading={loggingIn}
                      icon={<Icon icon={Lock} size="sm" color="inherit" />}
                    />
                    <Button
                      label="Back to Sociofy Website"
                      variant="ghost"
                      size="md"
                      width="100%"
                      href="/"
                      icon={<Icon icon={ArrowLeft} size="sm" color="inherit" />}
                    />
                  </VStack>
                </VStack>
              </form>
            </Card>
          </VStack>
        </Layout>
      </section>
    );
  }

  const publishedCount = posts.filter((p) => p.status === "published").length;
  const draftCount = posts.length - publishedCount;
  const isSupabase = authStatus.storage.mode === "supabase";

  return (
    <section className="min-h-screen bg-[var(--color-background-surface)] pb-16">
      <header className="sticky top-0 z-20 border-b border-[var(--color-border)] bg-[var(--color-background-body)]/95 py-3 backdrop-blur-md">
        <Layout contentWidth={1320} height="auto">
          <VStack paddingInline={5}>
            <HStack justify="between" vAlign="center" wrap="wrap" gap={4}>
              <HStack gap={3} vAlign="center" wrap="wrap">
                <BrandLogo />
                <Divider orientation="vertical" />
                <Text type="body" weight="semibold" color="primary">
                  Blog Writer Dashboard
                </Text>
                <Badge
                  variant={isSupabase ? "success" : "warning"}
                  label={isSupabase ? "Supabase Connected" : "Local Storage Mode"}
                />
              </HStack>

              <HStack gap={2} wrap="wrap">
                <Button
                  label="View Website Blogs"
                  variant="secondary"
                  size="sm"
                  href="/#blogs"
                  icon={<Icon icon={ExternalLink} size="xsm" color="inherit" />}
                />
                <Button
                  label="New Blog Post"
                  variant="primary"
                  size="sm"
                  icon={<Icon icon={Plus} size="xsm" color="inherit" />}
                  onClick={startNewPost}
                />
                <Button
                  label="Sign Out"
                  variant="ghost"
                  size="sm"
                  icon={<Icon icon={LogOut} size="xsm" color="inherit" />}
                  onClick={handleLogout}
                />
              </HStack>
            </HStack>
          </VStack>
        </Layout>
      </header>

      <Layout contentWidth={1320} height="auto">
        <VStack gap={6} paddingInline={5} paddingBlockStart={6}>
          {!isSupabase && (
            <Banner
              status="info"
              title="Running in local JSON mode for testing. Add NEXT_PUBLIC_SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY (and run supabase/schema.sql) in .env.local before hosting on Vercel or Netlify."
            />
          )}

          {feedback && (
            <Banner
              status={feedback.type}
              title={feedback.text}
              endContent={
                feedback.publishedSlug ? (
                  <Button
                    label="Open Article"
                    variant="secondary"
                    size="sm"
                    href={`/blog/${feedback.publishedSlug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    endContent={<Icon icon={ExternalLink} size="xsm" color="inherit" />}
                  />
                ) : undefined
              }
            />
          )}

          <HStack justify="between" vAlign="center" wrap="wrap" gap={3}>
            <SegmentedControl
              label="Dashboard view"
              value={activeTab}
              onChange={(val) => setActiveTab(val as "blogs" | "leads")}
              size="md"
            >
              <SegmentedControlItem value="blogs" label={`Blogs (${posts.length})`} />
              <SegmentedControlItem
                value="leads"
                label={`Enquiries & Subscribers (${enquiries.length + subscribers.length})`}
              />
            </SegmentedControl>
          </HStack>

          {activeTab === "leads" ? (
            <AdminLeadsPanel
              enquiries={enquiries}
              subscribers={subscribers}
              loading={loadingLeads}
              onRefresh={loadAdminLeads}
              onDelete={handleDeleteLead}
            />
          ) : (
            <Grid columns={{ minWidth: 320, max: 2 }} gap={6} align="start">
            {/* Post Library */}
            <Card padding={5}>
              <VStack gap={4}>
                <HStack justify="between" vAlign="center" wrap="wrap" gap={2}>
                  <VStack gap={0.5}>
                    <Heading level={2} type="display-3">
                      Your Articles
                    </Heading>
                    <Text type="supporting" color="secondary" hasTabularNumbers>
                      {publishedCount} published · {draftCount} drafts
                    </Text>
                  </VStack>
                  <Button
                    label="New Post"
                    variant="secondary"
                    size="sm"
                    icon={<Icon icon={Plus} size="xsm" color="inherit" />}
                    onClick={startNewPost}
                  />
                </HStack>

                <Divider />

                {loadingPosts ? (
                  <Text type="supporting" color="secondary">
                    Loading articles…
                  </Text>
                ) : posts.length === 0 ? (
                  <Text type="supporting" color="secondary">
                    No articles yet. Start writing your first weekly blog on the right.
                  </Text>
                ) : (
                  <VStack gap={3}>
                    {posts.map((post) => {
                      const isActive = draft.id === post.id;
                      return (
                        <Card key={post.id} padding={4} elevation="low">
                          <VStack gap={3}>
                            <HStack justify="between" vAlign="center" gap={2}>
                              <Badge
                                variant={post.status === "published" ? "success" : "neutral"}
                                label={post.status === "published" ? "Published" : "Draft"}
                              />
                              <Text type="supporting" color="secondary">
                                {post.category}
                              </Text>
                            </HStack>

                            <Heading level={3} textWrap="balance">
                              {post.title}
                            </Heading>

                            <Text
                              type="supporting"
                              color="secondary"
                              className="line-clamp-2"
                            >
                              {post.excerpt}
                            </Text>

                            <Divider />

                            <HStack gap={2} wrap="wrap" vAlign="center">
                              <Button
                                label={isActive ? "Editing" : "Edit"}
                                variant={isActive ? "primary" : "secondary"}
                                size="sm"
                                icon={<Icon icon={Pencil} size="xsm" color="inherit" />}
                                onClick={() => editPost(post)}
                              />
                              <Button
                                label={post.status === "published" ? "Unpublish" : "Publish"}
                                variant="ghost"
                                size="sm"
                                onClick={() => quickTogglePublish(post)}
                              />
                              {post.status === "published" && (
                                <Button
                                  label="View"
                                  variant="ghost"
                                  size="sm"
                                  href={`/blog/${post.slug}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  endContent={
                                    <Icon icon={ExternalLink} size="xsm" color="inherit" />
                                  }
                                />
                              )}
                              <Button
                                label={`Delete ${post.title}`}
                                isIconOnly
                                variant="ghost"
                                size="sm"
                                icon={<Icon icon={Trash2} size="xsm" color="secondary" />}
                                onClick={() => setDeleteTarget(post)}
                              />
                            </HStack>
                          </VStack>
                        </Card>
                      );
                    })}
                  </VStack>
                )}
              </VStack>
            </Card>

            {/* Focused Writer Editor */}
            <Card padding={6}>
              <VStack gap={5}>
                <HStack justify="between" vAlign="center" wrap="wrap" gap={2}>
                  <VStack gap={0.5}>
                    <Heading level={2} type="display-3">
                      {draft.id ? "Edit Article" : "Write New Article"}
                    </Heading>
                    <Text type="supporting" color="secondary">
                      {draft.id
                        ? "Changes update the live website as soon as you publish."
                        : "Fill in the fields below and click Publish Live when ready."}
                    </Text>
                  </VStack>
                  <Badge
                    variant={draft.status === "published" ? "success" : "neutral"}
                    label={draft.status === "published" ? "Currently Published" : "Draft"}
                  />
                </HStack>

                <Divider />

                <TextInput
                  label="Blog Title"
                  htmlName="blogTitle"
                  isRequired
                  placeholder="e.g., 5 Instagram Reel Hooks That Boost Reach"
                  value={draft.title}
                  onChange={(value) => setDraft({ ...draft, title: value })}
                />

                <Grid columns={{ minWidth: 200, max: 2 }} gap={4}>
                  <Selector
                    label="Category"
                    htmlName="blogCategory"
                    options={[...BLOG_CATEGORIES]}
                    value={draft.category}
                    onChange={(val) =>
                      setDraft({ ...draft, category: val || BLOG_CATEGORIES[0] })
                    }
                  />
                  <TextInput
                    label="Author Name"
                    htmlName="blogAuthor"
                    placeholder="Sociofy Team"
                    value={draft.author}
                    onChange={(value) => setDraft({ ...draft, author: value })}
                  />
                </Grid>

                <VStack gap={3}>
                  <HStack justify="between" vAlign="center" wrap="wrap" gap={2}>
                    <Text type="supporting" weight="medium" color="primary">
                      Cover Image
                    </Text>
                    <HStack gap={2} wrap="wrap">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        aria-label="Upload cover image file"
                        onChange={handleImageUpload}
                      />
                      <Button
                        label={uploading ? "Uploading…" : "Upload Photo"}
                        variant="secondary"
                        size="sm"
                        isLoading={uploading}
                        icon={<Icon icon={ImagePlus} size="xsm" color="inherit" />}
                        onClick={() => fileInputRef.current?.click()}
                      />
                    </HStack>
                  </HStack>

                  <AspectRatio ratio={16 / 9}>
                    <Image
                      src={draft.coverImage || "/images/about-studio.jpg"}
                      alt="Cover preview"
                      fill
                      unoptimized={draft.coverImage.startsWith("http")}
                      sizes="600px"
                      className="rounded-lg border border-[var(--color-border)] object-cover"
                    />
                  </AspectRatio>

                  <HStack gap={2} wrap="wrap" vAlign="center">
                    <Text type="supporting" color="secondary">
                      Quick picks:
                    </Text>
                    {COVER_PRESETS.map((preset) => (
                      <Button
                        key={preset.path}
                        label={preset.label}
                        variant={draft.coverImage === preset.path ? "primary" : "ghost"}
                        size="sm"
                        onClick={() => setDraft({ ...draft, coverImage: preset.path })}
                      />
                    ))}
                  </HStack>
                </VStack>

                <TextArea
                  label="Short Summary (shown on blog cards)"
                  htmlName="blogExcerpt"
                  isRequired
                  rows={2}
                  placeholder="Write 1-2 engaging sentences summarizing what readers will learn…"
                  value={draft.excerpt}
                  onChange={(value) => setDraft({ ...draft, excerpt: value })}
                />

                <RichBlogEditor
                  value={draft.content}
                  onChange={(html) => setDraft((prev) => ({ ...prev, content: html }))}
                />

                <Divider />

                <HStack justify="between" vAlign="center" wrap="wrap" gap={3}>
                  <Button
                    label="Save as Draft"
                    variant="secondary"
                    size="md"
                    isDisabled={saving}
                    onClick={() => savePost("draft")}
                  />

                  <Button
                    label={saving ? "Saving…" : "Publish Live"}
                    variant="primary"
                    size="lg"
                    isLoading={saving}
                    icon={
                      <Icon
                        icon={draft.status === "published" ? CheckCircle2 : Send}
                        size="sm"
                        color="inherit"
                      />
                    }
                    onClick={() => savePost("published")}
                  />
                </HStack>
              </VStack>
            </Card>
          </Grid>
          )}
        </VStack>
      </Layout>

      <Dialog
        isOpen={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        width={420}
        purpose="required"
      >
        {deleteTarget && (
          <VStack gap={4}>
            <DialogHeader
              title="Delete Article?"
              onOpenChange={(open) => {
                if (!open) setDeleteTarget(null);
              }}
              hasDivider
            />
            <Text type="body" color="secondary">
              Are you sure you want to permanently remove “{deleteTarget.title}”? This cannot be undone.
            </Text>
            <HStack justify="end" gap={2}>
              <Button
                label="Keep Article"
                variant="secondary"
                size="sm"
                onClick={() => setDeleteTarget(null)}
              />
              <Button label="Delete" variant="primary" size="sm" onClick={confirmDelete} />
            </HStack>
          </VStack>
        )}
      </Dialog>
    </section>
  );
}
