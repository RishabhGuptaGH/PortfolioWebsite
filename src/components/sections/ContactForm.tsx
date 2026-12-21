"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { CONTACT_LIMITS } from "@/lib/contact-schema";
import { CheckCircleIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/utils";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme?: "dark" | "light" | "auto";
          callback?: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
        },
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

interface ContactFormProps {
  turnstileSiteKey: string;
  cspNonce?: string;
  onSuccessRipple: () => void;
}

type FieldErrors = Partial<Record<"name" | "email" | "message" | "form", string[]>>;

export function ContactForm({
  turnstileSiteKey,
  cspNonce,
  onSuccessRipple,
}: ContactFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [company, setCompany] = useState(""); // honeypot
  const [turnstileToken, setTurnstileToken] = useState("");
  const [scriptLoaded, setScriptLoaded] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const turnstileRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!turnstileSiteKey || !scriptLoaded || !turnstileRef.current || !window.turnstile) {
      return;
    }
    if (widgetIdRef.current) return;

    widgetIdRef.current = window.turnstile.render(turnstileRef.current, {
      sitekey: turnstileSiteKey,
      theme: "dark",
      callback: (token: string) => setTurnstileToken(token),
      "expired-callback": () => setTurnstileToken(""),
      "error-callback": () => setTurnstileToken(""),
    });

    return () => {
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [scriptLoaded, turnstileSiteKey]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setStatusMessage(null);
    setErrorMessage(null);
    setFieldErrors({});

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          message,
          company,
          turnstileToken,
        }),
      });

      const data = (await response.json()) as {
        ok: boolean;
        message: string;
        fieldErrors?: FieldErrors;
      };

      if (!response.ok || !data.ok) {
        setErrorMessage(data.message || "Unable to send your message. Please try again.");
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        if (widgetIdRef.current && window.turnstile) {
          window.turnstile.reset(widgetIdRef.current);
          setTurnstileToken("");
        }
        return;
      }

      setStatusMessage(data.message);
      setName("");
      setEmail("");
      setMessage("");
      setCompany("");
      setTurnstileToken("");
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.reset(widgetIdRef.current);
      }
      onSuccessRipple();
    } catch {
      setErrorMessage("A network error occurred. Please try again or email directly.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {turnstileSiteKey && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          strategy="lazyOnload"
          nonce={cspNonce}
          onLoad={() => setScriptLoaded(true)}
        />
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* Hidden honeypot field for bots */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed -left-[9999px] top-auto h-0 w-0 overflow-hidden opacity-0"
        >
          <label htmlFor="contact-company">Company</label>
          <input
            id="contact-company"
            name="company"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="contact-name" className="text-sm font-medium text-[#f4f5fa]">
              Name
            </label>
            <span className="font-mono text-[11px] text-[#989eb6]">
              {name.length}/{CONTACT_LIMITS.nameMax}
            </span>
          </div>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            maxLength={CONTACT_LIMITS.nameMax}
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? "contact-name-error" : undefined}
            className={cn(
              "w-full rounded-2xl border bg-[#070910]/85 px-4 py-3 text-base text-[#f4f5fa] placeholder:text-[#7f869f] transition-colors focus:border-[#FB923C]",
              fieldErrors.name ? "border-rose-400/70" : "border-white/15 hover:border-white/25",
            )}
            placeholder="Your name"
          />
          {fieldErrors.name && (
            <p id="contact-name-error" role="alert" className="text-xs text-rose-300">
              {fieldErrors.name[0]}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="contact-email" className="block text-sm font-medium text-[#f4f5fa]">
            Email
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            maxLength={CONTACT_LIMITS.emailMax}
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "contact-email-error" : undefined}
            className={cn(
              "w-full rounded-2xl border bg-[#070910]/85 px-4 py-3 text-base text-[#f4f5fa] placeholder:text-[#7f869f] transition-colors focus:border-[#FB923C]",
              fieldErrors.email ? "border-rose-400/70" : "border-white/15 hover:border-white/25",
            )}
            placeholder="you@example.com"
          />
          {fieldErrors.email && (
            <p id="contact-email-error" role="alert" className="text-xs text-rose-300">
              {fieldErrors.email[0]}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="contact-message" className="text-sm font-medium text-[#f4f5fa]">
              Message
            </label>
            <span className="font-mono text-[11px] text-[#989eb6]">
              {message.length}/{CONTACT_LIMITS.messageMax}
            </span>
          </div>
          <textarea
            id="contact-message"
            name="message"
            required
            rows={5}
            maxLength={CONTACT_LIMITS.messageMax}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            aria-invalid={Boolean(fieldErrors.message)}
            aria-describedby={fieldErrors.message ? "contact-message-error" : undefined}
            className={cn(
              "w-full resize-y rounded-2xl border bg-[#070910]/85 px-4 py-3 text-base text-[#f4f5fa] placeholder:text-[#7f869f] transition-colors focus:border-[#FB923C]",
              fieldErrors.message ? "border-rose-400/70" : "border-white/15 hover:border-white/25",
            )}
            placeholder="Tell me a little about the project, timeline, or role..."
          />
          {fieldErrors.message && (
            <p id="contact-message-error" role="alert" className="text-xs text-rose-300">
              {fieldErrors.message[0]}
            </p>
          )}
        </div>

        {turnstileSiteKey ? (
          <div ref={turnstileRef} className="min-h-[65px]" />
        ) : (
          <p className="font-mono text-[11px] text-[#989eb6]">
            Turnstile verification slot — configure <code className="text-[#d6dae8]">TURNSTILE_SITE_KEY</code> in production.
          </p>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="rounded-2xl border border-rose-400/40 bg-rose-950/45 px-4 py-3 text-sm text-rose-200"
          >
            {errorMessage}
          </div>
        )}

        {statusMessage && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-start gap-3 rounded-2xl border border-[#FB923C]/45 bg-[#FB923C]/12 px-4 py-3.5 text-sm text-[#fff3e6]"
          >
            <CheckCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#FB923C]" />
            <span>{statusMessage}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center rounded-full border border-white/25 bg-gradient-to-r from-[#FB923C]/85 to-[#F472B6]/80 px-7 py-3.5 text-base font-semibold text-[#05060A] shadow-[0_14px_34px_-16px_rgba(251,146,60,0.6)] transition-all duration-200 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {submitting ? "Sending message..." : "Send message"}
        </button>
      </form>
    </>
  );
}
