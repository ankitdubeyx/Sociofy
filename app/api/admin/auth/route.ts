import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  getAuthConfigStatus,
  isAdminAuthenticated,
  verifyAdminPassword,
} from "@/lib/adminAuth";
import { getBlogStorageInfo } from "@/lib/blogs";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  const storage = getBlogStorageInfo();
  const authConfig = getAuthConfigStatus();
  return NextResponse.json({
    ok: true,
    authenticated,
    storage,
    authConfig,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { password?: string };
    const password = typeof body.password === "string" ? body.password : "";

    if (!password.trim()) {
      return NextResponse.json(
        { ok: false, error: "Please enter the admin password." },
        { status: 400 }
      );
    }

    const check = verifyAdminPassword(password);
    if (!check.ok) {
      return NextResponse.json(
        { ok: false, error: check.error || "Invalid password." },
        { status: 401 }
      );
    }

    const token = createAdminSessionToken();
    const res = NextResponse.json({
      ok: true,
      authenticated: true,
      storage: getBlogStorageInfo(),
      authConfig: getAuthConfigStatus(),
    });

    const isHttps =
      request.nextUrl.protocol === "https:" ||
      request.headers.get("x-forwarded-proto") === "https";

    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unable to sign in right now." },
      { status: 400 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const isHttps =
    request.nextUrl.protocol === "https:" ||
    request.headers.get("x-forwarded-proto") === "https";
  const res = NextResponse.json({ ok: true, authenticated: false });
  res.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 0,
  });
  return res;
}
