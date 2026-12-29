import { BlogArticle } from '../types/loan';
import { BLOG_ARTICLES_PART_1 } from './blogArticlesPart1';
import { BLOG_ARTICLES_PART_2 } from './blogArticlesPart2';

export const ALL_BLOG_ARTICLES: BlogArticle[] = [
  ...BLOG_ARTICLES_PART_1,
  ...BLOG_ARTICLES_PART_2,
];

export const BLOG_CATEGORIES = Array.from(
  new Set(ALL_BLOG_ARTICLES.map((article) => article.category))
);

export function getArticleBySlug(slug: string): BlogArticle | undefined {
  return ALL_BLOG_ARTICLES.find((article) => article.slug === slug);
}

export function getRelatedArticles(article: BlogArticle): BlogArticle[] {
  return article.relatedSlugs
    .map((slug) => getArticleBySlug(slug))
    .filter((item): item is BlogArticle => Boolean(item));
}
