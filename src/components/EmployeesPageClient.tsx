"use client";

import Link from "next/link";
import type { Department, Employee } from "@/lib/types";
import { EmployeeList } from "./EmployeeList";
import { useLocale } from "./LocaleProvider";
import { PageHeader } from "./PageHeader";

export function EmployeesPageClient({
  employees,
  departments,
}: {
  employees: Employee[];
  departments: Department[];
}) {
  const { t } = useLocale();
  return (
    <div>
      <PageHeader
        eyebrow={t.employees.eyebrow}
        title={t.employees.title}
        description={t.employees.description}
        action={
          <Link href="/employees/new" className="btn btn-primary w-full sm:w-auto">
            {t.employees.add}
          </Link>
        }
      />

      <div className="mb-5 grid grid-cols-3 gap-2 sm:mb-6 sm:gap-3">
        <div className="surface animate-rise min-w-0 px-2.5 py-3 sm:px-5 sm:py-4">
          <p className="type-helper font-medium uppercase leading-snug tracking-[0.08em] text-[var(--muted)] sm:tracking-[0.16em]">
            {t.employees.people}
          </p>
          <p className="type-kpi mt-1 sm:mt-2">{employees.length}</p>
        </div>
        <div className="surface animate-rise min-w-0 px-2.5 py-3 sm:px-5 sm:py-4" style={{ animationDelay: "0.06s" }}>
          <p className="type-helper font-medium uppercase leading-snug tracking-[0.08em] text-[var(--muted)] sm:tracking-[0.16em]">
            {t.employees.departments}
          </p>
          <p className="type-kpi mt-1 sm:mt-2">{departments.length}</p>
        </div>
        <div className="surface animate-rise min-w-0 px-2.5 py-3 sm:px-5 sm:py-4" style={{ animationDelay: "0.12s" }}>
          <p className="type-helper font-medium uppercase leading-snug tracking-[0.08em] text-[var(--muted)] sm:tracking-[0.16em]">
            {t.employees.withPhoto}
          </p>
          <p className="type-kpi mt-1 sm:mt-2">
            {employees.filter((e) => Boolean(e.photoUrl)).length}
          </p>
        </div>
      </div>

      <EmployeeList employees={employees} departments={departments} />
    </div>
  );
}
