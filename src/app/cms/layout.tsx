import './styles/rbac.css';
import type { Metadata } from "next";
import { Inter, Source_Serif_4 } from "next/font/google";

import { AuthProvider } from "@/features/auth/components/AuthProvider";
import { Toaster } from "@/features/cms/components/ui/Toaster";
import { QueryProvider } from "@/shared/providers/QueryProvider";
import { SITE_ICONS } from "@/shared/constants/site.constants";

import "../globals.css";
import "./cms-design.css";
import "./cms-surfaces.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "600", "700"],
  variable: "--font-serif",
});

export const metadata: Metadata = {
  title: "Editorial CMS | EGI Media",
  description: "Internal editorial content management for EGI Media.",
  icons: SITE_ICONS,
  robots: { index: false, follow: false },
};

// Normalize legacy dark sessions before paint: CMS uses one editorial palette.
const THEME_INIT_SCRIPT = `document.documentElement.classList.remove('dark');document.documentElement.style.colorScheme='light';`;

export default function CmsRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" data-cms-theme="light" suppressHydrationWarning>
      <head>
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}
        />
      </head>
      <body
        suppressHydrationWarning
        className={`cms-root ${inter.variable} ${sourceSerif.variable} font-sans`}
      >
        <QueryProvider>
          <AuthProvider>
            {children}
            <Toaster />
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
