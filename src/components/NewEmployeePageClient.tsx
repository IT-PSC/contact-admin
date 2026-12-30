"use client";

import Link from "next/link";
import type { ContactTypeDef, Department, Language } from "@/lib/types";
import { EmployeeForm } from "./EmployeeForm";
import { useLocale } from "./LocaleProvider";
import { PageHeader } from "./PageHeader";

export function NewEmployeePageClient({
  departments,
  languages,
  contactTypes,
}: {
  departments: Department[];
  languages: Language[];
  contactTypes: ContactTypeDef[];
}) {
  const { t } = useLocale();

  return (
    <div>
      <PageHeader
        eyebrow={t.employees.newEyebrow}
        title={t.employees.newTitle}
        description={t.employees.newDescription}
        action={
          <Link href="/employees" className="btn btn-ghost w-full sm:w-auto">
            {t.common.backToList}
          </Link>
        }
      />
      {departments.length === 0 ? (
        <div className="surface p-4 sm:p-8">
          <h2 className="type-section">{t.employees.needDeptTitle}</h2>
          <p className="type-body mt-2 text-[var(--muted)]">
            {t.employees.needDeptDesc}
          </p>
          <Link href="/departments" className="btn btn-primary mt-5">
            {t.employees.manageDepartments}
          </Link>
        </div>
      ) : (
        <EmployeeForm
          departments={departments}
          languages={languages}
          contactTypes={contactTypes}
        />
      )}
    </div>
  );
}
