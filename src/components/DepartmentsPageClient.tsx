"use client";

import type { Department, Language } from "@/lib/types";
import { DepartmentManager } from "./DepartmentManager";
import { useLocale } from "./LocaleProvider";
import { PageHeader } from "./PageHeader";

export function DepartmentsPageClient({
  departments,
  employeeCounts,
  languages = [],
}: {
  departments: Department[];
  employeeCounts: Record<string, number>;
  languages?: Language[];
}) {
  const { t } = useLocale();

  return (
    <div>
      <PageHeader
        eyebrow={t.departments.eyebrow}
        title={t.departments.title}
        description={t.departments.description}
      />
      <DepartmentManager
        departments={departments}
        employeeCounts={employeeCounts}
        languages={languages}
      />
    </div>
  );
}
