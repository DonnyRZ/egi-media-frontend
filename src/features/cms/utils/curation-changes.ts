import type { CurationSlots } from "@/features/curation/types";

export function countCurationChanges(slots: CurationSlots,baseline: CurationSlots) {
  let articles=0,videos=0;
  for(const group of new Set([...Object.keys(slots),...Object.keys(baseline)])) {
    const count=Math.max(slots[group]?.length??0,baseline[group]?.length??0);
    for(let index=0;index<count;index++) {
      if((slots[group]?.[index]??null)===(baseline[group]?.[index]??null))continue;
      if(group==="videos"||group==="featuredVideo")videos++;else articles++;
    }
  }
  return {articles,videos,total:articles+videos};
}
