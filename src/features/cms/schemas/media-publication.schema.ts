import {z} from 'zod';
const optionalId=z.string().uuid().or(z.literal('')).nullable();
export const mediaPublicationSchema=z.object({
 version:z.number().int().min(1),display_name:z.string().trim().min(1,'Nama media wajib diisi').max(100),
 logo_url:z.string().url().or(z.literal('')).nullable(),accent_color:z.string().regex(/^#[0-9a-f]{6}$/i),
 network_order:z.number().int().min(0).max(1000),is_enabled:z.boolean(),
 module_topic_ids:z.array(z.string().uuid().or(z.literal(''))).max(2),topic_leads:z.record(z.string().uuid()),
 lead_id:optionalId,supporting_ids:z.array(optionalId).max(3),
 viral_ids:z.array(optionalId).max(3).optional(),
 topics:z.array(z.object({id:z.string().uuid(),navigation_order:z.number().int().min(0).max(1000),navigation_active:z.boolean()})),
}).superRefine((value,ctx)=>{
 const opening=[value.lead_id,...value.supporting_ids].filter(Boolean);
 if(new Set(opening).size!==opening.length)ctx.addIssue({code:'custom',path:['supporting_ids'],message:'Berita utama dan Sorotan harus berbeda'});
 const viral=(value.viral_ids||[]).filter(Boolean);
 if(new Set(viral).size!==viral.length||viral.some(id=>opening.includes(id)))ctx.addIssue({code:'custom',path:['viral_ids'],message:'Artikel Viral harus berbeda dari Berita utama dan Sorotan'});
 const modules=value.module_topic_ids.filter(Boolean);
 if(new Set(modules).size!==modules.length)ctx.addIssue({code:'custom',path:['module_topic_ids'],message:'Pilih topik yang berbeda'});
});
