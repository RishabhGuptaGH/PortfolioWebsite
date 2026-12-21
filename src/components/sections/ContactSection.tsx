"use client";

import { useState } from "react";
import { siteConfig } from "@/data/site";
import { PondRippleSurface } from "@/components/effects/PondRipple";
import { ContactForm } from "@/components/sections/ContactForm";
import { MaskHeadingReveal } from "@/components/motion/ScrollReveal";
import { ArrowUpRightIcon } from "@/components/ui/Icons";

interface ContactSectionProps {
  turnstileSiteKey: string;
  cspNonce?: string;
}

export function ContactSection({ turnstileSiteKey, cspNonce }: ContactSectionProps) {
  const [successPulseCount, setSuccessPulseCount] = useState(0);

  return (
    <PondRippleSurface
      successPulseCount={successPulseCount}
      className="relative overflow-hidden border-t border-white/8 py-[var(--spacing-section)]"
    >
      <section
        id="contact"
        aria-labelledby="contact-heading"
        className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-14"
      >
        <div className="flex flex-col justify-between gap-8 lg:col-span-5">
          <div className="space-y-5">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#F472B6]">
              Contact
            </p>
            <MaskHeadingReveal>
              <h2
                id="contact-heading"
                className="font-display text-[clamp(2rem,4.4vw,3.6rem)] font-medium leading-[1.06] tracking-[-0.03em] text-[#f4f5fa]"
              >
                Let&apos;s build something thoughtful.
              </h2>
            </MaskHeadingReveal>
            <p className="max-w-[46ch] text-base leading-relaxed text-[#d0d4e6]">
              Have a project, role, or collaboration in mind? Send a message here or reach out directly. Tap or click anywhere on the dusk water backdrop for a ripple.
            </p>
          </div>

          <div className="glass-panel space-y-4 p-6">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#FDBA74]">
              Direct email
            </p>
            <a
              href={`mailto:${siteConfig.email}`}
              className="group inline-flex items-center gap-2 font-display text-xl font-medium text-[#f4f5fa] transition-colors hover:text-[#FB923C]"
            >
              <span>{siteConfig.email}</span>
              <ArrowUpRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
            <p className="text-xs leading-relaxed text-[#989eb6]">
              No phone number or street address is published here. Form submissions are validated, rate-limited, and never logged.
            </p>
          </div>
        </div>

        <div className="glass-panel p-6 sm:p-8 lg:col-span-7">
          <ContactForm
            turnstileSiteKey={turnstileSiteKey}
            cspNonce={cspNonce}
            onSuccessRipple={() => setSuccessPulseCount((n) => n + 1)}
          />
        </div>
      </section>
    </PondRippleSurface>
  );
}
