"use client";
import { useState } from "react";
import { AdMedia } from "@/features/ads/components/AdMedia";
import { AdFormModal } from "./AdFormModal";
import { RouteGuard } from "@/features/cms/components/auth/RouteGuard";
import { PageHeader } from "@/features/cms/components/layout/PageHeader";
import { Badge } from "@/features/cms/components/ui/Badge";
import { Button } from "@/features/cms/components/ui/Button";
import { Card } from "@/features/cms/components/ui/Card";
import { Icons } from "@/features/cms/components/ui/Icons";
import { ErrorState, LoadingState, EmptyState } from "@/features/cms/components/ui/StateViews";
import { useAdMutations, useCmsAds } from "@/features/cms/hooks/useCmsAds";
import type { AdFormValues } from "@/features/cms/schemas/cms.schemas";
import type { CmsAd } from "@/features/cms/services/cms-ads.service";
import { useToast } from "@/features/cms/stores/cms-toast.store";
import { AD_PLACEMENT_GUIDELINES, adSlotLabel } from "@/shared/types/ads.types";
import { useMediaDirectory } from "@/features/media/hooks/useMedia";
export function AdsView() {
  const toast = useToast(), [editing, setEditing] = useState<CmsAd | null>(null), [pageScope, setPageScope] = useState("homepage");
  const { data: media = [] } = useMediaDirectory();
  const { data, isLoading, isError, refetch } = useCmsAds({ page: 1, limit: 100, active: "all", scope: pageScope === "homepage" ? "homepage" : "category", categoryId: pageScope === "homepage" ? undefined : pageScope });
  const { update } = useAdMutations();
  const ads = (data?.items ?? []).filter(ad => ad.scope !== "category" || ad.placement !== "IN_FEED");
  async function submit(values: AdFormValues) {
    if (!editing) return;
    try { await update.mutateAsync({ id: editing.id, payload: values }); toast.success("Iklan berhasil diperbarui"); setEditing(null); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Iklan belum dapat disimpan"); }
  }
  return <RouteGuard requireSuperadmin><div className={editing ? "cms-advertising has-side-panel" : "cms-advertising"}>
    <PageHeader title="Iklan" description="Kelola materi dan status iklan pada posisi halaman yang tersedia." />
    <label className="mb-6 flex max-w-lg flex-col gap-2 text-sm font-semibold">Halaman iklan
      <select className="cms-field min-h-11 rounded-lg border border-neutral-300 bg-white px-3" value={pageScope} onChange={event => { setEditing(null); setPageScope(event.target.value); }}>
        <option value="homepage">Beranda EGI Media</option>{media.filter(item => item.is_enabled).map(item => <option key={item.id} value={item.id}>{item.display_name}</option>)}
      </select>
    </label>
    {isLoading && <LoadingState label="Memuat iklan…" />}
    {isError && <ErrorState title="Iklan belum dapat dimuat" action={<Button variant="secondary" onClick={() => void refetch()}>Coba lagi</Button>} />}
    {!isLoading && !isError && !ads.length && <EmptyState title="Belum ada slot iklan" />}
    {!!ads.length && <Card><div className="overflow-x-auto"><table className="cms-ad-table w-full text-left text-sm">
      <colgroup><col style={{width:170}}/><col style={{width:170}}/><col style={{width:190}}/><col style={{width:100}}/><col style={{width:80}}/><col style={{width:88}}/></colgroup>
      <thead><tr><th>Posisi & ukuran</th><th>Materi iklan</th><th>Kampanye</th><th>Performa</th><th>Status</th><th><span className="sr-only">Tindakan</span></th></tr></thead>
      <tbody>{ads.map(ad => <tr key={ad.id}>
        <td><strong>{adSlotLabel(ad.placement, ad.scope)}</strong><span>{AD_PLACEMENT_GUIDELINES[ad.placement].dimensions} px</span></td>
        <td><div className="cms-ad-miniature"><div style={{width:Math.min(150,130*AD_PLACEMENT_GUIDELINES[ad.placement].width/AD_PLACEMENT_GUIDELINES[ad.placement].height)}}><AdMedia placement={ad.placement} imageUrl={ad.imageUrl} title={ad.title} imageWidth={ad.imageWidth} imageHeight={ad.imageHeight} /></div></div></td>
        <td><strong>{ad.title || "Belum ada kampanye"}</strong><span className="max-w-48 truncate">{ad.targetUrl || "Belum ada tautan"}</span></td>
        <td><strong>{ad.impressions.toLocaleString("id-ID")}</strong><span>tayangan · {ad.clicks.toLocaleString("id-ID")} klik</span></td>
        <td><Badge tone={ad.isActive ? "success" : "neutral"}>{ad.isActive ? "Aktif" : "Nonaktif"}</Badge></td>
        <td><Button variant="secondary" size="sm" title={`Edit ${adSlotLabel(ad.placement, ad.scope)}`} aria-label={`Edit iklan ${adSlotLabel(ad.placement, ad.scope)}`} onClick={() => setEditing(ad)}><Icons.edit className="h-4 w-4" /></Button></td>
      </tr>)}</tbody>
    </table></div></Card>}
    <p className="mt-4 text-sm text-slate-500">Posisi dan ukuran mengikuti halaman publik. Materi untuk setiap media dikelola terpisah.</p>
    <AdFormModal key={editing?.id ?? "closed"} open={Boolean(editing)} saving={update.isPending} ad={editing} availableAds={ads} onClose={() => setEditing(null)} onSubmit={values => void submit(values)} />
  </div></RouteGuard>;
}
