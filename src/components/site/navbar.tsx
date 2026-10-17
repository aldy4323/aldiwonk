import { useState, useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { MessageCircle, Menu, X, ShieldCheck, Sparkles, UserCheck } from "lucide-react";
import { getWaConsultLink } from "@/lib/site";
import { useMarketingConfig } from "@/lib/content-store";
import type { TestId } from "@/components/site/diagnostic";
import logoImg from "@/assets/logo.png";

interface NavbarProps {
  onOpenDiagnostic?: (testId?: TestId) => void;
}

export function Navbar({ onOpenDiagnostic }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const marketingConfig = useMarketingConfig();
  const waConsultLink = getWaConsultLink(undefined, marketingConfig);

  const handleWaConsultClick = (e: React.MouseEvent) => {
    e.preventDefault();
    const freshLink = getWaConsultLink(undefined, marketingConfig);
    window.open(freshLink, "_blank", "noopener,noreferrer");
  };

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          setScrolled(window.scrollY > 20);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navItems = [
    { label: "Diagnostik", id: "diagnostik" },
    { label: "Metodologi", id: "metode" },
    { label: "Praktisi", id: "praktisi" },
    { label: "Studi Kasus", id: "studi-kasus" },
    { label: "FAQ", id: "faq" },
  ];

  const handleNavClick = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -76;
      const y = element.getBoundingClientRect().top + window.scrollY + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-[background-color,border-color,box-shadow,padding] duration-300 ${
        scrolled
          ? "bg-navy/95 backdrop-blur-md border-b border-ivory/15 shadow-lg shadow-black/20 text-ivory py-2.5 sm:py-3"
          : "bg-navy border-b border-ivory/10 text-ivory py-3 sm:py-4"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-3.5 sm:px-6">
        {/* Brand / Logo */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick("hero");
          }}
          className="group flex items-center gap-2 sm:gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded min-w-0 pr-1 sm:pr-0"
        >
          <img
            src={logoImg}
            alt="AWA Logo"
            width={40}
            height={40}
            className="h-8 w-8 xs:h-9 xs:w-9 sm:h-10 sm:w-10 object-contain rounded-lg border border-gold/30 shadow-sm transition-transform duration-300 group-hover:scale-105 shrink-0"
          />
          <div className="flex flex-col min-w-0">
            <span className="font-display text-sm xs:text-base sm:text-lg font-bold tracking-tight text-ivory transition-colors group-hover:text-gold leading-snug truncate">
              Aldi Wonk Aksan
            </span>
            <span className="font-mono text-[7.5px] xs:text-[8.5px] sm:text-[9px] tracking-[0.1em] sm:tracking-[0.2em] text-gold uppercase opacity-90 truncate">
              Trauma Recovery Specialist
            </span>
          </div>
        </a>

        {/* Desktop Navigation Links */}
        <nav className="hidden items-center space-x-1 md:flex" aria-label="Main Navigation">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className="rounded-md px-3 py-1.5 text-sm font-medium text-ivory/80 transition-colors hover:bg-ivory/10 hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold min-h-[36px]"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Desktop CTA Action Buttons */}
        <div className="hidden items-center space-x-2 lg:space-x-3 md:flex">
          <Button
            size="sm"
            onClick={() => onOpenDiagnostic?.("luka-batin")}
            className="bg-gold text-navy font-semibold hover:bg-gold-soft shadow-sm"
          >
            <Sparkles aria-hidden="true" className="size-3.5 mr-1" /> Test Gratis
          </Button>

          <Button
            asChild
            size="sm"
            variant="outline"
            className="border-ivory/30 bg-transparent text-ivory hover:bg-ivory/10 hover:text-ivory"
          >
            <a
              href={waConsultLink}
              onClick={handleWaConsultClick}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle aria-hidden="true" className="size-3.5 mr-1 text-gold" /> Konsultasi WA
            </a>
          </Button>

          <Button
            asChild
            size="sm"
            variant="ghost"
            className="text-ivory/70 hover:bg-ivory/10 hover:text-gold px-2.5 min-h-[44px] min-w-[44px] inline-flex items-center justify-center focus-visible:ring-2 focus-visible:ring-gold"
            aria-label="Portal Admin"
            title="Portal Admin"
          >
            <Link to="/admin" aria-label="Portal Admin">
              <UserCheck aria-hidden="true" className="size-4" />
            </Link>
          </Button>
        </div>

        {/* Mobile Hamburger Toggle Button */}
        <div className="flex items-center gap-1.5 sm:gap-2 md:hidden shrink-0">
          <Button
            size="sm"
            onClick={() => onOpenDiagnostic?.("luka-batin")}
            className="bg-gold text-navy text-[11px] xs:text-xs font-semibold px-2.5 xs:px-3 py-1 sm:py-1.5 hover:bg-gold-soft h-8 sm:h-9 min-h-[32px] whitespace-nowrap"
          >
            Test Gratis
          </Button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="inline-flex items-center justify-center rounded-md p-1.5 sm:p-2 text-ivory hover:bg-ivory/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold min-h-[38px] min-w-[38px] sm:min-h-[44px] sm:min-w-[44px]"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? (
              <X aria-hidden="true" className="size-5 sm:size-6 text-gold" />
            ) : (
              <Menu aria-hidden="true" className="size-5 sm:size-6 text-ivory" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="border-b border-ivory/15 bg-navy-soft px-6 pt-4 pb-6 md:hidden animate-in slide-in-from-top duration-200">
          <div className="flex flex-col space-y-3">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className="flex items-center justify-between rounded-md px-3 py-2 text-left text-base font-medium text-ivory/90 hover:bg-navy hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                <span>{item.label}</span>
                <span aria-hidden="true" className="font-mono text-xs text-gold/60">
                  →
                </span>
              </button>
            ))}

            <div className="my-2 rule-line" />

            <div className="flex flex-col gap-2.5 pt-1">
              <Button
                asChild
                size="lg"
                className="w-full bg-gold text-navy font-semibold hover:bg-gold-soft justify-center"
              >
                <a
                  href={waConsultLink}
                  onClick={handleWaConsultClick}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle aria-hidden="true" className="size-4 mr-2" /> Chat Privat via
                  WhatsApp
                </a>
              </Button>

              <div className="flex items-center justify-between pt-2">
                <span className="flex items-center gap-1.5 text-xs text-ivory/60">
                  <ShieldCheck aria-hidden="true" className="size-3.5 text-gold" /> 100% Privasi
                  Terjaga
                </span>
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-1 text-xs text-gold hover:underline focus-visible:ring-2 focus-visible:ring-gold rounded px-1"
                >
                  <UserCheck aria-hidden="true" className="size-3.5" /> Portal Admin
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
