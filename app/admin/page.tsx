import type { Metadata } from "next";
import { getAuthConfigStatus, isAdminAuthenticated } from "@/lib/adminAuth";
import { getBlogStorageInfo } from "@/lib/blogs";
import { AdminBlogDashboard } from "@/components/AdminBlogDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Blog Writer Dashboard | Sociofy",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const [authenticated, storage, authConfig] = await Promise.all([
    isAdminAuthenticated(),
    Promise.resolve(getBlogStorageInfo()),
    Promise.resolve(getAuthConfigStatus()),
  ]);

  return (
    <AdminBlogDashboard
      initialStatus={{
        authenticated,
        storage,
        authConfig,
      }}
    />
  );
}
