"use client";

import type {UseFormRegister} from 'react-hook-form';
import {useTranslations} from 'next-intl';
import {useMediaNetwork,usePublication} from '@/features/media/hooks/useMedia';
import type {ColumnFormValues} from '../schemas/column.schema';

export function ColumnMediaField({register,error}:{register:UseFormRegister<ColumnFormValues>;error?:string}){
  const t=useTranslations('publicationColumns');
  const media=usePublication();
  const network=useMediaNetwork();
  return <div className="space-y-2"><label className="block text-sm font-semibold" htmlFor={media?undefined:'column-originating-media'}>{t('mediaLabel')}</label>
    {media?<><p className="text-sm">{media.display_name}</p><input type="hidden" {...register('categoryId')}/></>:<select id="column-originating-media" className="min-h-11 w-full rounded border border-neutral-300 bg-white px-3 text-ink" aria-invalid={Boolean(error)} {...register('categoryId')}><option value="">{t('mediaPlaceholder')}</option>{network.data?.map(item=><option key={item.id} value={item.id}>{item.display_name}</option>)}</select>}
    {error?<p className="text-sm text-red-700" role="alert">{error}</p>:null}
  </div>;
}
