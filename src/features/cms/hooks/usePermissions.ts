"use client";
import {useAuthStore} from '@/features/auth/stores/auth.store';
import {isEditorialLead,isEditorialUser} from '@/features/cms/constants/rbac';
export function usePermissions(){
 const role=useAuthStore(state=>state.user?.role??null),isSuperadmin=role==='superadmin',isAuthor=role==='author',isElevated=isEditorialLead(role);
 return {role,isSuperadmin,isAdmin:false,isAuthor,isElevated,
  canManageArticles:isEditorialUser(role),canPublish:isElevated,canApprove:isElevated,
  canManageTaxonomy:isSuperadmin,canManageTags:isSuperadmin,canViewUsers:isSuperadmin,canManageUsers:isSuperadmin,
  canManageVideos:isElevated,canViewActivity:isSuperadmin,canModerateColumns:isElevated,canManageAds:isElevated,canCurate:isEditorialUser(role)};
}
