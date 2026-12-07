import type { IconName } from "@/features/cms/components/ui/Icons";

export type NavPermission = "always" | "canViewUsers" | "canViewActivity" | "canModerateColumns";
export interface NavItem { label: string; href: string; icon: IconName; permission: NavPermission; matchPrefix?: boolean; }
export interface NavSection { title: string | null; items: NavItem[]; }
export const NAV_SECTIONS: NavSection[] = [
  { title: null, items: [
    { label: "Dashboard", href: "/cms", icon: "dashboard", permission: "always" },
    { label: "Artikel", href: "/cms/articles", icon: "articles", permission: "always", matchPrefix: true },
    { label: "Video", href: "/cms/videos", icon: "video", permission: "always", matchPrefix: true },
    { label: "Iklan", href: "/cms/ads", icon: "media", permission: "canViewActivity", matchPrefix: true },
    { label: "Kurasi", href: "/cms/kurasi", icon: "columns", permission: "canViewActivity", matchPrefix: true },
    { label: "Pengajuan Redaksi", href: "/cms/pengajuan", icon: "articles", permission: "canViewActivity", matchPrefix: true },
    { label: "Pengaturan Media", href: "/cms/media", icon: "settings", permission: "canViewActivity", matchPrefix: true },
    { label: "News Feed", href: "/cms/news-feed", icon: "newsFeed", permission: "always", matchPrefix: true },
    { label: "Pelanggan Topik", href: "/cms/subscriptions", icon: "topic", permission: "canViewActivity", matchPrefix: true },
  ] },
  { title: "Administrasi", items: [
    { label: "Pengguna", href: "/cms/users", icon: "users", permission: "canViewUsers", matchPrefix: true },
    { label: "Audit Log", href: "/cms/audit-logs", icon: "history", permission: "canViewActivity", matchPrefix: true },
  ] },
  { title: "Lainnya", items: [
    { label: "Media & Topik", href: "/cms/taxonomy", icon: "category", permission: "always", matchPrefix: true },
    { label: "Program & Koleksi Video", href: "/cms/video-catalog", icon: "video", permission: "canViewActivity", matchPrefix: true },
    { label: "Kolom Kontributor", href: "/cms/columns", icon: "edit", permission: "canModerateColumns", matchPrefix: true },
  ] },
];
export const SETTINGS_NAV: NavItem = { label: "Pengaturan Akun", href: "/cms/settings", icon: "settings", permission: "always" };
export const COMPANY_PROFILE_NAV: NavItem = { label: "Profil Perusahaan", href: "/cms/settings/company", icon: "globe", permission: "canViewActivity", matchPrefix: true };
export const SETTINGS_NAV_ITEMS = [SETTINGS_NAV, COMPANY_PROFILE_NAV];
