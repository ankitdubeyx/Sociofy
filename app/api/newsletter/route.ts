import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { siteConfig } from "@/lib/siteConfig";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { email?: string };
    const email = body.email?.trim() || "";

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const smtpHost = process.env.SMTP_HOST;
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    const smtpPort = Number(process.env.SMTP_PORT || "587");
    const toEmail = process.env.CONTACT_TO_EMAIL || siteConfig.contact.email;

    if (!smtpHost || !smtpUser || !smtpPass) {
      return NextResponse.json(
        {
          ok: false,
          code: "NEWSLETTER_NOT_CONFIGURED",
          error: `Newsletter mailing service is not connected yet. Add SMTP or ESP credentials in .env.local (see README) or email ${toEmail}.`,
        },
        { status: 503 }
      );
    }

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: { user: smtpUser, pass: smtpPass },
    });

    await transporter.sendMail({
      from: `"Sociofy Newsletter" <${smtpUser}>`,
      to: toEmail,
      subject: `New Newsletter Subscriber: ${email}`,
      text: `Please add ${email} to the Sociofy marketing ideas list.`,
    });

    return NextResponse.json({
      ok: true,
      message: "Subscribed. Look out for our next batch of marketing ideas.",
    });
  } catch (err) {
    console.error("[newsletter-api] error:", err);
    return NextResponse.json(
      { ok: false, error: "Subscription failed. Please try again later." },
      { status: 500 }
    );
  }
}
