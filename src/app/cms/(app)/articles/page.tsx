import { ArticleListView } from "@/features/cms/components/articles/ArticleListView";
import { Suspense } from "react";
import { LoadingState } from "@/features/cms/components/ui/StateViews";

export default function CmsArticlesPage() {
  return <Suspense fallback={<LoadingState />}><ArticleListView /></Suspense>;
}
