"use client";
import {useEffect,useState} from 'react';
import {fetchCurrentUser} from '@/features/auth/services/auth.service';
import {useAuthStore} from '@/features/auth/stores/auth.store';
interface AccessSession{path:string;role:string|null;error:string|null;}
/** Revalidate before destination data mounts; keep the current view during focus refreshes. */
export function useCmsAccessSession(path:string){
 const [session,setSession]=useState<AccessSession>({path:'',role:null,error:null});
 const setUser=useAuthStore(state=>state.setUser);
 useEffect(()=>{
  let active=true;
  const refresh=async()=>{try{
   const user=await fetchCurrentUser();if(!active)return;setUser(user);setSession({path,role:user.role,error:null});
  }catch{if(active)setSession(current=>current.path===path?current:{path,role:null,error:'Hak akses belum dapat diverifikasi. Coba buka kembali halaman ini.'});}};
  void refresh();window.addEventListener('focus',refresh);
  return()=>{active=false;window.removeEventListener('focus',refresh);};
 },[path,setUser]);
 return {...session,pending:session.path!==path};
}
