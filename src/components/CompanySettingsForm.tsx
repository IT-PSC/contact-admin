"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DEFAULT_LANGUAGE_OPTIONS,
  languagesToOptions,
  slugifyLanguage,
  spokenLanguageLabel,
} from "@/lib/languages";
import {
  companyLanguagesFromSettings,
  emptyCompanyLocale,
  localeContentFromCompany,
  primaryFromCompanyLocale,
} from "@/lib/locale-content";
import type {
  CompanyLocaleContent,
  CompanySettings,
  Language,
  SpokenLanguage,
} from "@/lib/types";
import { ImageUpload } from "./ImageUpload";
import { useLocale } from "./LocaleProvider";

export function CompanySettingsForm({
  company,
  languages = [],
}: {
  company: CompanySettings;
  languages?: Language[];
}) {
  const router = useRouter();
  const { t } = useLocale();
  const [languageOptions, setLanguageOptions] = useState(() => {
    const fromApi = languagesToOptions(languages);
    return fromApi.length > 0 ? fromApi : DEFAULT_LANGUAGE_OPTIONS;
  });
  const [selectedLanguages, setSelectedLanguages] = useState<SpokenLanguage[]>(() =>
    companyLanguagesFromSettings(company),
  );
  const [activeLang, setActiveLang] = useState<SpokenLanguage>(
    () => companyLanguagesFromSettings(company)[0] ?? "",
  );
  const [localeContent, setLocaleContent] = useState(() =>
    localeContentFromCompany(company),
  );
  const [logoUrl, setLogoUrl] = useState(company.logoUrl);
  const [newLanguage, setNewLanguage] = useState("");
  const [addingLanguage, setAddingLanguage] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (selectedLanguages.length === 0) {
      setActiveLang("");
      return;
    }
    if (!selectedLanguages.includes(activeLang)) {
      setActiveLang(selectedLanguages[0]);
    }
  }, [selectedLanguages, activeLang]);

  const activeContent = activeLang
    ? localeContent[activeLang] ?? emptyCompanyLocale()
    : emptyCompanyLocale();
  const preview = activeLang
    ? {
        name: activeContent.name.trim() || company.name,
        slogan: activeContent.slogan.trim() || company.slogan,
      }
    : primaryFromCompanyLocale(localeContent);

  function languageLabel(code: SpokenLanguage) {
    return spokenLanguageLabel(
      code,
      languageOptions.map((option) => ({
        id: option.value,
        name: option.label,
        slug: option.value,
        createdAt: "",
      })),
    );
  }

  function toggleLanguage(code: SpokenLanguage) {
    setSelectedLanguages((prev) => {
      if (prev.includes(code)) {
        return prev.filter((item) => item !== code);
      }
      setLocaleContent((content) =>
        content[code] ? content : { ...content, [code]: emptyCompanyLocale() },
      );
      setActiveLang(code);
      return [...prev, code];
    });
    setSaved(false);
  }

  function updateActive(patch: Partial<CompanyLocaleContent>) {
    if (!activeLang) return;
    setLocaleContent((prev) => ({
      ...prev,
      [activeLang]: {
        ...(prev[activeLang] ?? emptyCompanyLocale()),
        ...patch,
      },
    }));
    setSaved(false);
  }

  async function onAddLanguage() {
    const label = newLanguage.trim();
    if (!label) return;
    setAddingLanguage(true);
    setError("");
    try {
      const slug = slugifyLanguage(label);
      const existing = languageOptions.find(
        (option) =>
          option.value === slug ||
          option.label.toLowerCase() === label.toLowerCase(),
      );
      if (existing) {
        if (!selectedLanguages.includes(existing.value)) {
          toggleLanguage(existing.value);
        } else {
          setActiveLang(existing.value);
        }
        setNewLanguage("");
        return;
      }

      const res = await fetch("/api/languages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: label }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t.company.addLanguageFailed);

      const option = { value: data.slug as string, label: data.name as string };
      setLanguageOptions((prev) =>
        [...prev, option].sort((a, b) => a.label.localeCompare(b.label)),
      );
      if (!selectedLanguages.includes(option.value)) {
        toggleLanguage(option.value);
      } else {
        setActiveLang(option.value);
      }
      setNewLanguage("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t.company.addLanguageFailed,
      );
    } finally {
      setAddingLanguage(false);
    }
  }

  async function onUpload(file: File | null) {
    if (!file) return;
    setUploading(true);
    setError("");
    setSaved(false);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t.common.uploadFailed);
      setLogoUrl(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.uploadFailed);
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      if (selectedLanguages.length === 0) {
        throw new Error(t.company.languagesUsedEmpty);
      }
      const usedContent: Record<string, CompanyLocaleContent> = {};
      for (const slug of selectedLanguages) {
        const item = localeContent[slug] ?? emptyCompanyLocale();
        const name = item.name.trim();
        const slogan = item.slogan.trim();
        if (name || slogan) usedContent[slug] = { name, slogan };
      }
      const primary = primaryFromCompanyLocale(usedContent);
      if (!primary.name) throw new Error(t.company.needName);

      const res = await fetch("/api/company", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: primary.name,
          slogan: primary.slogan,
          logoUrl,
          languages: selectedLanguages,
          localeContent: usedContent,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t.common.saveFailed);
      setSaved(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.saveFailed);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="surface animate-rise space-y-5 p-4 sm:p-6 md:p-8">
        <div>
          <h2 className="type-section">{t.company.brandTitle}</h2>
          <p className="type-helper mt-1 text-[var(--muted)]">{t.company.brandHint}</p>
        </div>

        <div className="space-y-3">
          <div>
            <p className="type-label text-[var(--muted)]">{t.company.languagesKnown}</p>
            <p className="type-helper mt-1 text-[var(--muted)]">
              {t.company.languagesHint}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {languageOptions.map((option) => {
              const active = selectedLanguages.includes(option.value);
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => toggleLanguage(option.value)}
                  className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                    active
                      ? "bg-[var(--accent)] text-black"
                      : "border border-[var(--line)] text-[var(--muted)] hover:border-[var(--accent)]"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              className="field sm:max-w-xs"
              value={newLanguage}
              onChange={(e) => setNewLanguage(e.target.value)}
              placeholder={t.company.addLanguagePlaceholder}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void onAddLanguage();
                }
              }}
            />
            <button
              type="button"
              className="btn btn-ghost w-full sm:w-auto"
              disabled={addingLanguage || !newLanguage.trim()}
              onClick={() => void onAddLanguage()}
            >
              {addingLanguage ? t.company.addingLanguage : t.company.addLanguage}
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <p className="type-label text-[var(--muted)]">{t.company.languagesUsed}</p>
            <p className="type-helper mt-1 text-[var(--muted)]">
              {t.company.languagesUsedHint}
            </p>
          </div>

          {selectedLanguages.length === 0 ? (
            <p className="type-body rounded-xl border border-dashed border-[rgba(216,156,19,0.25)] bg-black/20 px-4 py-4 text-[var(--muted)]">
              {t.company.languagesUsedEmpty}
            </p>
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                {selectedLanguages.map((code) => {
                  const active = activeLang === code;
                  const item = localeContent[code];
                  const filled = Boolean(item?.name?.trim() || item?.slogan?.trim());
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setActiveLang(code)}
                      className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                        active
                          ? "bg-[var(--accent)] text-black"
                          : "border border-[var(--line)] text-[var(--muted)] hover:border-[var(--accent)]"
                      }`}
                    >
                      {languageLabel(code)}
                      {filled && !active ? (
                        <span className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#1FA66A]" />
                      ) : null}
                    </button>
                  );
                })}
              </div>

              <label className="block space-y-2">
                <span className="type-label text-[var(--muted)]">
                  {t.company.companyName}
                </span>
                <input
                  className="field"
                  value={activeContent.name}
                  onChange={(e) => updateActive({ name: e.target.value })}
                  placeholder="SANDAI"
                />
              </label>

              <label className="block space-y-2">
                <span className="type-label text-[var(--muted)]">{t.company.slogan}</span>
                <input
                  className="field"
                  value={activeContent.slogan}
                  onChange={(e) => updateActive({ slogan: e.target.value })}
                  placeholder="SMART STRATEGY STRONGER TOMORROW"
                />
              </label>
            </>
          )}
        </div>

        <ImageUpload
          label={t.company.logo}
          hint={t.company.logoHint}
          value={logoUrl}
          uploading={uploading}
          onUpload={onUpload}
          onClear={() => {
            setLogoUrl("");
            setSaved(false);
          }}
        />

        {error ? (
          <p className="type-body rounded-xl bg-[rgba(229,57,53,0.12)] px-4 py-3 text-[var(--danger)]">{error}</p>
        ) : null}
        {saved ? (
          <p className="type-body rounded-xl bg-[var(--accent-soft)] px-4 py-3 text-[var(--accent-strong)]">
            {t.company.saved}
          </p>
        ) : null}

        <button className="btn btn-primary w-full sm:w-auto" type="submit" disabled={saving}>
          {saving ? t.common.saving : t.company.saveButton}
        </button>
      </div>

      <aside className="surface animate-rise p-4 sm:p-6" style={{ animationDelay: "0.08s" }}>
        <p className="type-helper font-medium uppercase tracking-[0.18em] text-[var(--muted)]">
          {t.company.preview}
          {activeLang ? ` (${languageLabel(activeLang)})` : ""}
        </p>
        <div className="mt-6 flex flex-col items-center text-center">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt={preview.name} className="h-16 w-16 object-contain" />
          ) : (
            <div className="type-section flex h-16 w-16 items-center justify-center rounded-2xl bg-[linear-gradient(145deg,#2a2a2a,#D89C13)] text-[#252525]">
              {(preview.name.trim() || "S").slice(0, 1)}
            </div>
          )}
          <p className="type-page-title mt-3 tracking-[0.06em] text-[#EED89D]">
            {preview.name.trim() || t.company.companyFallback}
          </p>
          <p className="type-helper mt-4 max-w-xs font-medium uppercase tracking-[0.08em] text-[var(--muted)]">
            {preview.slogan.trim() || t.company.sloganFallback}
          </p>
        </div>
      </aside>
    </form>
  );
}
