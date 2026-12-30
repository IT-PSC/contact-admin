export type Department = {
  id: string;
  name: string;
  languages?: SpokenLanguage[];
  localeNames?: Record<string, string>;
  createdAt: string;
};

/** Slug for a spoken language (preset or custom). */
export type SpokenLanguage = string;

export type CompanyLocaleContent = {
  name: string;
  slogan: string;
};

export type CompanySettings = {
  name: string;
  logoUrl: string;
  slogan: string;
  languages?: SpokenLanguage[];
  localeContent?: Record<string, CompanyLocaleContent>;
};

export type Language = {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
};

/** Built-in or admin-created contact type slug, e.g. "phone", "line". */
export type ContactType = string;

export type ContactKind = "phone" | "link";

export type ContactTypeDef = {
  id: string;
  name: string;
  slug: string;
  builtin: boolean;
  kind: ContactKind;
  icon: string;
  createdAt: string;
};

export type ContactLink = {
  id: string;
  type: ContactType;
  value: string;
  label: string;
};

export type EmployeeLocaleContent = {
  name: string;
  bio: string;
  position: string;
};

export type Employee = {
  id: string;
  name: string;
  bio: string;
  position: string;
  localeContent?: Record<string, EmployeeLocaleContent>;
  departmentId: string;
  email: string;
  photoUrl: string;
  phone: string;
  telegram: string;
  facebook: string;
  tiktok: string;
  linkedin: string;
  contacts?: ContactLink[];
  spokenLanguages: SpokenLanguage[];
  slug: string;
  createdAt: string;
  updatedAt: string;
};

export type StoreData = {
  company: CompanySettings;
  departments: Department[];
  languages?: Language[];
  employees: Employee[];
};

export type EmployeeInput = {
  name: string;
  bio: string;
  position: string;
  localeContent?: Record<string, Partial<EmployeeLocaleContent>>;
  departmentId: string;
  email: string;
  photoUrl?: string;
  phone?: string;
  telegram?: string;
  facebook?: string;
  tiktok?: string;
  linkedin?: string;
  contacts?: ContactLink[];
  spokenLanguages: SpokenLanguage[];
};

export type CompanyInput = {
  name: string;
  logoUrl?: string;
  slogan: string;
  languages?: SpokenLanguage[];
  localeContent?: Record<string, Partial<CompanyLocaleContent>>;
};
