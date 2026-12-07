"use client";
import { useState } from "react";
import Link from "next/link";
import { useNotifications } from "@/features/notifications/hooks/useNotifications";
import { useNotificationActions } from "@/features/notifications/hooks/useNotificationActions";
import { useTranslationJobs } from "@/features/cms/hooks/useTranslationJobs";
import { useOutsideClick } from "@/shared/hooks/useOutsideClick";
import { Icons } from "@/features/cms/components/ui/Icons";
import { Button } from "@/features/cms/components/ui/Button";
import { LoadingState } from "@/features/cms/components/ui/StateViews";
import { TranslationJobsContent } from "@/features/cms/components/translation-jobs/TranslationJobsContent";
import { formatRelativeTime } from "@/shared/utils/format";
export function CmsNotificationBell() {
  const [open,setOpen]=useState(false),[tab,setTab]=useState("editorial"),ref=useOutsideClick<HTMLDivElement>(()=>setOpen(false));
  const query=useNotifications({refetchInterval:15000,refetchOnWindowFocus:"always",background:true}),actions=useNotificationActions(),jobs=useTranslationJobs();
  const count=query.unreadCount+jobs.activeCount+jobs.failedCount;
  return <div ref={ref} className="relative"><button type="button" aria-label={`Notifikasi${count?`, ${count} belum ditindaklanjuti`:""}`} aria-expanded={open} onClick={()=>{setOpen(value=>!value);if(!open)void query.refetch();}} className="relative flex h-10 w-10 items-center justify-center rounded-lg hover:bg-slate-100"><Icons.bell />{count>0&&<span className="absolute -right-1 -top-1 min-w-4 rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">{count>99?"99+":count}</span>}</button>
    {open&&<section aria-label="Daftar notifikasi" className="absolute right-0 top-full z-40 mt-2 w-[min(100vw-2rem,25rem)] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"><header className="border-b border-slate-200 p-3"><h2 className="font-semibold">Notifikasi</h2><div className="mt-3 flex gap-2"><Button size="sm" variant={tab==="editorial"?"primary":"secondary"} onClick={()=>setTab("editorial")}>Redaksi ({query.unreadCount})</Button><Button size="sm" variant={tab==="translation"?"primary":"secondary"} onClick={()=>setTab("translation")}>Penerjemahan ({jobs.activeCount})</Button></div></header>
      {tab==="translation"?<TranslationJobsContent />:<>{query.isLoading?<LoadingState label="Memuat notifikasi redaksi" compact />:query.isError?<div className="p-5 text-sm" role="alert">Notifikasi belum dapat dimuat. <Button variant="ghost" onClick={()=>void query.refetch()}>Coba lagi</Button></div>:query.notifications.length===0?<p className="p-8 text-center text-sm text-slate-500">Belum ada notifikasi redaksi.</p>:<ul className="max-h-96 overflow-y-auto">{query.notifications.map(notification=>{const href=notification.actionUrl?.startsWith("/cms/")&&!notification.actionUrl.includes("\\")?notification.actionUrl:null;const content=<><strong className="block text-sm">{notification.title}</strong><span className="mt-1 block text-xs leading-relaxed text-slate-600">{notification.message}</span><small className="mt-2 block text-[11px] text-slate-500">{formatRelativeTime(notification.createdAt)}</small></>;return <li key={notification.id} className={`border-b border-slate-100 ${notification.readAt?"":"bg-blue-50/60"}`}>{href?<Link href={href} className="block p-4 hover:bg-blue-50" onClick={()=>{actions.markAsRead(notification.id);setOpen(false);}}>{content}</Link>:<button className="block w-full p-4 text-left" onClick={()=>actions.markAsRead(notification.id)}>{content}</button>}</li>;})}</ul>}{query.unreadCount>0&&<footer className="border-t border-slate-200 p-2"><Button variant="ghost" size="sm" loading={actions.isMarkingAll} onClick={actions.markAllAsRead}>Tandai semua dibaca</Button></footer>}</>}
    </section>}
  </div>;
}
