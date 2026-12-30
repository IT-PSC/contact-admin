"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { AdminPublic } from "@/lib/backend";
import { mediaUrl } from "@/lib/client-api";
import { LanguageToggle } from "./LanguageToggle";
import { useLocale } from "./LocaleProvider";
import { LogoutButton } from "./LogoutButton";

export function AdminShell({
  children,
  admin,
}: {
  children: React.ReactNode;
  admin?: AdminPublic | null;
}) {
  const pathname = usePathname();
  const { t } = useLocale();
  const [menuOpen, setMenuOpen] = useState(false);
  const profileActive = pathname === "/profile" || pathname.startsWith("/profile/");
  const initial = (admin?.name || "A").trim().slice(0, 1).toUpperCase();
  const photoSrc = mediaUrl(admin?.photoUrl);

  const nav = [
    { href: "/employees", label: t.shell.employees, hint: t.shell.employeesHint },
    {
      href: "/departments",
      label: t.shell.departments,
      hint: t.shell.departmentsHint,
    },
    { href: "/settings", label: t.shell.company, hint: t.shell.companyHint },
  ];

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  function HamburgerButton({ className = "" }: { className?: string }) {
    return (
      <button
        type="button"
        className={`flex h-10 w-10 items-center justify-center rounded-xl border border-[rgba(216,156,19,0.22)] bg-black/25 text-[#EED89D] transition hover:border-[rgba(216,156,19,0.4)] hover:bg-[rgba(216,156,19,0.08)] lg:hidden ${className}`}
        aria-label={menuOpen ? t.common.close : t.shell.contactAdmin}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span className="relative block h-3.5 w-4" aria-hidden>
          <span
            className={`absolute left-0 block h-0.5 w-4 rounded-full bg-current transition ${
              menuOpen ? "top-1.5 rotate-45" : "top-0"
            }`}
          />
          <span
            className={`absolute left-0 top-1.5 block h-0.5 w-4 rounded-full bg-current transition ${
              menuOpen ? "opacity-0" : "opacity-100"
            }`}
          />
          <span
            className={`absolute left-0 block h-0.5 w-4 rounded-full bg-current transition ${
              menuOpen ? "top-1.5 -rotate-45" : "top-3"
            }`}
          />
        </span>
      </button>
    );
  }

  function ProfileLink({ compact = false }: { compact?: boolean }) {
    return (
      <Link
        href="/profile"
        className={`group relative flex items-center gap-3 border-b pb-2 transition duration-200 ${
          compact ? "max-w-none gap-1.5 px-1 py-1" : "max-w-[320px]"
        } ${
          profileActive
            ? "border-[#D89C13]"
            : "border-transparent hover:border-[#D89C13]/55"
        }`}
        title={t.shell.profile}
      >
        <span
          className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[linear-gradient(145deg,#1a1a1a_0%,#D89C13_100%)] font-bold text-[#252525] shadow-[0_0_0_1px_rgba(216,156,19,0.35)] ${
            compact ? "h-7 w-7 text-[10px]" : "h-10 w-10 text-[14px]"
          }`}
        >
          {photoSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photoSrc}
              alt={admin?.name || t.shell.profile}
              className="h-full w-full object-cover"
            />
          ) : (
            initial
          )}
          {!compact ? (
            <span
              aria-hidden
              className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#252525] bg-[#1FA66A]"
            />
          ) : null}
        </span>
        <span
          className={`type-nav max-w-[120px] truncate whitespace-nowrap sm:max-w-[160px] ${
            compact ? "hidden min-[420px]:inline" : ""
          } ${
            profileActive
              ? "text-[#EED89D]"
              : "text-[var(--muted)] group-hover:text-[#EED89D]"
          }`}
        >
          {admin?.name || t.shell.profile}
        </span>
      </Link>
    );
  }

  function SideNav({ onNavigate }: { onNavigate?: () => void }) {
    return (
      <div className="relative flex h-full min-h-0 flex-1 flex-col overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-8 top-8 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(216,156,19,0.28),transparent_70%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-16 left-0 h-48 w-48 rounded-full bg-[radial-gradient(circle,rgba(216,156,19,0.12),transparent_70%)]"
        />

        <div className="relative min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="mb-5 flex items-start justify-between gap-3 sm:mb-8">
            <Link href="/employees" className="group block" onClick={onNavigate}>
              <div className="flex items-center gap-3">
                <Image
                  src="/sandai-logo.png"
                  alt="SANDAI"
                  width={52}
                  height={52}
                  className="h-11 w-11 rounded-xl object-contain transition-transform duration-300 group-hover:scale-[1.03] sm:h-[52px] sm:w-[52px]"
                  priority
                />
                <div>
                  <p className="type-section tracking-[0.06em] text-[#FFD43B]">SANDAI</p>
                  <p className="type-helper mt-0.5 text-white/80">{t.shell.contactAdmin}</p>
                </div>
              </div>
            </Link>
            {onNavigate ? (
              <button
                type="button"
                className="type-helper rounded-lg px-2 py-1 text-white/50 hover:text-[#EED89D] lg:hidden"
                onClick={onNavigate}
              >
                {t.common.close}
              </button>
            ) : null}
          </div>

          <nav className="space-y-2">
            {nav.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={`block rounded-2xl px-4 py-2.5 transition-all duration-200 sm:py-3 ${
                    active
                      ? "bg-[rgba(216,156,19,0.12)] shadow-[inset_0_0_0_1px_rgba(216,156,19,0.28)]"
                      : "hover:bg-white/5"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="type-nav tracking-wide">{item.label}</span>
                    <span
                      className={`h-2 w-2 rounded-full transition-all ${
                        active
                          ? "bg-[#D89C13] shadow-[0_0_12px_#D89C13]"
                          : "bg-white/20"
                      }`}
                    />
                  </div>
                  <p className="type-helper mt-1 text-white/45">{item.hint}</p>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="relative shrink-0 space-y-3 border-t border-[rgba(216,156,19,0.12)] p-4 sm:p-6 sm:pt-4">
          <LanguageToggle />
          <LogoutButton />
        </div>
      </div>
    );
  }

  return (
    <div className="relative z-10 mx-auto flex h-dvh w-full max-w-[1920px] gap-0 overflow-hidden px-3 py-3 sm:px-4 sm:py-4 lg:gap-5 lg:p-5">
      <aside
        className={`animate-fade hidden h-full w-[260px] shrink-0 flex-col overflow-hidden rounded-[24px] border border-[rgba(216,156,19,0.18)] bg-[linear-gradient(165deg,#252525_0%,#2e2e2e_52%,#1c1c1c_100%)] text-white shadow-[0_24px_60px_rgba(0,0,0,0.45)] lg:flex xl:w-[280px] ${
          menuOpen ? "lg:hidden" : ""
        }`}
      >
        <SideNav />
      </aside>

      {menuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/65 backdrop-blur-sm"
            aria-label={t.common.close}
            onClick={() => setMenuOpen(false)}
          />
          <aside className="absolute bottom-3 left-3 top-3 flex w-[min(320px,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-[24px] border border-[rgba(216,156,19,0.18)] bg-[linear-gradient(165deg,#252525_0%,#2e2e2e_52%,#1c1c1c_100%)] text-white shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
            <SideNav onNavigate={() => setMenuOpen(false)} />
          </aside>
        </div>
      ) : null}

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <header className="animate-rise z-30 -mx-3 mb-4 flex shrink-0 items-center justify-between gap-3 border-b border-[rgba(216,156,19,0.28)] bg-[#1f1f1f]/90 px-3 py-3 backdrop-blur-md sm:-mx-4 sm:mb-5 sm:px-4 lg:mx-0 lg:bg-transparent lg:px-0 lg:py-0 lg:pb-4 lg:backdrop-blur-none">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <HamburgerButton />
            <Link href="/employees" className="flex min-w-0 items-center gap-2 lg:hidden">
              <Image
                src="/sandai-logo.png"
                alt="SANDAI"
                width={30}
                height={30}
                className="h-[30px] w-[30px] shrink-0 rounded-lg object-contain"
              />
              <span className="type-card-title truncate tracking-[0.06em] text-[#EED89D]">SANDAI</span>
            </Link>
          </div>
          <div className="hidden lg:block">
            <ProfileLink />
          </div>
          <div className="lg:hidden">
            <ProfileLink compact />
          </div>
        </header>

        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain pb-6 sm:pb-8">{children}</main>
      </div>
    </div>
  );
}
