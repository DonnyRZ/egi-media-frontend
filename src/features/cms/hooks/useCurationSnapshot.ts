"use client";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchCurationPreview } from "@/features/curation/service";
import type { CurationWrite } from "@/features/curation/types";
export function useCurationSnapshot(page: string, payload: CurationWrite | null) {
  const [settled, setSettled] = useState<CurationWrite | null>(null);
  useEffect(() => { const timer = setTimeout(() => setSettled(payload), 300); return () => clearTimeout(timer); }, [payload]);
  const preview = useQuery({ queryKey: ["cms", "curation-preview", page, settled], queryFn: () => fetchCurationPreview(page, settled!), enabled: Boolean(settled && page !== "home"), retry: false });
  return { preview, settled };
}
