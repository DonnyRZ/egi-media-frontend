"use client";
import {usePathname} from 'next/navigation';
import type {ReactNode} from 'react';
import {useCmsAccessSession} from '@/features/cms/hooks/useCmsAccessSession';
import {LoadingState,ErrorState} from '@/features/cms/components/ui/StateViews';
import {canVisitPage,pageAccess,requiredRole} from '@/features/cms/constants/rbac';
import {AccessDenied} from './AccessDenied';
export function CmsPageGuard({children}:{children:ReactNode}){
 const path=usePathname(),session=useCmsAccessSession(path),role=session.role;
 if(session.pending)return <LoadingState label="Memeriksa hak akses" variant="page"/>;
 if(session.error)return <ErrorState title={session.error}/>;
 return canVisitPage(role,path)?<>{children}</>:<AccessDenied role={role} page={pageAccess(path).title} required={requiredRole(path)}/>;
}
