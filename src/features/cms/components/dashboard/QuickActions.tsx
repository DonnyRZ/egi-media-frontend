"use client";
import Link from "next/link";
import { Card, CardHeader } from "@/features/cms/components/ui/Card";
import { Icons } from "@/features/cms/components/ui/Icons";
export function QuickActions() {
  return (
    <Card className="cms-dashboard-panel">
      <CardHeader title="Aksi cepat" />
      <div className="grid grid-cols-2 gap-4 p-4">
        <Link
          href="/cms/articles/new"
          className="cms-button cms-button--primary cms-quick-action"
        >
          <Icons.plus />
          Artikel baru
        </Link>
        <Link
          href="/cms/kurasi"
          className="cms-button cms-button--primary cms-quick-action"
        >
          <Icons.columns />
          Buka Kurasi
        </Link>
      </div>
    </Card>
  );
}
