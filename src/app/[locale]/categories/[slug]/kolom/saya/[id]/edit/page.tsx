import {setRequestLocale} from 'next-intl/server';
import {EditColumnView} from '@/features/columns/components/EditColumnView';
export default async function EditPublicationColumnPage({params}:{params:Promise<{locale:string;slug:string;id:string}>}){const {locale,id}=await params;setRequestLocale(locale);return <EditColumnView columnId={id}/>;}
