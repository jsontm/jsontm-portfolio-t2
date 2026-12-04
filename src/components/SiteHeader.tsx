import Link from "next/link";
import { useEffect, useState } from "react";
import { RESUME } from "~/data/resume";
import { cx } from "~/lib/cx";
import { useTheme } from "~/lib/theme";
import {
  CloseIcon,
  MenuIcon,
  MoonIcon,
  PrinterIcon,
  SunIcon,
} from "./Icons";
import styles from "./SiteHeader.module.css";

export type NavSectionId =
  | "experience"
  | "writing-code"
  | "education"
  | "credentials"
  | "contact";

interface NavItem {
  readonly id: NavSectionId;
  readonly label: string;
  readonly href: string;
  readonly isRoute?: boolean;
}

const NAV_ITEMS: ReadonlyArray<NavItem> = [
  { id: "experience", label: "Experience", href: "/#experience" },
  { id: "writing-code", label: "Writing & Code", href: "/#writing-code" },
  { id: "education", label: "Education", href: "/#education" },
  { id: "credentials", label: "Credentials", href: "/#credentials" },
  { id: "contact", label: "Contact", href: "/contact", isRoute: true },
];

const SCROLL_SPY_IDS: ReadonlyArray<NavSectionId> = [
  "experience",
  "writing-code",
  "education",
  "credentials",
  "contact",
];

interface SiteHeaderProps {
  activePage: "home" | "contact";
  onPrint?: () => void;
}

export function SiteHeader({ activePage, onPrint }: SiteHeaderProps) {
  const { theme, mounted, toggleTheme } = useTheme();
  const [scrollSection, setScrollSection] = useState<NavSectionId | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeSection: NavSectionId | null =
    activePage === "contact" ? "contact" : scrollSection;

  useEffect(() => {
    if (activePage !== "home") {
      return;
    }

    let rafId = 0;

    const computeActiveSection = () => {
      const scrollY = window.scrollY;
      const viewportHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;

      if (scrollY < 140) {
        setScrollSection(null);
        return;
      }

      if (scrollY + viewportHeight >= documentHeight - 48) {
        setScrollSection("contact");
        return;
      }

      const activationOffset = 140;
      let current: NavSectionId | null = null;

      for (const id of SCROLL_SPY_IDS) {
        const element = document.getElementById(id);
        if (!element) {
          continue;
        }
        const rect = element.getBoundingClientRect();
        if (rect.top <= activationOffset) {
          current = id;
        }
      }

      setScrollSection(current);
    };

    const scheduleCompute = () => {
      if (rafId !== 0) {
        return;
      }
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        computeActiveSection();
      });
    };

    scheduleCompute();
    window.addEventListener("scroll", scheduleCompute, { passive: true });
    window.addEventListener("resize", scheduleCompute, { passive: true });

    return () => {
      window.removeEventListener("scroll", scheduleCompute);
      window.removeEventListener("resize", scheduleCompute);
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [activePage]);

  useEffect(() => {
    if (!mobileMenuOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  const handlePrintClick = () => {
    setMobileMenuOpen(false);
    if (onPrint) {
      onPrint();
    } else if (typeof window !== "undefined") {
      window.print();
    }
  };

  const nextThemeLabel =
    mounted && theme === "light"
      ? "Switch to dark theme"
      : "Switch to light theme";

  return (
    <header className={cx(styles.header, "no-print")}>
      <div className={styles.inner}>
        <Link
          href="/"
          id="nav-brand-link"
          className={styles.brand}
          onClick={() => setMobileMenuOpen(false)}
        >
          <span className={styles.monogram} aria-hidden="true">
            {RESUME.profile.monogram}
          </span>
          <span className={styles.brandName}>{RESUME.profile.name}</span>
        </Link>

        <nav className={styles.desktopNav} aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            const isSamePageHash = activePage === "home" && !item.isRoute;
            const className = cx(
              styles.navLink,
              isActive && styles.navLinkActive,
            );

            if (isSamePageHash) {
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  id={`nav-link-${item.id}`}
                  className={className}
                  aria-current={isActive ? "location" : undefined}
                >
                  {item.label}
                </a>
              );
            }

            return (
              <Link
                key={item.id}
                href={item.href}
                id={`nav-link-${item.id}`}
                className={className}
                aria-current={isActive ? "location" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className={styles.utilities}>
          {activePage === "home" && (
            <button
              type="button"
              id="nav-print-button"
              className={styles.printButton}
              onClick={handlePrintClick}
            >
              <PrinterIcon size={15} />
              <span>Print / PDF</span>
            </button>
          )}

          <button
            type="button"
            id="theme-toggle-button"
            className={styles.iconButton}
            onClick={toggleTheme}
            aria-label={nextThemeLabel}
            title={nextThemeLabel}
          >
            {mounted && theme === "light" ? (
              <MoonIcon size={16} />
            ) : (
              <SunIcon size={16} />
            )}
          </button>

          <button
            type="button"
            id="mobile-menu-button"
            className={cx(styles.iconButton, styles.mobileMenuTrigger)}
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {mobileMenuOpen ? <CloseIcon size={18} /> : <MenuIcon size={18} />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div id="mobile-nav-drawer" className={styles.mobileDrawer}>
          <nav className={styles.mobileNav} aria-label="Mobile Primary">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              const isSamePageHash = activePage === "home" && !item.isRoute;
              const className = cx(
                styles.mobileNavLink,
                isActive && styles.mobileNavLinkActive,
              );

              if (isSamePageHash) {
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    id={`mobile-nav-link-${item.id}`}
                    className={className}
                    aria-current={isActive ? "location" : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {item.label}
                  </a>
                );
              }

              return (
                <Link
                  key={item.id}
                  href={item.href}
                  id={`mobile-nav-link-${item.id}`}
                  className={className}
                  aria-current={isActive ? "location" : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.label}
                </Link>
              );
            })}
            {activePage === "home" && (
              <button
                type="button"
                id="mobile-print-button"
                className={styles.mobilePrintButton}
                onClick={handlePrintClick}
              >
                <PrinterIcon size={15} />
                <span>Print / Save as PDF</span>
              </button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
