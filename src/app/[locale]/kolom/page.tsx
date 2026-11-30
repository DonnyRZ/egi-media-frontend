import {Suspense} from 'react';
import {setRequestLocale} from 'next-intl/server';
import {ColumnsDirectory} from '@/features/columns/components/ColumnsDirectory';
export default async function ColumnsPage({params}:{params:Promise<{locale:string}>}){const {locale}=await params;setRequestLocale(locale);return <Suspense><ColumnsDirectory/></Suspense>;}
