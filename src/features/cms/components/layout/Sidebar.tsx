"use client";
import {canVisitPage} from '@/features/cms/constants/rbac';

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/shared/lib/cn";
import { Icons } from "@/features/cms/components/ui/Icons";
import { NAV_SECTIONS, SETTINGS_NAV_ITEMS, type NavItem } from "./nav.config";
import { usePermissions } from "@/features/cms/hooks/usePermissions";
import { useCmsLayoutStore } from "@/features/cms/stores/cms-layout.store";

function NavLink({ item, pathname }: { item: NavItem; pathname: string }) {
  const {role}=usePermissions();
  const allowed=canVisitPage(role,item.href);
  const active = item.matchPrefix ? pathname.startsWith(item.href) : pathname === item.href;
  const close = useCmsLayoutStore(state => state.setSidebarOpen);
  const Icon = Icons[item.icon];
  return <Link href={item.href} onClick={() => close(false)}
    aria-current={active ? "page" : undefined} className={cn("cms-nav-link", active && "is-active")}>
    <Icon className="h-6 w-6" /> <span>{item.label}</span>{!allowed&&<span className="cms-nav-lock" title="Akses dibatasi"><Icons.lock/></span>}
  </Link>;
}

export function Sidebar() {
  const pathname = usePathname();
  const open = useCmsLayoutStore(state => state.isSidebarOpen);
  const setOpen = useCmsLayoutStore(state => state.setSidebarOpen);
  return <>
    {open && <button type="button" aria-label="Tutup menu" className="fixed inset-0 z-30 bg-neutral-900/40 lg:hidden" onClick={() => setOpen(false)} />}
    <aside className={cn("cms-sidebar", open && "is-open")}>
      <Link href="/cms" className="cms-brand" aria-label="EGI Media CMS">
        <span className="cms-brand-mark"><img src="/images/Logo_EGI-Media-2.png" alt="EGI Media" /></span>
        <span className="cms-brand-name">Editorial<br />CMS</span>
      </Link>
      <nav aria-label="Menu CMS">
        {NAV_SECTIONS.map((section, index) => {
          const items = section.items;
          if (section.title === "Lainnya") return <details key="tools" className="cms-nav-tools"><summary>Alat tambahan</summary>
            {items.map(item => <NavLink key={item.href} item={item} pathname={pathname} />)}</details>;
          return items.length ? <div key={section.title ?? index} className="cms-nav-group">
            {section.title && <p className="cms-nav-title">{section.title}</p>}
            {items.map(item => <NavLink key={item.href} item={item} pathname={pathname} />)}
          </div> : null;
        })}
        <div className="cms-nav-group">{SETTINGS_NAV_ITEMS.map(item =>
          <NavLink key={item.href} item={item} pathname={pathname} />)}</div>
      </nav>
    </aside>
  </>;
}
