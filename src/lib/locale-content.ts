import type { Department, Employee, EmployeeLocaleContent } from "@/lib/types";

export const emptyLocaleContent = (): EmployeeLocaleContent => ({
  name: "",
  bio: "",
  position: "",
});

const LEGACY_TO_SLUG: Record<string, string> = {
  en: "english",
  km: "khmer",
  zh: "chinese",
};

export const CARD_LANG_ALIASES: Record<"en" | "km" | "zh", string[]> = {
  en: ["english", "en"],
  km: ["khmer", "km", "cambodian"],
  zh: ["chinese", "zh", "mandarin"],
};

export function localeContentFromEmployee(
  employee?: Pick<Employee, "name" | "bio" | "position" | "localeContent">,
): Record<string, EmployeeLocaleContent> {
  const result: Record<string, EmployeeLocaleContent> = {};
  if (!employee) return result;

  const raw = employee.localeContent ?? {};
  for (const [key, value] of Object.entries(raw)) {
    const slug = LEGACY_TO_SLUG[key] ?? key;
    result[slug] = {
      name: value?.name?.trim() ?? "",
      bio: value?.bio?.trim() ?? "",
      position: value?.position?.trim() ?? "",
    };
  }

  if (
    !Object.values(result).some((item) => item.name || item.bio || item.position) &&
    (employee.name || employee.bio || employee.position)
  ) {
    result.english = {
      name: employee.name ?? "",
      bio: employee.bio ?? "",
      position: employee.position ?? "",
    };
  }

  return result;
}

export function primaryFromLocaleContent(
  localeContent: Record<string, EmployeeLocaleContent>,
): EmployeeLocaleContent {
  for (const slug of ["english", "en"]) {
    const item = localeContent[slug];
    if (item && (item.name || item.position || item.bio)) return item;
  }
  for (const item of Object.values(localeContent)) {
    if (item.name || item.position || item.bio) return item;
  }
  return emptyLocaleContent();
}

export function resolveEmployeeLocale(
  employee: Pick<Employee, "name" | "bio" | "position" | "localeContent">,
  cardLang: "en" | "km" | "zh" | string,
): EmployeeLocaleContent {
  const content = employee.localeContent ?? {};
  const aliases =
    cardLang in CARD_LANG_ALIASES
      ? CARD_LANG_ALIASES[cardLang as "en" | "km" | "zh"]
      : [cardLang];

  for (const slug of aliases) {
    const localized = content[slug];
    if (localized?.name?.trim() || localized?.bio?.trim() || localized?.position?.trim()) {
      return {
        name: localized.name?.trim() || employee.name,
        bio: localized.bio?.trim() || employee.bio,
        position: localized.position?.trim() || employee.position,
      };
    }
  }

  const direct = content[cardLang];
  if (direct) {
    return {
      name: direct.name?.trim() || employee.name,
      bio: direct.bio?.trim() || employee.bio,
      position: direct.position?.trim() || employee.position,
    };
  }

  return {
    name: employee.name,
    bio: employee.bio,
    position: employee.position,
  };
}

export function resolveDepartmentName(
  department: Pick<Department, "name" | "localeNames"> | null | undefined,
  cardLang: "en" | "km" | "zh" | string,
  fallback = "—",
): string {
  if (!department) return fallback;
  const names = department.localeNames ?? {};
  const aliases =
    cardLang in CARD_LANG_ALIASES
      ? CARD_LANG_ALIASES[cardLang as "en" | "km" | "zh"]
      : [cardLang];

  for (const slug of aliases) {
    if (names[slug]?.trim()) return names[slug].trim();
  }
  if (names[cardLang]?.trim()) return names[cardLang].trim();
  return department.name?.trim() || fallback;
}

export function primaryDepartmentName(
  localeNames: Record<string, string>,
  fallback = "",
): string {
  for (const slug of ["english", "en"]) {
    if (localeNames[slug]?.trim()) return localeNames[slug].trim();
  }
  for (const value of Object.values(localeNames)) {
    if (value.trim()) return value.trim();
  }
  return fallback.trim();
}
