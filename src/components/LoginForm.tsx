"use client";

import Image from "next/image";
import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LanguageToggle } from "./LanguageToggle";
import { PasswordField } from "./PasswordField";
import { useLocale } from "./LocaleProvider";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useLocale();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t.login.loginFailed);

      const next = searchParams.get("next") || "/employees";
      router.replace(next.startsWith("/") ? next : "/employees");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.login.loginFailed);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative z-10 flex min-h-screen items-center justify-center px-3 py-6 sm:px-4 sm:py-10">
      <div className="w-full max-w-[420px] overflow-hidden rounded-[24px] border border-[rgba(216,156,19,0.28)] bg-[linear-gradient(165deg,#252525_0%,#2e2e2e_55%,#1c1c1c_100%)] p-5 text-white shadow-[0_30px_80px_rgba(0,0,0,0.55)] sm:rounded-[28px] sm:p-9">
        <LanguageToggle variant="login" />

        <div className="mb-8 text-center">
          <Image
            src="/sandai-logo.png"
            alt="SANDAI"
            width={72}
            height={72}
            className="mx-auto h-[72px] w-[72px] object-contain"
            priority
          />
          <p className="mt-3 text-[12px] font-bold tracking-[0.28em] text-[#EED89D]">
            SANDAI
          </p>
          <h1 className="type-page-title mt-3 tracking-tight">{t.login.title}</h1>
          <p className="mt-2 text-sm text-white/80">{t.login.subtitle}</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-[11px] font-semibold tracking-[0.14em] text-[#D89C13]">
              {t.login.email}
            </span>
            <input
              className="field w-full"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <div className="block space-y-1.5">
            <label
              htmlFor="admin-password"
              className="text-[11px] font-semibold tracking-[0.14em] text-[#D89C13]"
            >
              {t.login.password}
            </label>
            <PasswordField
              id="admin-password"
              className="w-full"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              showLabel={t.login.showPassword}
              hideLabel={t.login.hidePassword}
            />
          </div>

          {error ? (
            <p className="rounded-xl border border-[#E53935]/40 bg-[#E53935]/12 px-3 py-2 text-sm text-[#ff8a86]">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            className="btn btn-primary mt-2 w-full justify-center"
            disabled={loading}
          >
            {loading ? t.login.signingIn : t.login.signIn}
          </button>
        </form>
      </div>
    </main>
  );
}
