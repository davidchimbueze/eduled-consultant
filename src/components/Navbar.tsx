"use client";

import { useState } from "react";

interface NavbarProps {
  onBookSession: (focusPillar?: string) => void;
}

const NAV_LINKS = [
  { label: "How We Work", href: "#how-we-work" },
  { label: "Institutional Impact", href: "#institutional-impact" },
  { label: "About Consultant", href: "#about-consultant" },
];

export function Navbar({ onBookSession }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FBF9F5]/95 backdrop-blur-sm border-b border-[#E5E0D5]/60">
      <div className="mx-auto flex h-[88px] max-w-[1440px] items-center justify-between px-6 md:px-12 xl:px-[140px]">
        {/* Brand Identity */}
        <a href="#" className="flex items-center gap-3 group">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#0F172A] text-white font-sans text-base font-bold tracking-tight transition-transform group-hover:scale-[1.02]">
            EC
          </div>
          <div className="flex flex-col leading-tight">
            <span className="font-serif text-[15px] font-bold tracking-wide text-[#0F172A]">
              EDULED CONSULTANT
            </span>
            <span className="font-sans text-[11px] font-medium text-[#64748B]">
              Educational Strategy &amp; Advisory
            </span>
          </div>
        </a>

        {/* Desktop Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-8"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap font-sans text-sm font-medium text-[#334155] transition-colors hover:text-[#0F172A]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Desktop CTA + Mobile Toggle */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onBookSession()}
            className="hidden sm:inline-flex h-[45px] shrink-0 whitespace-nowrap items-center justify-center rounded-lg bg-[#0F172A] px-5 font-sans text-sm font-normal text-white transition-colors hover:bg-[#1E293B] cursor-pointer"
          >
            Book a session
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-lg border border-[#E5E0D5] bg-white text-[#0F172A] cursor-pointer"
          >
            {mobileOpen ? (
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            ) : (
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E5E0D5] bg-[#FBF9F5] px-6 py-4 space-y-3">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block py-2 font-sans text-sm font-medium text-[#334155] hover:text-[#0F172A]"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onBookSession();
            }}
            className="w-full h-[45px] rounded-lg bg-[#0F172A] px-5 font-sans text-sm font-medium text-white hover:bg-[#1E293B] cursor-pointer"
          >
            Book a session
          </button>
        </div>
      )}
    </header>
  );
}
