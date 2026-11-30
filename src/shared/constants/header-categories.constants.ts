export const HEADER_CATEGORY_SLUGS = {
  business: "business",
  lifestyle: "gaya-hidup",
  entertainment: "hiburan",
  law: "hukum",
  health: "kesehatan",
  technology: "technology",
  politics: "politics",
} as const;

export type HeaderCategoryKey = keyof typeof HEADER_CATEGORY_SLUGS;

export const HEADER_CATEGORY_I18N_KEYS: Record<string, HeaderCategoryKey> = {
  business: "business",
  technology: "technology",
  politics: "politics",
  hiburan: "entertainment",
};
