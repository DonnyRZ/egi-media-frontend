import {Suspense} from 'react';
import {setRequestLocale,getTranslations} from 'next-intl/server';
import {PublicationColumnsView} from '@/features/columns/components/PublicationColumnsView';
export async function generateMetadata({params}:{params:Promise<{locale:string}>}){const {locale}=await params;const t=await getTranslations({locale,namespace:'metadata'});return {title:t('columnsTitle'),description:t('columnsDescription')};}
export default async function PublicationColumnsPage({params}:{params:Promise<{locale:string;slug:string}>}){const {locale}=await params;setRequestLocale(locale);return <Suspense><PublicationColumnsView/></Suspense>;}
