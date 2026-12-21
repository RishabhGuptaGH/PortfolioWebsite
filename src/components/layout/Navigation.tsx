"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { siteConfig } from "@/data/site";
import { usePageTransition } from "@/components/providers/TransitionProvider";
import { CloseIcon, MenuIcon } from "@/components/ui/Icons";
import { LiquidGlassSurface } from "@/components/ui/LiquidGlass";
import { usePrefersReducedMotion } from "@/lib/reduced-motion";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { id: "work", label: "Work", href: "/#work", routeHref: "/work" },
  { id: "about", label: "About", href: "/#about" },
  { id: "skills", label: "Skills", href: "/#skills" },
  { id: "contact", label: "Contact", href: "/#contact" },
] as const;

export function Navigation() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const reducedMotion = usePrefersReducedMotion();
  const { navigateWithSilk } = usePageTransition();

  const [hidden, setHidden] = useState(false);
  const [activeSection, setActiveSection] = useState<string>(isHome ? "work" : "");
  const [mobileOpen, setMobileOpen] = useState(false);

  // Hide on scroll down, return on scroll up
  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const currentY = window.scrollY;
        const delta = currentY - lastY;
        if (mobileOpen || currentY < 96) {
          setHidden(false);
        } else if (delta > 8) {
          setHidden(true);
        } else if (delta < -6) {
          setHidden(false);
        }
        lastY = currentY;
        ticking = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [mobileOpen]);

  // Active section highlight on home page
  const effectiveActiveSection = isHome
    ? activeSection
    : pathname.startsWith("/work")
      ? "work"
      : "";

  useEffect(() => {
    if (!isHome) return;

    const sectionIds = ["hero", "work", "about", "skills", "contact"];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const top = visible[0]?.target?.id;
        if (top) {
          setActiveSection(top === "hero" ? "" : top);
        }
      },
      {
        rootMargin: "-25% 0px -45% 0px",
        threshold: [0.1, 0.25, 0.5, 0.75],
      },
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [isHome]);

  // Close mobile menu on Escape or resize to desktop
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 768) setMobileOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [mobileOpen]);

  const handleMainNavClick = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>, href: string, isRouteSwitch: boolean) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
        return;
      }
      setMobileOpen(false);
      if (isRouteSwitch) {
        event.preventDefault();
        navigateWithSilk(href);
      }
    },
    [navigateWithSilk],
  );

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-4 z-40 flex justify-center px-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          hidden && !mobileOpen ? "-translate-y-24" : "translate-y-0",
        )}
      >
        <LiquidGlassSurface className="flex w-full max-w-2xl items-center justify-between gap-2 rounded-full px-3 py-2 sm:w-auto sm:gap-6 sm:px-4">
          <Link
            href="/"
            onClick={(e) => handleMainNavClick(e, "/", pathname !== "/")}
            className="relative z-10 inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-sm font-medium text-[#f4f5fa] transition-colors hover:text-[#22D3EE]"
            aria-label={`${siteConfig.name} home`}
          >
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#22D3EE] font-mono text-[11px] font-semibold text-[#05060A]">
              {siteConfig.monogram}
            </span>
            <span className="font-display tracking-tight">{siteConfig.name}</span>
          </Link>

          <nav aria-label="Primary" className="relative z-10 hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => {
              const targetHref =
                item.id === "work" && !isHome ? "/work" : isHome ? `#${item.id}` : item.href;
              const isRouteSwitch =
                (item.id === "work" && pathname === "/work") ||
                (!isHome && targetHref === "/work") ||
                (!isHome && targetHref.startsWith("/#"));
              const isActive = effectiveActiveSection === item.id;

              return (
                <Link
                  key={item.id}
                  href={targetHref}
                  onClick={(e) =>
                    handleMainNavClick(
                      e,
                      targetHref,
                      !isHome && isRouteSwitch && !targetHref.startsWith("#"),
                    )
                  }
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "relative rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors duration-200",
                    isActive
                      ? "text-[#f4f5fa]"
                      : "text-[#bcc1d6] hover:text-[#f4f5fa]",
                  )}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 -z-10 rounded-full border border-white/15 bg-white/12"
                    />
                  )}
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="relative z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/8 text-[#f4f5fa] md:hidden"
          >
            {mobileOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </LiquidGlassSurface>
      </header>

      {/* Full-screen mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className="fixed inset-0 z-30 flex flex-col justify-between bg-[#05060A]/96 px-6 pb-10 pt-28 backdrop-blur-2xl md:hidden"
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: reducedMotion ? 0.12 : 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <nav aria-label="Mobile primary" className="flex flex-col gap-2">
              {NAV_ITEMS.map((item) => {
                const targetHref =
                  item.id === "work" && !isHome ? "/work" : isHome ? `#${item.id}` : item.href;
                const isRouteSwitch = !isHome && !targetHref.startsWith("#");

                return (
                  <Link
                    key={item.id}
                    href={targetHref}
                    onClick={(e) => handleMainNavClick(e, targetHref, isRouteSwitch)}
                    className="border-b border-white/10 py-5 font-display text-3xl font-medium tracking-tight text-[#f4f5fa] transition-colors hover:text-[#22D3EE]"
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/work"
                onClick={(e) => handleMainNavClick(e, "/work", pathname !== "/work")}
                className="border-b border-white/10 py-5 font-display text-3xl font-medium tracking-tight text-[#a78bfa] transition-colors hover:text-[#22D3EE]"
              >
                All Projects
              </Link>
            </nav>

            <div className="space-y-2 text-sm text-[#bcc1d6]">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#989eb6]">
                Direct contact
              </p>
              <a
                href={`mailto:${siteConfig.email}`}
                className="inline-block text-base font-medium text-[#f4f5fa] underline decoration-white/30 underline-offset-4 hover:text-[#22D3EE]"
              >
                {siteConfig.email}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
