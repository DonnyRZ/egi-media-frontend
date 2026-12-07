export const CMS_ROLE_LABELS:Record<string,string>={superadmin:'Super Admin',editor_in_chief:'Pemimpin Redaksi',author:'Penulis',member:'Member',visitor:'Visitor'};
export const isEditorialLead=(role:string|null|undefined)=>role==='superadmin'||role==='editor_in_chief';
export const isEditorialUser=(role:string|null|undefined)=>isEditorialLead(role)||role==='author';
export type CmsPagePermission='editorial'|'lead'|'system';
interface PageAccess{prefix:string;title:string;permission:CmsPagePermission;}
export const CMS_PAGE_ACCESS:PageAccess[]=[
 {prefix:'/cms/pengajuan',title:'Pengajuan Redaksi',permission:'lead'},
 {prefix:'/cms/settings/company',title:'Profil Perusahaan',permission:'system'},
 {prefix:'/cms/settings/social',title:'Pengaturan Sosial Media',permission:'system'},
 {prefix:'/cms/users',title:'Pengguna',permission:'system'},
 {prefix:'/cms/audit-logs',title:'Audit Log',permission:'system'},
 {prefix:'/cms/media',title:'Pengaturan Media',permission:'system'},
 {prefix:'/cms/ads',title:'Iklan',permission:'lead'},
 {prefix:'/cms/columns',title:'Kolom Kontributor',permission:'lead'},
 {prefix:'/cms/video-catalog',title:'Program dan Koleksi Video',permission:'lead'},
];
export function pageAccess(path:string){return CMS_PAGE_ACCESS.find(page=>path===page.prefix||path.startsWith(page.prefix+'/'))??{prefix:path,title:'CMS',permission:'editorial' as const};}
export function canVisitPage(role:string|null|undefined,path:string){
 const access=pageAccess(path);if(!isEditorialUser(role))return false;
 return access.permission==='system'?role==='superadmin':access.permission==='lead'?isEditorialLead(role):true;
}
export function requiredRole(path:string){return pageAccess(path).permission==='system'?'Super Admin':pageAccess(path).permission==='lead'?'Pemimpin Redaksi atau Super Admin':'Penulis, Pemimpin Redaksi, Super Admin';}
