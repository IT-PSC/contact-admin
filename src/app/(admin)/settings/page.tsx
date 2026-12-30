import { SettingsPageClient } from "@/components/SettingsPageClient";
import { getCompany, listLanguages } from "@/lib/backend";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const [company, languages] = await Promise.all([getCompany(), listLanguages()]);
  return <SettingsPageClient company={company} languages={languages} />;
}
