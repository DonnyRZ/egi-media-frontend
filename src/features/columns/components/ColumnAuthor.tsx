"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import {
  safeImageSource,
  imageNeedsDirectLoad,
} from "@/shared/utils/safe-image";
import { FALLBACK_ARTICLE_IMAGE } from "@/shared/constants/site.constants";
import type { ColumnAuthor as Author } from "@/features/columns/types/column.types";
import {usePublication} from '@/features/media/hooks/useMedia';
import {publicationColumnsPath} from '../utils/column-paths';
interface ColumnAuthorProps {
  author: Author;
  showBio?: boolean;
}
function AuthorAvatar({ url }: { url: string }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [url]);
  const src = safeImageSource(url);
  if (failed || src === FALLBACK_ARTICLE_IMAGE) return null;
  return (
    <Image
      src={src}
      alt=""
      width={48}
      height={48}
      unoptimized={imageNeedsDirectLoad(src)}
      onError={() => setFailed(true)}
      className="h-12 w-12 rounded-full object-contain"
    />
  );
}
export function ColumnAuthor({ author, showBio = false }: ColumnAuthorProps) {
  const media=usePublication();
  const base=media?publicationColumnsPath(media.slug):'/kolom';
  return (
    <div className="column-author mt-4 flex items-start gap-3">
      {author.avatarUrl ? <AuthorAvatar url={author.avatarUrl} /> : null}
      <div>
        {author.id?<Link
          className="text-sm font-semibold text-primary-700 hover:underline"
          href={`${base}?author_id=${author.id}`}
        >
          {author.fullName}
        </Link>:<span className="text-sm font-semibold">{author.fullName}</span>}
        {showBio && author.bio ? (
          <p className="editorial-summary mt-1 max-w-xl text-sm leading-6 text-neutral-600">
            {author.bio}
          </p>
        ) : null}
      </div>
    </div>
  );
}
