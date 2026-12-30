"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DEFAULT_LANGUAGE_OPTIONS,
  languagesToOptions,
  slugifyLanguage,
  spokenLanguageLabel,
} from "@/lib/languages";
import { primaryDepartmentName } from "@/lib/locale-content";
import type { Department, Language, SpokenLanguage } from "@/lib/types";
import { EmptyState } from "./EmptyState";
import { useLocale } from "./LocaleProvider";

export function DepartmentManager({
  departments,
  employeeCounts,
  languages = [],
}: {
  departments: Department[];
  employeeCounts: Record<string, number>;
  languages?: Language[];
}) {
  const router = useRouter();
  const { t, format } = useLocale();
  const [languageOptions, setLanguageOptions] = useState(() => {
    const fromApi = languagesToOptions(languages);
    return fromApi.length > 0 ? fromApi : DEFAULT_LANGUAGE_OPTIONS;
  });
  const [selectedLanguages, setSelectedLanguages] = useState<SpokenLanguage[]>([]);
  const [activeLang, setActiveLang] = useState<SpokenLanguage>("");
  const [localeNames, setLocaleNames] = useState<Record<string, string>>({});
  const [newLanguage, setNewLanguage] = useState("");
  const [addingLanguage, setAddingLanguage] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (selectedLanguages.length === 0) {
      setActiveLang("");
      return;
    }
    if (!selectedLanguages.includes(activeLang)) {
      setActiveLang(selectedLanguages[0]);
    }
  }, [selectedLanguages, activeLang]);

  function resetForm() {
    setSelectedLanguages([]);
    setActiveLang("");
    setLocaleNames({});
    setEditingId(null);
    setError("");
  }

  function startEdit(department: Department) {
    const langs =
      department.languages?.length
        ? department.languages
        : Object.keys(department.localeNames ?? {}).length
          ? Object.keys(department.localeNames ?? {})
          : department.name
            ? ["english"]
            : [];
    const names = { ...(department.localeNames ?? {}) };
    if (!Object.keys(names).length && department.name) {
      names.english = department.name;
    }
    setEditingId(department.id);
    setSelectedLanguages(langs);
    setActiveLang(langs[0] ?? "");
    setLocaleNames(names);
    setError("");
  }

  function toggleLanguage(code: SpokenLanguage) {
    setSelectedLanguages((prev) => {
      if (prev.includes(code)) {
        return prev.filter((item) => item !== code);
      }
      setLocaleNames((names) => (names[code] !== undefined ? names : { ...names, [code]: "" }));
      setActiveLang(code);
      return [...prev, code];
    });
  }

  function languageLabel(code: SpokenLanguage) {
    return spokenLanguageLabel(
      code,
      languageOptions.map((o) => ({
        id: o.value,
        name: o.label,
        slug: o.value,
        createdAt: "",
      })),
    );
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
      if (!res.ok) throw new Error(data.error || t.departments.addLanguageFailed);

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
        err instanceof Error ? err.message : t.departments.addLanguageFailed,
      );
    } finally {
      setAddingLanguage(false);
    }
  }

  async function saveDepartment(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (selectedLanguages.length === 0) {
        throw new Error(t.departments.languagesUsedEmpty);
      }
      const usedNames: Record<string, string> = {};
      for (const slug of selectedLanguages) {
        const value = (localeNames[slug] ?? "").trim();
        if (value) usedNames[slug] = value;
      }
      const primary = primaryDepartmentName(usedNames);
      if (!primary) throw new Error(t.departments.needName);

      const payload = {
        name: primary,
        languages: selectedLanguages,
        localeNames: usedNames,
      };
      const res = await fetch(
        editingId ? `/api/departments/${editingId}` : "/api/departments",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          data.error ||
            (editingId ? t.departments.updateFailed : t.departments.createFailed),
        );
      }
      resetForm();
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : editingId
            ? t.departments.updateFailed
            : t.departments.createFailed,
      );
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (!confirm(t.departments.deleteConfirm)) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/departments/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t.departments.deleteFailed);
      if (editingId === id) resetForm();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.departments.deleteFailed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.95fr_1.15fr]">
      <form onSubmit={saveDepartment} className="surface animate-rise h-fit space-y-5 p-4 sm:p-6">
        <div>
          <h2 className="type-section">
            {editingId ? t.departments.rename : t.departments.addTitle}
          </h2>
          <p className="type-helper mt-1 text-[var(--muted)]">{t.departments.addHint}</p>
        </div>

        <div className="space-y-3">
          <div>
            <p className="type-label text-[var(--muted)]">{t.departments.languagesKnown}</p>
            <p className="type-helper mt-1 text-[var(--muted)]">
              {t.departments.languagesHint}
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
              placeholder={t.departments.addLanguagePlaceholder}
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
              {addingLanguage
                ? t.departments.addingLanguage
                : t.departments.addLanguage}
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <p className="type-label text-[var(--muted)]">{t.departments.languagesUsed}</p>
            <p className="type-helper mt-1 text-[var(--muted)]">
              {t.departments.languagesUsedHint}
            </p>
          </div>

          {selectedLanguages.length === 0 ? (
            <p className="type-body rounded-xl border border-dashed border-[rgba(216,156,19,0.25)] bg-black/20 px-4 py-4 text-[var(--muted)]">
              {t.departments.languagesUsedEmpty}
            </p>
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                {selectedLanguages.map((code) => {
                  const active = activeLang === code;
                  const filled = Boolean((localeNames[code] ?? "").trim());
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
                  {t.departments.nameLabel} *
                </span>
                <input
                  className="field"
                  value={activeLang ? localeNames[activeLang] ?? "" : ""}
                  onChange={(e) => {
                    if (!activeLang) return;
                    setLocaleNames((prev) => ({
                      ...prev,
                      [activeLang]: e.target.value,
                    }));
                  }}
                  placeholder="Marketing"
                  required
                />
              </label>
            </>
          )}
        </div>

        {error ? (
          <p className="type-body rounded-xl bg-[rgba(229,57,53,0.12)] px-4 py-3 text-[var(--danger)]">
            {error}
          </p>
        ) : null}

        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary w-full sm:w-auto" type="submit" disabled={busy}>
            {busy
              ? t.common.saving
              : editingId
                ? t.common.save
                : t.departments.addButton}
          </button>
          {editingId ? (
            <button
              type="button"
              className="btn btn-ghost w-full sm:w-auto"
              onClick={resetForm}
              disabled={busy}
            >
              {t.common.cancel}
            </button>
          ) : null}
        </div>
      </form>

      <div className="space-y-3">
        {departments.length === 0 ? (
          <EmptyState
            title={t.departments.noDepartments}
            description={t.departments.noDepartmentsDesc}
          />
        ) : (
          <div className="stagger space-y-3">
            {departments.map((department) => {
              const count = employeeCounts[department.id] ?? 0;
              const isEditing = editingId === department.id;
              return (
                <article
                  key={department.id}
                  className={`surface flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5 ${
                    isEditing ? "shadow-[inset_0_0_0_1px_rgba(216,156,19,0.35)]" : ""
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <h3 className="type-card-title">{department.name}</h3>
                    <p className="type-helper mt-1 text-[var(--muted)]">
                      {count === 1
                        ? t.departments.employeeOne
                        : format(t.departments.employeeMany, { count })}
                    </p>
                    {(department.languages?.length ||
                      Object.keys(department.localeNames ?? {}).length) > 0 ? (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {(department.languages?.length
                          ? department.languages
                          : Object.keys(department.localeNames ?? {})
                        ).map((code) => (
                          <span key={code} className="badge">
                            {languageLabel(code)}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                    <button
                      type="button"
                      className="btn btn-ghost w-full sm:w-auto"
                      onClick={() => startEdit(department)}
                      disabled={busy}
                    >
                      {t.departments.rename}
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger w-full sm:w-auto"
                      disabled={busy}
                      onClick={() => remove(department.id)}
                    >
                      {t.common.delete}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
