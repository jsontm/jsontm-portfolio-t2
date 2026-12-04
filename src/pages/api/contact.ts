import { type NextApiRequest, type NextApiResponse } from "next";
import { z } from "zod";
import { env } from "~/env.mjs";

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "32kb",
    },
  },
};

const RESEND_ENDPOINT = "https://api.resend.com/emails";
const DEFAULT_FROM_ADDRESS =
  "Jason Michelson Portfolio <onboarding@resend.dev>";

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitBucket>();

const contactPayloadSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name.")
    .max(120, "Name must be 120 characters or fewer."),
  email: z
    .string()
    .trim()
    .max(254, "Email address is too long.")
    .pipe(z.email("Please enter a valid reply-to email address.")),
  subject: z
    .string()
    .trim()
    .min(2, "Please add a brief subject.")
    .max(160, "Subject must be 160 characters or fewer."),
  message: z
    .string()
    .trim()
    .min(10, "Please enter a message of at least 10 characters.")
    .max(5000, "Message must be 5,000 characters or fewer."),
  botField: z.string().optional().default(""),
});

export interface ContactApiResponse {
  ok: boolean;
  error?: string;
  fieldErrors?: {
    name?: string;
    email?: string;
    subject?: string;
    message?: string;
  };
}

function getClientIp(req: NextApiRequest): string {
  const netlifyIp = req.headers["x-nf-client-connection-ip"];
  if (typeof netlifyIp === "string" && netlifyIp.trim().length > 0) {
    return netlifyIp.trim();
  }

  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim().length > 0) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) {
      return first;
    }
  } else if (Array.isArray(forwarded) && forwarded[0]) {
    return forwarded[0].trim();
  }

  return req.socket.remoteAddress ?? "unknown";
}

function isRateLimited(ip: string, now: number): boolean {
  if (rateLimitStore.size > 500) {
    for (const [key, bucket] of rateLimitStore.entries()) {
      if (bucket.resetAt <= now) {
        rateLimitStore.delete(key);
      }
    }
  }

  const existing = rateLimitStore.get(ip);
  if (!existing || existing.resetAt <= now) {
    rateLimitStore.set(ip, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    });
    return false;
  }

  if (existing.count >= RATE_LIMIT_MAX_REQUESTS) {
    return true;
  }

  existing.count += 1;
  return false;
}

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildEmailHtml(params: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): string {
  const safeName = escapeHtml(params.name);
  const safeEmail = escapeHtml(params.email);
  const safeSubject = escapeHtml(params.subject);
  const safeMessage = escapeHtml(params.message).replace(/\r?\n/g, "<br />");

  return [
    `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #11151d; line-height: 1.6; max-width: 600px;">`,
    `  <p style="font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: #1d4ed8; margin: 0 0 8px;">jasonmichelson.me · Contact Form</p>`,
    `  <h2 style="margin: 0 0 16px; font-size: 20px; font-weight: 600; color: #11151d;">${safeSubject}</h2>`,
    `  <table style="width: 100%; border-collapse: collapse; margin-bottom: 18px; font-size: 14px;">`,
    `    <tr>`,
    `      <td style="padding: 6px 12px 6px 0; color: #525d70; width: 90px; vertical-align: top;">From</td>`,
    `      <td style="padding: 6px 0; color: #11151d; font-weight: 500;">${safeName}</td>`,
    `    </tr>`,
    `    <tr>`,
    `      <td style="padding: 6px 12px 6px 0; color: #525d70; vertical-align: top;">Reply-To</td>`,
    `      <td style="padding: 6px 0;"><a href="mailto:${safeEmail}" style="color: #1d4ed8;">${safeEmail}</a></td>`,
    `    </tr>`,
    `  </table>`,
    `  <div style="padding: 16px; background: #f7f6f2; border: 1px solid #d6dce5; border-radius: 8px; font-size: 14.5px; color: #11151d;">`,
    `    ${safeMessage}`,
    `  </div>`,
    `</div>`,
  ].join("\n");
}

function buildEmailText(params: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): string {
  return [
    "New message from jasonmichelson.me",
    "",
    `From: ${params.name}`,
    `Reply-To: ${params.email}`,
    `Subject: ${params.subject}`,
    "",
    params.message,
  ].join("\n");
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ContactApiResponse>,
): Promise<void> {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.status(405).json({ ok: false, error: "Method not allowed." });
    return;
  }

  const clientIp = getClientIp(req);
  if (isRateLimited(clientIp, Date.now())) {
    res.status(429).json({
      ok: false,
      error:
        "Too many messages sent recently. Please wait a few minutes and try again.",
    });
    return;
  }

  const parsed = contactPayloadSchema.safeParse(req.body);
  if (!parsed.success) {
    const flattened = z.flattenError(parsed.error).fieldErrors;
    res.status(400).json({
      ok: false,
      error: "Please check the highlighted fields and try again.",
      fieldErrors: {
        name: flattened.name?.[0],
        email: flattened.email?.[0],
        subject: flattened.subject?.[0],
        message: flattened.message?.[0],
      },
    });
    return;
  }

  // Silently accept honeypot submissions to avoid alerting bots.
  if (parsed.data.botField.trim().length > 0) {
    res.status(200).json({ ok: true });
    return;
  }

  const apiKey = env.RESEND_API_KEY;
  const toEmail = env.CONTACT_TO_EMAIL;

  if (!apiKey || !toEmail) {
    console.error(
      "Contact API misconfigured: missing RESEND_API_KEY or CONTACT_TO_EMAIL environment variable.",
    );
    res.status(503).json({
      ok: false,
      error:
        "Direct email delivery is not configured yet. Please reach out via LinkedIn in the meantime.",
    });
    return;
  }

  const fromAddress = env.CONTACT_FROM_EMAIL ?? DEFAULT_FROM_ADDRESS;
  const sanitizedName = sanitizeHeaderValue(parsed.data.name);
  const sanitizedEmail = sanitizeHeaderValue(parsed.data.email);
  const sanitizedSubject = sanitizeHeaderValue(parsed.data.subject);

  try {
    const resendResponse = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [toEmail],
        reply_to: sanitizedEmail,
        subject: `[jasonmichelson.me] ${sanitizedSubject}`,
        text: buildEmailText({
          name: sanitizedName,
          email: sanitizedEmail,
          subject: sanitizedSubject,
          message: parsed.data.message,
        }),
        html: buildEmailHtml({
          name: sanitizedName,
          email: sanitizedEmail,
          subject: sanitizedSubject,
          message: parsed.data.message,
        }),
      }),
    });

    if (!resendResponse.ok) {
      const errorBody = await resendResponse.text();
      console.error(
        `Resend API request failed with HTTP ${resendResponse.status}: ${errorBody}`,
      );
      res.status(502).json({
        ok: false,
        error:
          "Unable to send your message right now. Please try again shortly or reach out via LinkedIn.",
      });
      return;
    }

    res.status(200).json({ ok: true });
  } catch (error) {
    console.error("Failed to send contact email via Resend:", error);
    res.status(502).json({
      ok: false,
      error:
        "Unable to send your message right now. Please try again shortly or reach out via LinkedIn.",
    });
  }
}
