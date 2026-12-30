"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  CONTACT_ICON_KEYS,
  defaultContactIcon,
  type ContactIconKey,
} from "@/lib/contact-icons";
import {
  BUILTIN_CONTACT_TYPE_NAMES,
  contactsFromEmployee,
  emptyContact,
  fallbackContactTypes,
  legacyFieldsFromContacts,
  sanitizeContacts,
  slugifyContactType,
} from "@/lib/contacts";
import {
  DEFAULT_LANGUAGE_OPTIONS,
  languagesToOptions,
  slugifyLanguage,
  spokenLanguageLabel,
} from "@/lib/languages";
import {
  emptyLocaleContent,
  localeContentFromEmployee,
  primaryFromLocaleContent,
} from "@/lib/locale-content";
import type {
  ContactLink,
  ContactType,
  ContactTypeDef,
  Department,
  Employee,
  EmployeeLocaleContent,
  Language,
  SpokenLanguage,
} from "@/lib/types";
import { Avatar } from "./Avatar";
import { ContactIconPicker, ContactTypeIcon } from "./ContactTypeIcon";
import { ImageUpload } from "./ImageUpload";
import { useLocale } from "./LocaleProvider";

type Props = {
  departments: Department[];
  languages?: Language[];
  contactTypes?: ContactTypeDef[];
  employee?: Employee;
};

function sortContactTypes(types: ContactTypeDef[]) {
  const order = new Map(
    fallbackContactTypes().map((type, index) => [type.slug, index]),
  );
  return [...types].sort((a, b) => {
    const ai = order.get(a.slug);
    const bi = order.get(b.slug);
    if (ai !== undefined && bi !== undefined) return ai - bi;
    if (ai !== undefined) return -1;
    if (bi !== undefined) return 1;
    return a.name.localeCompare(b.name);
  });
}

export function EmployeeForm({
  departments,
  languages = [],
  contactTypes = [],
  employee,
}: Props) {
  const router = useRouter();
  const { t, format } = useLocale();
  const [localeContent, setLocaleContent] = useState(() =>
    localeContentFromEmployee(employee),
  );
  const [spokenLanguages, setSpokenLanguages] = useState<SpokenLanguage[]>(
    employee?.spokenLanguages ?? [],
  );
  const [activeLang, setActiveLang] = useState<SpokenLanguage>(
    () =>
      employee?.spokenLanguages?.[0] ||
      (employee?.localeContent && Object.keys(employee.localeContent)[0]) ||
      "",
  );
  const [departmentId, setDepartmentId] = useState(
    employee?.departmentId ?? departments[0]?.id ?? "",
  );
  const [email, setEmail] = useState(employee?.email ?? "");
  const [photoUrl, setPhotoUrl] = useState(employee?.photoUrl ?? "");
  const [contacts, setContacts] = useState<ContactLink[]>(() =>
    contactsFromEmployee(employee),
  );
  const [languageOptions, setLanguageOptions] = useState(() => {
    const fromApi = languagesToOptions(languages);
    return fromApi.length > 0 ? fromApi : DEFAULT_LANGUAGE_OPTIONS;
  });
  const [newLanguage, setNewLanguage] = useState("");
  const [addingLanguage, setAddingLanguage] = useState(false);
  const [typeOptions, setTypeOptions] = useState<ContactTypeDef[]>(() =>
    sortContactTypes(contactTypes.length > 0 ? contactTypes : fallbackContactTypes()),
  );
  const [newTypeName, setNewTypeName] = useState("");
  const [newTypeIcon, setNewTypeIcon] = useState<ContactIconKey>("link");
  const [newTypeIconTouched, setNewTypeIconTouched] = useState(false);
  const [addingType, setAddingType] = useState(false);
  const [editingTypeId, setEditingTypeId] = useState("");
  const [editingTypeName, setEditingTypeName] = useState("");
  const [editingTypeIcon, setEditingTypeIcon] = useState<ContactIconKey>("link");
  const [savingType, setSavingType] = useState(false);
  const [deletingTypeId, setDeletingTypeId] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (spokenLanguages.length === 0) {
      setActiveLang("");
      return;
    }
    if (!spokenLanguages.includes(activeLang)) {
      setActiveLang(spokenLanguages[0]);
    }
  }, [spokenLanguages, activeLang]);

  const activeContent = activeLang
    ? localeContent[activeLang] ?? emptyLocaleContent()
    : emptyLocaleContent();
  const primaryContent = primaryFromLocaleContent(localeContent);

  const previewName = useMemo(
    () =>
      activeContent.name.trim() ||
      primaryContent.name.trim() ||
      t.employeeForm.newEmployee,
    [activeContent.name, primaryContent.name, t.employeeForm.newEmployee],
  );
  const departmentName =
    departments.find((d) => d.id === departmentId)?.name || t.employeeForm.department;

  function updateActiveContent(patch: Partial<EmployeeLocaleContent>) {
    if (!activeLang) return;
    setLocaleContent((prev) => ({
      ...prev,
      [activeLang]: {
        ...(prev[activeLang] ?? emptyLocaleContent()),
        ...patch,
      },
    }));
  }

  function toggleLanguage(code: SpokenLanguage) {
    setSpokenLanguages((prev) => {
      if (prev.includes(code)) {
        return prev.filter((item) => item !== code);
      }
      setLocaleContent((content) =>
        content[code] ? content : { ...content, [code]: emptyLocaleContent() },
      );
      setActiveLang(code);
      return [...prev, code];
    });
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
        if (!spokenLanguages.includes(existing.value)) {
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
      if (!res.ok) throw new Error(data.error || t.employeeForm.addLanguageFailed);

      const option = { value: data.slug as string, label: data.name as string };
      setLanguageOptions((prev) =>
        [...prev, option].sort((a, b) => a.label.localeCompare(b.label)),
      );
      if (!spokenLanguages.includes(option.value)) {
        toggleLanguage(option.value);
      } else {
        setActiveLang(option.value);
      }
      setNewLanguage("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t.employeeForm.addLanguageFailed,
      );
    } finally {
      setAddingLanguage(false);
    }
  }

  async function onUpload(file: File | null) {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t.common.uploadFailed);
      setPhotoUrl(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.uploadFailed);
    } finally {
      setUploading(false);
    }
  }

  function updateContact(id: string, patch: Partial<ContactLink>) {
    setContacts((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  }

  function removeContact(id: string) {
    setContacts((prev) => (prev.length <= 1 ? prev : prev.filter((item) => item.id !== id)));
  }

  function contactTypeLabel(type: ContactType) {
    const map: Record<string, string> = {
      phone: t.employeeForm.phone,
      telegram: t.employeeForm.telegram,
      facebook: t.employeeForm.facebook,
      tiktok: t.employeeForm.tiktok,
      linkedin: t.employeeForm.linkedin,
      whatsapp: t.employeeForm.whatsapp,
      instagram: t.employeeForm.instagram,
      website: t.employeeForm.website,
      custom: t.employeeForm.custom,
    };
    const catalog = typeOptions.find((item) => item.slug === type);
    if (
      catalog?.builtin &&
      catalog.name === BUILTIN_CONTACT_TYPE_NAMES[type] &&
      map[type]
    ) {
      return map[type];
    }
    return catalog?.name || map[type] || type;
  }

  const typeSelectOptions = useMemo(() => {
    const known = new Set(typeOptions.map((item) => item.slug));
    const extras = contacts
      .filter((contact) => contact.type && !known.has(contact.type))
      .map((contact) => ({
        id: contact.type,
        name: contact.type,
        slug: contact.type,
        builtin: false,
        kind: "link" as const,
        icon: defaultContactIcon(contact.type),
        createdAt: "",
      }));
    return sortContactTypes([...typeOptions, ...extras]);
  }, [contacts, typeOptions]);

  async function onAddContactType() {
    const label = newTypeName.trim();
    if (!label) return;
    setAddingType(true);
    setError("");
    try {
      const slug = slugifyContactType(label);
      const existing = typeOptions.find(
        (option) =>
          option.slug === slug ||
          option.name.toLowerCase() === label.toLowerCase(),
      );
      if (existing) {
        setNewTypeName("");
        return;
      }
      const res = await fetch("/api/contact-types", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: label, icon: newTypeIcon }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t.employeeForm.addTypeFailed);
      const created = data as ContactTypeDef;
      setTypeOptions((prev) => sortContactTypes([...prev, created]));
      setContacts((prev) => {
        const emptyIndex = [...prev]
          .reverse()
          .findIndex((item) => !item.value.trim());
        if (emptyIndex === -1) {
          return [...prev, { ...emptyContact(created.slug) }];
        }
        const index = prev.length - 1 - emptyIndex;
        return prev.map((item, i) =>
          i === index ? { ...item, type: created.slug } : item,
        );
      });
      setNewTypeName("");
      setNewTypeIcon("link");
      setNewTypeIconTouched(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.employeeForm.addTypeFailed);
    } finally {
      setAddingType(false);
    }
  }

  async function onRenameContactType() {
    if (!editingTypeId) return;
    const label = editingTypeName.trim();
    if (!label) return;
    setSavingType(true);
    setError("");
    try {
      const res = await fetch(`/api/contact-types/${editingTypeId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: label, icon: editingTypeIcon }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t.employeeForm.updateTypeFailed);
      const updated = data as ContactTypeDef;
      setTypeOptions((prev) =>
        sortContactTypes(prev.map((item) => (item.id === updated.id ? updated : item))),
      );
      setEditingTypeId("");
      setEditingTypeName("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t.employeeForm.updateTypeFailed,
      );
    } finally {
      setSavingType(false);
    }
  }

  async function onDeleteContactType(type: ContactTypeDef) {
    if (type.builtin) return;
    if (contacts.some((contact) => contact.type === type.slug)) {
      setError(t.employeeForm.typeInUse);
      return;
    }
    if (!window.confirm(t.employeeForm.deleteTypeConfirm)) return;
    setDeletingTypeId(type.id);
    setError("");
    try {
      const res = await fetch(`/api/contact-types/${type.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t.employeeForm.deleteTypeFailed);
      setTypeOptions((prev) => prev.filter((item) => item.id !== type.id));
      if (editingTypeId === type.id) {
        setEditingTypeId("");
        setEditingTypeName("");
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t.employeeForm.deleteTypeFailed,
      );
    } finally {
      setDeletingTypeId("");
    }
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

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (spokenLanguages.length === 0) {
        throw new Error(t.employeeForm.languagesUsedEmpty);
      }

      const usedContent: Record<string, EmployeeLocaleContent> = {};
      for (const slug of spokenLanguages) {
        usedContent[slug] = localeContent[slug] ?? emptyLocaleContent();
      }

      const primary = primaryFromLocaleContent(usedContent);
      if (!primary.name.trim() || !primary.position.trim()) {
        throw new Error(t.employeeForm.needLanguageText);
      }

      const cleaned = sanitizeContacts(contacts);
      const legacy = legacyFieldsFromContacts(cleaned);
      const payload = {
        name: primary.name.trim(),
        bio: primary.bio.trim(),
        position: primary.position.trim(),
        localeContent: usedContent,
        departmentId,
        email,
        photoUrl,
        ...legacy,
        contacts: cleaned,
        spokenLanguages,
      };
      const res = await fetch(
        employee ? `/api/employees/${employee.id}` : "/api/employees",
        {
          method: employee ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t.common.saveFailed);
      router.push("/employees");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.saveFailed);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(240px,0.9fr)]">
      <div className="min-w-0 space-y-5">
        <section className="surface animate-rise space-y-5 p-4 sm:p-6 md:p-8">
          <div>
            <h2 className="type-section">{t.employeeForm.profile}</h2>
            <p className="type-helper mt-1 text-[var(--muted)]">
              {t.employeeForm.profileHint}
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="block space-y-2">
              <span className="type-label text-[var(--muted)]">
                {t.employeeForm.department}
              </span>
              <select
                className="field"
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                required
              >
                {departments.length === 0 ? (
                  <option value="">{t.employeeForm.addDeptFirst}</option>
                ) : (
                  departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))
                )}
              </select>
            </label>

            <label className="block space-y-2">
              <span className="type-label text-[var(--muted)]">
                {t.employeeForm.workEmail}
              </span>
              <input
                className="field"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                required
              />
            </label>
          </div>
        </section>

        <section
          className="surface animate-rise space-y-4 p-4 sm:p-6 md:p-8"
          style={{ animationDelay: "0.04s" }}
        >
          <div>
            <h2 className="type-section">{t.employeeForm.languagesKnown}</h2>
            <p className="type-helper mt-1 text-[var(--muted)]">
              {t.employeeForm.languagesHint}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {languageOptions.map((option) => {
              const active = spokenLanguages.includes(option.value);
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
              placeholder={t.employeeForm.addLanguagePlaceholder}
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
                ? t.employeeForm.addingLanguage
                : t.employeeForm.addLanguage}
            </button>
          </div>
        </section>

        <section
          className="surface animate-rise space-y-5 p-4 sm:p-6 md:p-8"
          style={{ animationDelay: "0.06s" }}
        >
          <div>
            <h2 className="type-section">{t.employeeForm.languagesUsed}</h2>
            <p className="type-helper mt-1 text-[var(--muted)]">
              {t.employeeForm.languagesUsedHint}
            </p>
          </div>

          {spokenLanguages.length === 0 ? (
            <p className="type-body rounded-xl border border-dashed border-[rgba(216,156,19,0.25)] bg-black/20 px-4 py-5 text-[var(--muted)]">
              {t.employeeForm.languagesUsedEmpty}
            </p>
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                {spokenLanguages.map((code) => {
                  const active = activeLang === code;
                  const filled = Boolean(
                    localeContent[code]?.name?.trim() ||
                      localeContent[code]?.position?.trim() ||
                      localeContent[code]?.bio?.trim(),
                  );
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

              <div className="grid gap-4 md:grid-cols-2">
                <label className="block space-y-2 md:col-span-2">
                  <span className="type-label text-[var(--muted)]">
                    {t.employeeForm.fullName} *
                  </span>
                  <input
                    className="field"
                    value={activeContent.name}
                    onChange={(e) => updateActiveContent({ name: e.target.value })}
                    placeholder="Bobby Tandy"
                    required
                  />
                </label>

                <label className="block space-y-2 md:col-span-2">
                  <span className="type-label text-[var(--muted)]">
                    {t.employeeForm.bio}
                  </span>
                  <textarea
                    className="field min-h-[110px] resize-y"
                    value={activeContent.bio}
                    onChange={(e) => updateActiveContent({ bio: e.target.value })}
                    placeholder={t.employeeForm.bioPlaceholder}
                  />
                </label>

                <label className="block space-y-2 md:col-span-2">
                  <span className="type-label text-[var(--muted)]">
                    {t.employeeForm.position} *
                  </span>
                  <input
                    className="field"
                    value={activeContent.position}
                    onChange={(e) =>
                      updateActiveContent({ position: e.target.value })
                    }
                    placeholder={t.employeeForm.positionPlaceholder}
                    required
                  />
                </label>
              </div>
            </>
          )}
        </section>

        <section
          className="surface animate-rise space-y-5 p-4 sm:p-6 md:p-8"
          style={{ animationDelay: "0.08s" }}
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <h2 className="type-section">{t.employeeForm.personalContact}</h2>
              <p className="type-helper mt-1 text-[var(--muted)]">
                {t.employeeForm.personalContactHint}
              </p>
            </div>
            <button
              type="button"
              className="btn btn-ghost w-full sm:w-auto"
              onClick={() => setContacts((prev) => [...prev, emptyContact()])}
            >
              {t.employeeForm.addMoreContact}
            </button>
          </div>

          <div className="space-y-3">
            {contacts.map((contact) => (
              <div
                key={contact.id}
                className="grid gap-3 rounded-2xl border border-[rgba(216,156,19,0.14)] bg-black/20 p-4 md:grid-cols-[180px_1fr_auto]"
              >
                <label className="block space-y-2">
                  <span className="type-label text-[var(--muted)]">
                    {t.employeeForm.contactType}
                  </span>
                  <select
                    className="field"
                    value={contact.type}
                    onChange={(e) =>
                      updateContact(contact.id, {
                        type: e.target.value as ContactType,
                      })
                    }
                  >
                    {typeSelectOptions.map((option) => (
                      <option key={option.slug} value={option.slug}>
                        {contactTypeLabel(option.slug)}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="grid gap-3 sm:grid-cols-2">
                  {contact.type === "custom" ? (
                    <label className="block space-y-2">
                      <span className="type-label text-[var(--muted)]">
                        {t.employeeForm.customLabel}
                      </span>
                      <input
                        className="field"
                        value={contact.label}
                        onChange={(e) =>
                          updateContact(contact.id, { label: e.target.value })
                        }
                        placeholder="Line / WeChat"
                      />
                    </label>
                  ) : null}
                  <label
                    className={`block space-y-2 ${
                      contact.type === "custom" ? "" : "sm:col-span-2"
                    }`}
                  >
                    <span className="type-label text-[var(--muted)]">
                      {t.employeeForm.contactValue}
                    </span>
                    <input
                      className="field"
                      value={contact.value}
                      onChange={(e) =>
                        updateContact(contact.id, { value: e.target.value })
                      }
                      placeholder={
                        contact.type === "phone" || contact.type === "whatsapp"
                          ? "096 7777 256"
                          : contact.type === "telegram"
                            ? "t.me/username"
                            : "https://..."
                      }
                    />
                  </label>
                </div>

                <div className="flex items-end">
                  <button
                    type="button"
                    className="btn btn-danger w-full md:w-auto"
                    onClick={() => removeContact(contact.id)}
                  >
                    {t.employeeForm.removeContact}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-3 rounded-2xl border border-dashed border-[rgba(216,156,19,0.22)] bg-black/15 p-4">
            <div>
              <h3 className="type-label text-[var(--muted)]">
                {t.employeeForm.manageTypes}
              </h3>
              <p className="type-helper mt-1 text-[var(--muted)]">
                {t.employeeForm.manageTypesHint}
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                className="field sm:max-w-xs"
                value={newTypeName}
                onChange={(e) => {
                  const value = e.target.value;
                  setNewTypeName(value);
                  if (!newTypeIconTouched) {
                    setNewTypeIcon(defaultContactIcon(slugifyContactType(value)));
                  }
                }}
                placeholder={t.employeeForm.addTypePlaceholder}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void onAddContactType();
                  }
                }}
              />
              <button
                type="button"
                className="btn btn-ghost w-full sm:w-auto"
                disabled={addingType || !newTypeName.trim()}
                onClick={() => void onAddContactType()}
              >
                {addingType ? t.employeeForm.addingType : t.employeeForm.addType}
              </button>
            </div>
            <ContactIconPicker
              value={newTypeIcon}
              label={t.employeeForm.typeIconHint}
              onChange={(icon) => {
                setNewTypeIcon(icon);
                setNewTypeIconTouched(true);
              }}
            />
            <div className="space-y-2">
              {typeOptions.map((type) => {
                const editing = editingTypeId === type.id;
                return (
                  <div
                    key={type.id}
                    className="flex flex-col gap-2 rounded-xl border border-[rgba(216,156,19,0.12)] bg-black/20 px-3 py-2 sm:flex-row sm:items-center"
                  >
                    {editing ? (
                      <div className="min-w-0 flex-1 space-y-2">
                        <input
                          className="field sm:max-w-xs"
                          value={editingTypeName}
                          onChange={(e) => setEditingTypeName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              void onRenameContactType();
                            }
                            if (e.key === "Escape") {
                              setEditingTypeId("");
                              setEditingTypeName("");
                            }
                          }}
                        />
                        <ContactIconPicker
                          value={editingTypeIcon}
                          label={t.employeeForm.typeIcon}
                          onChange={setEditingTypeIcon}
                        />
                      </div>
                    ) : (
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[rgba(216,156,19,0.28)] text-[var(--accent-strong)]">
                          <ContactTypeIcon
                            icon={type.icon || defaultContactIcon(type.slug)}
                          />
                        </span>
                        <div className="min-w-0">
                          <p className="type-body truncate font-medium">
                            {contactTypeLabel(type.slug)}
                          </p>
                          <p className="type-helper text-[var(--muted)]">
                            {type.builtin
                              ? t.employeeForm.builtinType
                              : t.employeeForm.customType}
                          </p>
                        </div>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2 sm:ml-auto">
                      {editing ? (
                        <>
                          <button
                            type="button"
                            className="btn btn-primary"
                            disabled={savingType || !editingTypeName.trim()}
                            onClick={() => void onRenameContactType()}
                          >
                            {savingType ? t.common.saving : t.common.save}
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost"
                            onClick={() => {
                              setEditingTypeId("");
                              setEditingTypeName("");
                            }}
                          >
                            {t.common.cancel}
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="btn btn-ghost"
                            onClick={() => {
                              setEditingTypeId(type.id);
                              setEditingTypeName(type.name);
                              setEditingTypeIcon(
                                (CONTACT_ICON_KEYS as readonly string[]).includes(
                                  type.icon,
                                )
                                  ? (type.icon as ContactIconKey)
                                  : defaultContactIcon(type.slug),
                              );
                            }}
                          >
                            {t.common.edit}
                          </button>
                          {type.builtin ? null : (
                            <button
                              type="button"
                              className="btn btn-danger"
                              disabled={deletingTypeId === type.id}
                              onClick={() => void onDeleteContactType(type)}
                            >
                              {deletingTypeId === type.id
                                ? t.common.deleting
                                : t.common.delete}
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {error ? (
          <p className="type-body rounded-xl bg-[rgba(229,57,53,0.12)] px-4 py-3 text-[var(--danger)]">
            {error}
          </p>
        ) : null}

        <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
          <button className="btn btn-primary col-span-2 w-full sm:col-span-1 sm:w-auto" type="submit" disabled={saving || !departmentId}>
            {saving
              ? t.common.saving
              : employee
                ? t.employeeForm.updateEmployee
                : t.employeeForm.createEmployee}
          </button>
          <button
            className="btn btn-ghost col-span-2 w-full sm:col-span-1 sm:w-auto"
            type="button"
            onClick={() => router.push("/employees")}
          >
            {t.common.cancel}
          </button>
        </div>
      </div>

      <aside className="animate-rise min-w-0 space-y-4 self-start" style={{ animationDelay: "0.08s" }}>
        <div className="surface overflow-hidden p-4 sm:p-6">
          <p className="type-helper font-medium uppercase tracking-[0.18em] text-[var(--muted)]">
            {t.employeeForm.preview}
            {activeLang ? (
              <span className="ml-2 normal-case tracking-normal text-[var(--accent-strong)]">
                ({languageLabel(activeLang)})
              </span>
            ) : null}
          </p>
          <div className="mt-5 flex flex-col items-center text-center">
            <Avatar name={previewName} logoUrl={photoUrl} size="lg" />
            <h2 className="type-page-title mt-4">
              {format(t.employeeForm.helloIm, { name: previewName })}
            </h2>
            <p className="type-body mt-2 text-[var(--muted)]">
              {activeContent.bio.trim() || t.employeeForm.bioPlaceholderPreview}
            </p>
            <div className="type-body mt-4 w-full space-y-2 text-left">
              {[
                [t.employeeForm.labelName, previewName],
                [
                  t.employeeForm.labelPosition,
                  activeContent.position.trim() || t.employeeForm.position,
                ],
                [t.employeeForm.labelDepartment, departmentName],
                [t.employeeForm.labelEmail, email.trim() || "email@company.com"],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-3 rounded-full border border-[rgba(216,156,19,0.18)] bg-black/35 px-4 py-2.5"
                >
                  <span className="type-helper font-medium tracking-wide text-[var(--muted)]">
                    {label}
                  </span>
                  <span className="type-body truncate font-medium">{value}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex w-full flex-wrap gap-2">
              {spokenLanguages.length === 0 ? (
                <p className="type-helper text-[var(--muted)]">
                  {t.employeeForm.languagesAppearHere}
                </p>
              ) : (
                spokenLanguages.map((code) => (
                  <span key={code} className="badge">
                    {languageLabel(code)}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="surface p-4 sm:p-6">
          <ImageUpload
            label={t.employeeForm.profilePhoto}
            hint={t.employeeForm.profilePhotoHint}
            value={photoUrl}
            uploading={uploading}
            onUpload={onUpload}
            onClear={() => setPhotoUrl("")}
            previewShape="circle"
          />
        </div>
      </aside>
    </form>
  );
}
