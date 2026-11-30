import {Suspense} from 'react';
import {setRequestLocale} from 'next-intl/server';
import {MyColumnsView} from '@/features/columns/components/MyColumnsView';
export default async function MyPublicationColumnsPage({params}:{params:Promise<{locale:string;slug:string}>}){const {locale}=await params;setRequestLocale(locale);return <Suspense><MyColumnsView/></Suspense>;}
