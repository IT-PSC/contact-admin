"use client";

import type { CompanySettings, Language } from "@/lib/types";
import { CompanySettingsForm } from "./CompanySettingsForm";
import { useLocale } from "./LocaleProvider";
import { PageHeader } from "./PageHeader";

export function SettingsPageClient({
  company,
  languages = [],
}: {
  company: CompanySettings;
  languages?: Language[];
}) {
  const { t } = useLocale();

  return (
    <div>
      <PageHeader
        eyebrow={t.company.eyebrow}
        title={t.company.title}
        description={t.company.description}
      />
      <CompanySettingsForm company={company} languages={languages} />
    </div>
  );
}
