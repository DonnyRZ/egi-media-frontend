import { z } from "zod";
import { extractYoutubeId } from "@/shared/utils/format";

const optionalUrl = z
  .string()
  .trim()
  .url("Enter a valid URL")
  .or(z.literal(""))
  .optional();

const optionalPosterUrl = optionalUrl.refine(value => !value || /^https?:\/\//i.test(value), "Use an HTTP or HTTPS image URL");

export const articleFormSchema = z.object({
  mediaSlot:z.enum(['automatic','lead','supporting-1','supporting-2','supporting-3']).optional(),
  mediaVersion:z.number().int().min(1).optional(),
  mediaCategoryId:z.string().optional(),
  title: z.string().trim().min(1, "Title is required").max(255),
  summary: z.string().trim().max(500, "Summary is too long").optional(),
  content: z
    .string()
    .refine((value) => value.replace(/<[^>]*>/g, "").trim().length > 0, {
      message: "Content is required",
    }),
  // Optional English translation. Title + content must be filled together.
  titleEn: z.string().trim().max(255).optional(),
  // Translation length can expand beyond the Indonesian editorial limit.
  // Match the backend's optional text field so existing AI output stays editable.
  summaryEn: z.string().trim().optional(),
  contentEn: z.string().optional(),
  // Optional Uzbek translation.
  titleUz: z.string().trim().max(255).optional(),
  summaryUz: z.string().trim().optional(),
  contentUz: z.string().optional(),
  featuredImageAlt: z.string().max(500).optional(),
  featuredImageCaption: z.string().max(1000).optional(),
  featuredImageCredit: z.string().max(500).optional(),
  featuredImage: optionalUrl,
  categoryId: z.string().optional(),
  topicId: z.string().optional(),
  tagIds: z.array(z.string()),
  placements: z.array(
    z.enum(["latest_news", "homepage_hero", "headline", "trending"]),
  ),
  headlinePosition: z.number().int().min(1).max(5).nullable(),
}).superRefine((values, ctx) => {
  if (values.placements.includes("headline") && values.headlinePosition == null) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Select a Headline Position (1–5)",
      path: ["headlinePosition"],
    });
  }
});

export type ArticleFormValues = z.infer<typeof articleFormSchema>;

function isFilledHtml(value: string | undefined): boolean {
  return Boolean(value?.replace(/<[^>]*>/g, "").trim());
}

/**
 * Editorial gate for review / publish / schedule.
 * Only Indonesian (primary) title + content are required.
 * EN/UZ are optional in the editor; backend may auto-translate when the article becomes final.
 */
export function getMissingTranslationErrors(
  values: ArticleFormValues,
): Partial<Record<keyof ArticleFormValues, string>> {
  const errors: Partial<Record<keyof ArticleFormValues, string>> = {};
  if (!values.title.trim()) {
    errors.title = "Indonesian title is required";
  }
  if (!isFilledHtml(values.content)) {
    errors.content = "Indonesian content is required";
  }
  return errors;
}

export const taxonomyFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  description: z.string().trim().max(1000).optional(),
  translations: z.object({
    en: z.object({
      name: z.string().trim().max(100).optional(),
      description: z.string().trim().max(1000).optional(),
    }),
    uz: z.object({
      name: z.string().trim().max(100).optional(),
      description: z.string().trim().max(1000).optional(),
    }),
  }).optional(),
});

export type TaxonomyFormValues = z.infer<typeof taxonomyFormSchema>;

export const topicFormSchema = taxonomyFormSchema.extend({
  categoryId: z.string().uuid("Select a parent category"),
});

export type TopicFormValues = z.infer<typeof topicFormSchema>;

export const tagFormSchema = z.object({
  name: z.string().trim().min(1, "Tag name is required").max(100),
});

export type TagFormValues = z.infer<typeof tagFormSchema>;

export const addAuthorSchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required").max(150),
  email: z.string().trim().min(1, "Email is required").email("Invalid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["author", "editor_in_chief", "superadmin"]),
});

export type AddAuthorValues = z.infer<typeof addAuthorSchema>;

export const editUserSchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required").max(150),
  email: z.string().trim().email("Masukkan email yang valid."),
  password: z.string().refine(value=>value===""||value.length>=8,"Kata sandi minimal 8 karakter."),
  role: z.enum(["superadmin", "editor_in_chief", "author", "member", "visitor"]),
});

export type EditUserValues = z.infer<typeof editUserSchema>;

export const profileFormSchema = z.object({
  jobTitle: z.string().trim().max(150).optional(),
  company: z.string().trim().max(150).optional(),
  industry: z.string().trim().max(150).optional(),
  seniority: z.string().trim().max(150).optional(),
  country: z.string().trim().max(150).optional(),
  bio: z.string().trim().max(1000).optional(),
  avatarUrl: optionalUrl,
});

export type ProfileFormValues = z.infer<typeof profileFormSchema>;

export const changePasswordSchema = z
  .object({
    oldPassword: z.string().min(1, "Current password is required"),
    newPassword: z.string().min(8, "New password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;

export const videoFormSchema = z.object({
  format: z.enum(["horizontal", "short"]).optional(),
  posterLandscape: optionalPosterUrl,
  posterPortrait: optionalPosterUrl,
  durationSeconds: z.number().int().min(1).nullable().optional(),
  categoryId: z.string().uuid().or(z.literal("")).optional(),
  programId: z.string().uuid().or(z.literal("")).optional(),
  episodeNumber: z.number().int().min(1).nullable().optional(),
  title: z.string().trim().min(1, "Title is required").max(255),
  description: z.string().trim().max(2000).optional(),
  url: z
    .string()
    .trim()
    .min(1, "YouTube URL is required")
    .url("Enter a valid YouTube URL")
    .refine(
      (value) =>
        Boolean(extractYoutubeId(value)),
      "Enter a YouTube URL",
    ),
  isActive: z.boolean(),
});

export type VideoFormValues = z.infer<typeof videoFormSchema>;

export const socialMediaLinkFormSchema = z.object({
  platformName: z.string().trim().min(1, "Platform name is required").max(100),
  url: z.string().trim().url("Enter a valid URL"),
  iconName: z.enum(["youtube", "instagram", "tiktok", "spotify", "twitter"]),
  isActive: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(9999),
});

export type SocialMediaLinkFormValues = z.infer<typeof socialMediaLinkFormSchema>;

export const teamMemberFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(150),
  role: z.string().trim().min(1, "Role is required").max(200),
  bio: z.string().trim().max(2000).optional().or(z.literal("")),
  photoUrl: z
    .string()
    .trim()
    .min(1, "Photo is required")
    .refine(
      (value) => /^https?:\/\//i.test(value) || value.startsWith("/"),
      "Use an http(s) URL or a site-relative path",
    ),
  isActive: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(9999),
});

export type TeamMemberFormValues = z.infer<typeof teamMemberFormSchema>;

export const AD_PLACEMENTS = [
  "MEDIA_VIRAL",
  "LEADERBOARD",
  "HERO_BELOW",
  "IN_FEED",
  "LATEST_VIDEOS",
] as const;

export const adFormSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  imageUrl: z
    .string()
    .trim()
    .refine(
      (value) => !value || /^https?:\/\//i.test(value) || value.startsWith("/"),
      "Use an http(s) URL or a site-relative path",
    ),
  targetUrl: z.string().trim().refine((value) => !value || /^https?:\/\//i.test(value) && URL.canParse(value), "Enter an http(s) target URL"),
  placement: z.enum(AD_PLACEMENTS),
  isActive: z.boolean(),
  imageReceipt: z.string().nullable().optional(),
}).superRefine((value, ctx) => {
  if (value.isActive && !value.imageUrl) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["imageUrl"], message: "Upload an image to activate this slot" });
  if (value.isActive && !value.targetUrl) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["targetUrl"], message: "A target URL is required for an active slot" });
});

export type AdFormValues = z.infer<typeof adFormSchema>;
