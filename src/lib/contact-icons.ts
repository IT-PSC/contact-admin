export const CONTACT_ICON_KEYS = [
  "phone",
  "telegram",
  "facebook",
  "tiktok",
  "linkedin",
  "whatsapp",
  "instagram",
  "website",
  "custom",
  "line",
  "wechat",
  "youtube",
  "x",
  "messenger",
  "snapchat",
  "link",
] as const;

export type ContactIconKey = (typeof CONTACT_ICON_KEYS)[number];

export function isContactIcon(value: string): value is ContactIconKey {
  return (CONTACT_ICON_KEYS as readonly string[]).includes(value);
}

export function defaultContactIcon(slug: string): ContactIconKey {
  if (slug === "twitter") return "x";
  if (isContactIcon(slug)) return slug;
  return "link";
}
