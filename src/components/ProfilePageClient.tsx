"use client";

import type { AdminPublic } from "@/lib/backend";
import { AdminProfileForm } from "./AdminProfileForm";
import { useLocale } from "./LocaleProvider";
import { PageHeader } from "./PageHeader";

export function ProfilePageClient({ admin }: { admin: AdminPublic }) {
  const { t } = useLocale();

  return (
    <div>
      <PageHeader
        eyebrow={t.profile.eyebrow}
        title={t.profile.title}
        description={t.profile.description}
      />

      <AdminProfileForm admin={admin} />
    </div>
  );
}
