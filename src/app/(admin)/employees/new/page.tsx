import { NewEmployeePageClient } from "@/components/NewEmployeePageClient";
import { listContactTypes, listDepartments, listLanguages } from "@/lib/backend";

export const dynamic = "force-dynamic";

export default async function NewEmployeePage() {
  const [departments, languages, contactTypes] = await Promise.all([
    listDepartments(),
    listLanguages(),
    listContactTypes(),
  ]);

  return (
    <NewEmployeePageClient
      departments={departments}
      languages={languages}
      contactTypes={contactTypes}
    />
  );
}
