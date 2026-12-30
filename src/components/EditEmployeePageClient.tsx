"use client";

import Link from "next/link";
import type { ContactTypeDef, Department, Employee, Language } from "@/lib/types";
import { CopyCardLink } from "./CopyCardLink";
import { EmployeeForm } from "./EmployeeForm";
import { EmployeeQrPanel } from "./EmployeeQrPanel";
import { useLocale } from "./LocaleProvider";
import { PageHeader } from "./PageHeader";

export function EditEmployeePageClient({
  employee,
  departments,
  languages,
  contactTypes,
  webBase,
}: {
  employee: Employee;
  departments: Department[];
  languages: Language[];
  contactTypes: ContactTypeDef[];
  webBase: string;
}) {
  const { t } = useLocale();

  return (
    <div>
      <PageHeader
        eyebrow={t.employees.editEyebrow}
        title={employee.name}
        description={t.employees.editDescription}
        action={
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            <a
              href={`${webBase}/card/${employee.slug}`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary col-span-2 w-full sm:col-span-1 sm:w-auto"
            >
              {t.common.viewCard}
            </a>
            <CopyCardLink slug={employee.slug} className="w-full sm:w-auto" />
            <Link href="/employees" className="btn btn-ghost w-full sm:w-auto">
              {t.common.backToList}
            </Link>
          </div>
        }
      />
      <div className="grid min-w-0 gap-6 2xl:grid-cols-[minmax(0,1.45fr)_minmax(240px,0.7fr)]">
        <EmployeeForm
          departments={departments}
          languages={languages}
          contactTypes={contactTypes}
          employee={employee}
        />
        <EmployeeQrPanel slug={employee.slug} name={employee.name} />
      </div>
    </div>
  );
}
