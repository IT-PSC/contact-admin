"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import type { AdminPublic } from "@/lib/backend";
import { ImageUpload } from "./ImageUpload";
import { PasswordField } from "./PasswordField";
import { useLocale } from "./LocaleProvider";

export function AdminProfileForm({ admin }: { admin: AdminPublic }) {
  const router = useRouter();
  const { t } = useLocale();

  const [name, setName] = useState(admin.name);
  const [email, setEmail] = useState(admin.email);
  const [photoUrl, setPhotoUrl] = useState(admin.photoUrl ?? "");
  const [uploading, setUploading] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileSaved, setProfileSaved] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSaved, setPasswordSaved] = useState(false);

  async function onUpload(file: File | null) {
    if (!file) return;
    setUploading(true);
    setProfileError("");
    setProfileSaved(false);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t.common.uploadFailed);
      setPhotoUrl(data.url);
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : t.common.uploadFailed);
    } finally {
      setUploading(false);
    }
  }

  async function onSaveProfile(event: FormEvent) {
    event.preventDefault();
    setProfileSaving(true);
    setProfileError("");
    setProfileSaved(false);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, photoUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t.common.saveFailed);
      setName(data.admin.name);
      setEmail(data.admin.email);
      setPhotoUrl(data.admin.photoUrl ?? "");
      setProfileSaved(true);
      router.refresh();
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : t.common.saveFailed);
    } finally {
      setProfileSaving(false);
    }
  }

  async function onChangePassword(event: FormEvent) {
    event.preventDefault();
    setPasswordError("");
    setPasswordSaved(false);

    if (newPassword.length < 8) {
      setPasswordError(t.profile.passwordTooShort);
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError(t.profile.passwordMismatch);
      return;
    }

    setPasswordSaving(true);
    try {
      const res = await fetch("/api/auth/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || t.common.saveFailed);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordSaved(true);
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : t.common.saveFailed);
    } finally {
      setPasswordSaving(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form
        onSubmit={onSaveProfile}
        className="surface animate-rise relative overflow-hidden space-y-5 p-4 sm:p-6 md:p-8"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D89C13]/40 to-transparent"
        />
        <div>
          <p className="type-helper font-medium uppercase tracking-[0.16em] text-[#D89C13]/75">
            01
          </p>
          <h2 className="type-section mt-1">{t.profile.detailsTitle}</h2>
          <p className="type-helper mt-1 text-[var(--muted)]">{t.profile.detailsHint}</p>
        </div>

        <ImageUpload
          label={t.profile.profilePhoto}
          hint={t.profile.profilePhotoHint}
          value={photoUrl}
          uploading={uploading}
          onUpload={onUpload}
          onClear={() => {
            setPhotoUrl("");
            setProfileSaved(false);
          }}
          previewShape="circle"
        />

        <label className="block space-y-2">
          <span className="type-label text-[var(--muted)]">{t.profile.name}</span>
          <input
            className="field"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setProfileSaved(false);
            }}
            required
          />
        </label>

        <label className="block space-y-2">
          <span className="type-label text-[var(--muted)]">{t.profile.email}</span>
          <input
            className="field"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setProfileSaved(false);
            }}
            required
          />
        </label>

        {profileError ? (
          <p className="type-body rounded-xl bg-[rgba(229,57,53,0.12)] px-4 py-3 text-[var(--danger)]">
            {profileError}
          </p>
        ) : null}
        {profileSaved ? (
          <p className="type-body rounded-xl bg-[var(--accent-soft)] px-4 py-3 text-[var(--accent-strong)]">
            {t.profile.profileSaved}
          </p>
        ) : null}

        <button
          className="btn btn-primary w-full sm:w-auto"
          type="submit"
          disabled={profileSaving || uploading}
        >
          {profileSaving ? t.common.saving : t.profile.saveProfile}
        </button>
      </form>

      <form
        onSubmit={onChangePassword}
        className="surface animate-rise relative overflow-hidden space-y-5 p-4 sm:p-6 md:p-8"
        style={{ animationDelay: "0.06s" }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D89C13]/40 to-transparent"
        />
        <div>
          <p className="type-helper font-medium uppercase tracking-[0.16em] text-[#D89C13]/75">
            02
          </p>
          <h2 className="type-section mt-1">{t.profile.passwordTitle}</h2>
          <p className="type-helper mt-1 text-[var(--muted)]">{t.profile.passwordHint}</p>
        </div>

        <div className="block space-y-2">
          <label htmlFor="current-password" className="type-label text-[var(--muted)]">
            {t.profile.currentPassword}
          </label>
          <PasswordField
            id="current-password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => {
              setCurrentPassword(e.target.value);
              setPasswordSaved(false);
            }}
            required
            showLabel={t.profile.showPassword}
            hideLabel={t.profile.hidePassword}
          />
        </div>

        <div className="block space-y-2">
          <label htmlFor="new-password" className="type-label text-[var(--muted)]">
            {t.profile.newPassword}
          </label>
          <PasswordField
            id="new-password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => {
              setNewPassword(e.target.value);
              setPasswordSaved(false);
            }}
            required
            minLength={8}
            showLabel={t.profile.showPassword}
            hideLabel={t.profile.hidePassword}
          />
        </div>

        <div className="block space-y-2">
          <label htmlFor="confirm-password" className="type-label text-[var(--muted)]">
            {t.profile.confirmPassword}
          </label>
          <PasswordField
            id="confirm-password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              setPasswordSaved(false);
            }}
            required
            minLength={8}
            showLabel={t.profile.showPassword}
            hideLabel={t.profile.hidePassword}
          />
        </div>

        {passwordError ? (
          <p className="type-body rounded-xl bg-[rgba(229,57,53,0.12)] px-4 py-3 text-[var(--danger)]">
            {passwordError}
          </p>
        ) : null}
        {passwordSaved ? (
          <p className="type-body rounded-xl bg-[var(--accent-soft)] px-4 py-3 text-[var(--accent-strong)]">
            {t.profile.passwordChanged}
          </p>
        ) : null}

        <button className="btn btn-primary w-full sm:w-auto" type="submit" disabled={passwordSaving}>
          {passwordSaving ? t.common.saving : t.profile.changePassword}
        </button>
      </form>
    </div>
  );
}
