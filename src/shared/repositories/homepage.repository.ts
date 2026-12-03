import {
  HOMEPAGE_LIMITS,
  HOMEPAGE_PLACEMENTS,
} from "@/shared/constants/homepage.constants";
import { fetchArticles } from "@/shared/services/article.service";
import { fetchCategories } from "@/shared/services/category.service";
import { fetchTopics } from "@/shared/services/topic.service";
import type { ArticlePlacement } from "@/shared/types/api.types";
import type { Article, ContentLocale } from "@/shared/types/article.types";
import type { CategoryNewsGroup } from "@/shared/types/category.types";
import type { HomepageNewsData } from "@/shared/types/homepage.types";
import type { TopicNewsGroup } from "@/shared/types/topic.types";
import { takeUniqueArticles } from "@/shared/utils/unique-articles";
import { selectHomepageNews, selectTrendingNews } from "@/shared/utils/homepage-selection";
import { fetchCuration } from "@/features/curation/service";
import { applyHome } from "@/features/curation/selection";

const EMPTY_ARTICLE_LIST = {
  items: [] as Article[],
  total: 0,
  page: 1,
  limit: 0,
  totalPages: 0,
  failed: true,
};

async function safeFetchArticles(
  params: Parameters<typeof fetchArticles>[0],
): Promise<typeof EMPTY_ARTICLE_LIST> {
  try {
    const result = await fetchArticles(params);
    return {
      items: result?.items ?? [],
      total: result?.total ?? 0,
      page: result?.page ?? 1,
      limit: result?.limit ?? 0,
      totalPages: result?.totalPages ?? 0,
      failed: false,
    };
  } catch {
    return EMPTY_ARTICLE_LIST;
  }
}

async function fetchByPlacement(
  placement: ArticlePlacement,
  limit: number,
  lang: ContentLocale,
): Promise<typeof EMPTY_ARTICLE_LIST> {
  const result = await safeFetchArticles({
    page: 1,
    limit,
    placement,
    sort: "latest",
    lang,
  });
  return result;
}

async function buildCategoryGroups(
  lang: ContentLocale,
  usedIds: Set<string>,
  failedSections: string[],
): Promise<CategoryNewsGroup[]> {
  let categories;
  try {
    categories = await fetchCategories({
      page: 1,
      limit: HOMEPAGE_LIMITS.taxonomyCandidates,
      lang,
    });
  } catch {
    failedSections.push("categories");
    return [];
  }

  const groups: CategoryNewsGroup[] = [];

  for (const category of categories?.items ?? []) {
    if (groups.length >= HOMEPAGE_LIMITS.categoryGroups) break;

    const result = await safeFetchArticles({
      page: 1,
      limit: HOMEPAGE_LIMITS.taxonomyFetchLimit,
      category_id: category.id,
      sort: "latest",
      lang,
    });

    const articles = takeUniqueArticles(
      result.items,
      HOMEPAGE_LIMITS.categoryArticles,
      usedIds,
    );
    if (result.failed && !failedSections.includes("categories")) failedSections.push("categories");

    if (articles.length > 0) {
      groups.push({ category, articles });
    }
  }

  return groups;
}

async function buildTopicGroups(
  lang: ContentLocale,
  failedSections: string[],
): Promise<TopicNewsGroup[]> {
  let topics;
  try {
    topics = await fetchTopics({
      page: 1,
      limit: HOMEPAGE_LIMITS.taxonomyCandidates,
      lang,
    });
  } catch {
    failedSections.push("topics");
    return [];
  }

  const groups: TopicNewsGroup[] = [];

  for (const topic of topics?.items ?? []) {
    if (groups.length >= HOMEPAGE_LIMITS.topicGroups) break;

    const result = await safeFetchArticles({
      page: 1,
      limit: HOMEPAGE_LIMITS.taxonomyFetchLimit,
      topic_id: topic.id,
      sort: "latest",
      lang,
    });

    const articles = takeUniqueArticles(
      result.items,
      HOMEPAGE_LIMITS.topicArticles,
      new Set<string>(),
    );
    if (result.failed && !failedSections.includes("topics")) failedSections.push("topics");

    if (articles.length > 0) {
      groups.push({ topic, articles });
    }
  }

  return groups;
}

/**
 * Homepage feed driven by CMS placement tags and a published fallback pool:
 * - Lead and headlines use the published fallback pool and CMS slot priority.
 * - Trending uses only its manual CMS placement, newest published first;
 *   the dedicated cards and desktop sidebar share this curated list.
 * - The Latest News continuation is an independent chronological feed of the
 *   five newest published stories and may overlap with the opening package.
 * - Category lists deduplicate their stories. Topic cover tiles select their
 *   own published image independently, so category usage cannot hide a topic.
 * - Section failures retain available content and expose scoped retry notices.
 */
export async function getHomepageNews(
  lang: ContentLocale = "id",
): Promise<HomepageNewsData> {
  const taxonomyUsedIds = new Set<string>();

  const [heroItems, headlines, trending, latest, fallbackPool] =
    await Promise.all([
      fetchByPlacement(
        HOMEPAGE_PLACEMENTS.hero,
        HOMEPAGE_LIMITS.heroFeatured,
        lang,
      ),
      fetchByPlacement(
        HOMEPAGE_PLACEMENTS.headline,
        HOMEPAGE_LIMITS.heroHeadlines,
        lang,
      ),
      fetchByPlacement(
        HOMEPAGE_PLACEMENTS.trending,
        HOMEPAGE_LIMITS.breakingNews,
        lang,
      ),
      fetchByPlacement(
        HOMEPAGE_PLACEMENTS.latestNews,
        HOMEPAGE_LIMITS.fallbackPool,
        lang,
      ),
      safeFetchArticles({ page: 1, limit: HOMEPAGE_LIMITS.fallbackPool, sort: "latest", lang }),
    ]);

  const selected = selectHomepageNews({ heroes: heroItems.items, headlines: headlines.items,
    latest: latest.items, pool: fallbackPool.items });
  const failedSections = [
    ...([heroItems, headlines, fallbackPool].some((result) => result.failed) ? ["hero"] : []),
    ...(latest.failed ? ["latest"] : []),
    ...(trending.failed ? ["breaking"] : []),
  ];
  const categories = await buildCategoryGroups(lang, taxonomyUsedIds, failedSections);
  const topics = await buildTopicGroups(lang, failedSections);

  const data: HomepageNewsData = {
    hero: selected.hero,
    breaking: selectTrendingNews(trending.items, HOMEPAGE_LIMITS.breakingNews),
    latest: selected.latest,
    categories: categories ?? [],
    topics: topics ?? [],
    editors: [],
    failedSections,
  };
  try { return applyHome(data, await fetchCuration("home", lang)); }
  catch { return data; }
}
