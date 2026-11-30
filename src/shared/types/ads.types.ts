import profiles from '@/shared/contracts/ad-profiles.json';
export type AdPlacement = keyof typeof profiles;
export type ContentGridAdPlacement = Extract<AdPlacement, 'IN_FEED'|'LATEST_VIDEOS'>;
export const AD_PLACEMENT_VALUES = Object.keys(profiles) as AdPlacement[];
export const AD_PLACEMENT_GUIDELINES = Object.fromEntries(Object.entries(profiles).map(([key,value])=>[key,{...value,ratio:value.width/value.height,aspectRatio:`${value.width} / ${value.height}`}])) as Record<AdPlacement,{label:string;dimensions:string;tip:string;ratio:number;aspectRatio:string;width:number;height:number}>;
export function isAdPlacement(value:string):value is AdPlacement{return AD_PLACEMENT_VALUES.includes(value as AdPlacement);}
export function matchesAdRatio(placement:AdPlacement,width:number,height:number){return width>0&&height>0&&Math.abs(width/height/AD_PLACEMENT_GUIDELINES[placement].ratio-1)<=0.005;}
export const AD_LABELS={id:'Iklan',en:'Advertisement',uz:'Reklama'} as const;
export function adSlotLabel(placement:AdPlacement,scope:'homepage'|'category'='homepage'){return placement==='IN_FEED'&&scope==='homepage'?'Berita Terbaru':AD_PLACEMENT_GUIDELINES[placement].label;}
