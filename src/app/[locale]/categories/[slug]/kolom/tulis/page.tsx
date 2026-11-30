import {Suspense} from 'react';
import {setRequestLocale} from 'next-intl/server';
import {WriteColumnView} from '@/features/columns/components/WriteColumnView';
export default async function PublicationWritePage({params}:{params:Promise<{locale:string;slug:string}>}){const {locale}=await params;setRequestLocale(locale);return <Suspense><WriteColumnView/></Suspense>;}
