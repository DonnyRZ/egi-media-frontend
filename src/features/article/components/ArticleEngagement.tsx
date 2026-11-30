"use client";

import { useEffect, useRef, useState } from "react";
import {useTranslations} from 'next-intl';

import { ArticleShareBar } from "@/features/article/components/ArticleShareBar";
import { SaveArticleButton } from "@/features/saved-articles/components/SaveArticleButton";
import {
  articleViewSessionKey,
  recordViewOnce,
} from "@/shared/lib/engagement-session";
import { trackArticleView } from "@/shared/repositories/article.repository";

interface ArticleEngagementProps {
  articleId: string;
  title: string;
  shareUrl: string;
  initialShareCount: number;
  readerLayout?: boolean;
}

export function ArticleEngagement({
  articleId,
  title,
  shareUrl,
  initialShareCount,
  readerLayout = false,
}: ArticleEngagementProps) {
  const t = useTranslations('article');
  const [shareCount, setShareCount] = useState(initialShareCount);
  const activeArticleId = useRef(articleId);

  useEffect(() => {
    if (activeArticleId.current !== articleId) {
      activeArticleId.current = articleId;
      setShareCount(initialShareCount);
    }
  }, [articleId, initialShareCount]);

  useEffect(() => {
    void recordViewOnce(articleViewSessionKey(articleId), () =>
      trackArticleView(articleId),
    ).catch(() => undefined);
  }, [articleId]);

  return (
    <div className="editorial-actions flex flex-wrap items-center gap-3 border-y border-neutral-200 py-3">
      {readerLayout ? <span className="article-reading-share-label">{t('shareTitle')}</span> : null}
      {shareCount > 0 ? <span className="sr-only">{shareCount}</span> : null}
        <ArticleShareBar
          articleId={articleId}
          leadingAction={<SaveArticleButton articleId={articleId} outlineIcon={readerLayout}/>}
          outlineIcons={readerLayout}
          onShareRecorded={setShareCount}
          shareUrl={shareUrl}
          title={title}
        />
    </div>
  );
}
