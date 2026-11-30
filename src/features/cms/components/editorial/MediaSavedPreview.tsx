"use client";
import {useState} from 'react';
import Link from 'next/link';
import type {MediaProfile} from '@/features/media/types';
export function MediaSavedPreview({profile}:{profile:MediaProfile}){
 const [mobile,setMobile]=useState(false);
 return <section className="rounded-lg border border-neutral-200 bg-white p-4 dark:border-neutral-700 dark:bg-neutral-900"><div className="mb-4 flex flex-wrap items-center gap-3"><h2 className="mr-auto font-semibold">Preview tersimpan</h2>{[false,true].map(value=><button key={String(value)} className="min-h-11 rounded-full border px-4 text-sm" type="button" aria-pressed={mobile===value} onClick={()=>setMobile(value)}>{value?'Mobile':'Desktop'}</button>)}<Link className="text-sm underline" href={`/id/categories/${profile.slug}`} target="_blank">Buka media</Link></div><div className="overflow-auto bg-neutral-100"><iframe title={`Preview ${profile.display_name}`} src={`/id/categories/${profile.slug}?preview=${profile.version}`} className="mx-auto block border-0 bg-white" style={{width:mobile?390:1280,height:800,maxWidth:'none'}}/></div></section>;
}
