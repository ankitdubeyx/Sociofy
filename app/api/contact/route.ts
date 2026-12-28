import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { createContactEnquiry, isLeadsStorageWritable } from "@/lib/leads";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { siteConfig } from "@/lib/siteConfig";

interface ContactPayload {
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
  turnstileToken?: string;
}

function validateContact(body: Partial<ContactPayload>): string | null {
  if (!body.name || body.name.trim().length < 2) {
    return "Please enter your name (at least 2 characters).";
  }
  if (!body.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) {
    return "Please enter a valid email address.";
  }
  if (!body.phone || body.phone.replace(/[^\d+]/g, "").length < 7) {
    return "Please enter a valid phone number.";
  }
  if (!body.service || body.service.trim().length < 2) {
    return "Please select the service you are interested in.";
  }
  if (!body.message || body.message.trim().length < 10) {
    return "Please tell us a little about your brand and goals (at least 10 characters).";
  }
  return null;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<ContactPayload>;
    const validationError = validateContact(body);

    if (validationError) {
      return NextResponse.json({ ok: false, error: validationError }, { status: 400 });
    }

    const remoteIp =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("cf-connecting-ip");
    const captchaCheck = await verifyTurnstileToken(body.turnstileToken, remoteIp);
    if (!captchaCheck.ok) {
      return NextResponse.json({ ok: false, error: captchaCheck.error }, { status: 400 });
    }

    const name = body.name!.trim();
    const email = body.email!.trim();
    const phone = body.phone!.trim();
    const service = body.service!.trim();
    const message = body.message!.trim();

    const smtpHost = process.env.SMTP_HOST;
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    const smtpPort = Number(process.env.SMTP_PORT || "587");
    const toEmail = process.env.CONTACT_TO_EMAIL || siteConfig.contact.email;
    const hasSmtp = Boolean(smtpHost && smtpUser && smtpPass);

    let savedToInbox = false;
    if (isLeadsStorageWritable()) {
      await createContactEnquiry({ name, email, phone, service, message });
      savedToInbox = true;
    }

    if (!hasSmtp) {
      if (savedToInbox) {
        return NextResponse.json({
          ok: true,
          savedToInbox: true,
          message:
            "Thank you! Your enquiry has been received. Our team will get back to you within one business day.",
        });
      }

      return NextResponse.json(
        {
          ok: false,
          code: "EMAIL_NOT_CONFIGURED",
          error: `Email delivery credentials (SMTP_HOST / SMTP_USER / SMTP_PASS) are not configured on this server yet. Please reach us directly at ${toEmail} or on WhatsApp.`,
        },
        { status: 503 }
      );
    }

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    try {
      await transporter.sendMail({
        from: `"Sociofy Website" <${smtpUser}>`,
        to: toEmail,
        replyTo: email,
        subject: `New Sociofy Enquiry: ${service} — ${name}`,
        text: [
          `Name: ${name}`,
          `Email: ${email}`,
          `Phone: ${phone}`,
          `Service: ${service}`,
          "",
          "Message:",
          message,
        ].join("\n"),
        html: `
        <div style="font-family: sans-serif; line-height: 1.6; color: #12271b;">
          <h2 style="color: #163b27;">New Enquiry from Sociofy.Online</h2>
          <p><strong>Name:</strong> ${escapeHtml(name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(email)}</p>
          <p><strong>Phone:</strong> ${escapeHtml(phone)}</p>
          <p><strong>Service:</strong> ${escapeHtml(service)}</p>
          <hr style="border: 0; border-top: 1px solid #d7e2db; margin: 16px 0;" />
          <p style="white-space: pre-wrap;">${escapeHtml(message)}</p>
        </div>
      `,
      });
    } catch (mailErr) {
      console.error("[contact-api] smtp error:", mailErr);
      if (!savedToInbox) throw mailErr;
    }

    return NextResponse.json({
      ok: true,
      savedToInbox,
      message: "Message sent. Our team will get back to you within one business day.",
    });
  } catch (err) {
    console.error("[contact-api] error:", err);
    return NextResponse.json(
      {
        ok: false,
        error: `Unable to send your message right now. Please message us on WhatsApp or email ${siteConfig.contact.email}.`,
      },
      { status: 500 }
    );
  }
}

function escapeHtml(str: string): string {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
