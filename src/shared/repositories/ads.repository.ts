import {
  fetchActiveAdsByPlacement,
  trackAdClick,
  trackAdImpression,
} from "@/shared/services/ads.service";
import type { AdPlacement } from "@/shared/types/ads.types";

export async function getActiveAdsByPlacement(placement: AdPlacement,scope:'homepage'|'category'='homepage',categoryId?:string) {
  return fetchActiveAdsByPlacement(placement,scope,categoryId);
}

export async function recordAdImpression(id: string) {
  return trackAdImpression(id);
}

export async function recordAdClick(id: string) {
  return trackAdClick(id);
}
