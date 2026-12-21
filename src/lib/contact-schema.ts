import { z } from "zod";

const HEADER_INJECTION_RE = /[\r\n\u0000]/;

export const CONTACT_LIMITS = {
  nameMax: 80,
  emailMax: 254,
  messageMax: 2000,
  payloadMaxBytes: 16_384,
} as const;

export const contactPayloadSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Please enter your name.")
      .max(CONTACT_LIMITS.nameMax, `Name must be ${CONTACT_LIMITS.nameMax} characters or fewer.`)
      .refine((v) => !HEADER_INJECTION_RE.test(v), "Invalid characters in name."),
    email: z
      .string()
      .trim()
      .min(3, "Please enter a valid email address.")
      .max(CONTACT_LIMITS.emailMax, `Email must be ${CONTACT_LIMITS.emailMax} characters or fewer.`)
      .email("Please enter a valid email address.")
      .refine((v) => !HEADER_INJECTION_RE.test(v), "Invalid characters in email."),
    message: z
      .string()
      .trim()
      .min(10, "Please write a short message (at least 10 characters).")
      .max(
        CONTACT_LIMITS.messageMax,
        `Message must be ${CONTACT_LIMITS.messageMax} characters or fewer.`,
      )
      .refine((v) => !v.includes("\u0000"), "Invalid characters in message."),
    /** Hidden honeypot field — must stay empty for real visitors. */
    company: z.string().max(200).optional().default(""),
    /** Cloudflare Turnstile client token verified server-side. */
    turnstileToken: z.string().max(4096).optional().default(""),
  })
  .strict();

export type ContactPayload = z.infer<typeof contactPayloadSchema>;
