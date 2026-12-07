import Link from "next/link";

import { Button } from "@/features/cms/components/ui/Button";
import { EmptyState } from "@/features/cms/components/ui/StateViews";
import { contentEmptyState, type ContentKind } from "@/features/cms/utils/content-empty-state";

interface Props {
  kind: ContentKind;
  isAuthor: boolean;
  filtered: boolean;
  onReset: () => void;
  onCreate?: () => void;
}

export function ContentListEmptyState({ kind, isAuthor, filtered, onReset, onCreate }: Props) {
  const copy = contentEmptyState(kind, isAuthor, filtered);
  const action = filtered || onCreate ? (
    <Button onClick={filtered ? onReset : onCreate}>{copy.action}</Button>
  ) : (
    <Link href="/cms/articles/new" className="inline-flex rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent/90">
      {copy.action}
    </Link>
  );
  return <EmptyState title={copy.title} description={copy.description} action={action} />;
}
