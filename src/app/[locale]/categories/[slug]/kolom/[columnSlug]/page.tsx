import {setRequestLocale} from 'next-intl/server';
import {ColumnDetailView} from '@/features/columns/components/ColumnDetailView';
export default async function PublicationColumnPage({params}:{params:Promise<{locale:string;slug:string;columnSlug:string}>}){const {locale,columnSlug}=await params;setRequestLocale(locale);return <ColumnDetailView slug={columnSlug}/>;}

export {generateMetadata} from '../page';
