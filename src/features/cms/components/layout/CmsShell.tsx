"use client";

import type { ReactNode } from "react";

import { RouteGuard } from "@/features/cms/components/auth/RouteGuard";
import { Sidebar } from "@/features/cms/components/layout/Sidebar";
import { Topbar } from "@/features/cms/components/layout/Topbar";

export function CmsShell({ children }: { children: ReactNode }) {
  return (
    <RouteGuard>
      <div className="cms-layout">
        <Sidebar />
        <div className="cms-main-column">
          <Topbar />
          <main className="cms-main">{children}</main>
        </div>
      </div>
    </RouteGuard>
  );
}
