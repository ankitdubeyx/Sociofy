import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { isLeadsStorageWritable, upsertNewsletterSubscriber } from "@/lib/leads";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { siteConfig } from "@/lib/siteConfig";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { email?: string; turnstileToken?: string };
    const email = body.email?.trim() || "";

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const remoteIp =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("cf-connecting-ip");
    const captchaCheck = await verifyTurnstileToken(body.turnstileToken, remoteIp);
    if (!captchaCheck.ok) {
      return NextResponse.json({ ok: false, error: captchaCheck.error }, { status: 400 });
    }

    const smtpHost = process.env.SMTP_HOST;
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    const smtpPort = Number(process.env.SMTP_PORT || "587");
    const toEmail = process.env.CONTACT_TO_EMAIL || siteConfig.contact.email;
    const hasSmtp = Boolean(smtpHost && smtpUser && smtpPass);

    let savedToInbox = false;
    if (isLeadsStorageWritable()) {
      await upsertNewsletterSubscriber(email);
      savedToInbox = true;
    }

    if (!hasSmtp) {
      if (savedToInbox) {
        return NextResponse.json({
          ok: true,
          savedToInbox: true,
          message: "Subscribed! Look out for our next batch of marketing ideas.",
        });
      }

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

    try {
      await transporter.sendMail({
        from: `"Sociofy Newsletter" <${smtpUser}>`,
        to: toEmail,
        subject: `New Newsletter Subscriber: ${email}`,
        text: `Please add ${email} to the Sociofy marketing ideas list.`,
      });
    } catch (mailErr) {
      console.error("[newsletter-api] smtp error:", mailErr);
      if (!savedToInbox) throw mailErr;
    }

    return NextResponse.json({
      ok: true,
      savedToInbox,
      message: "Subscribed! Look out for our next batch of marketing ideas.",
    });
  } catch (err) {
    console.error("[newsletter-api] error:", err);
    return NextResponse.json(
      { ok: false, error: "Subscription failed. Please try again later." },
      { status: 500 }
    );
  }
}
