import { useMemo } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { getArticleBySlug, getRelatedArticles } from '../data/blogIndex';
import { Link } from '../components/Router';
import { FaqAccordion } from '../components/FaqAccordion';
import { AdSlot } from '../components/AdSlot';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

interface BlogArticlePageProps {
  slug: string;
}

export function BlogArticlePage({ slug }: BlogArticlePageProps) {
  const article = getArticleBySlug(slug);

  const jsonLd = useMemo(() => {
    if (!article) return null;
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Article',
          headline: article.title,
          description: article.metaDescription,
          mainEntityOfPage: `https://loan-calculator-online-free.vercel.app/blog/${article.slug}`,
          publisher: {
            '@type': 'Organization',
            name: 'Loan Calculator — Monthly Payment, Interest & Amortisation Online Free',
            url: 'https://loan-calculator-online-free.vercel.app/',
          },
          datePublished: article.publishedDate,
          dateModified: article.updatedDate,
        },
        {
          '@type': 'FAQPage',
          mainEntity: article.faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.answer,
            },
          })),
        },
      ],
    };
  }, [article]);

  useDocumentMeta({
    title: article
      ? article.metaTitle
      : 'Article Not Found — Loan Calculator',
    description: article
      ? article.metaDescription
      : 'The requested loan guide could not be found.',
    path: article ? `/blog/${article.slug}` : '/blog',
    ogType: 'article',
    jsonLd,
  });

  if (!article) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center space-y-4">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">
          Guide Not Found
        </h1>
        <p className="text-slate-600 dark:text-slate-300">
          We couldn’t find that article. Browse all 10 loan guides or return to the calculator.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link
            to="/blog"
            className="px-4 py-2 text-sm font-semibold rounded-lg bg-emerald-700 text-white hover:bg-emerald-800 transition-colors"
          >
            Browse Blog Guides
          </Link>
          <Link
            to="/"
            className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Loan Calculator
          </Link>
        </div>
      </div>
    );
  }

  const related = getRelatedArticles(article);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-slate-500 dark:text-slate-400 mb-6">
        <Link to="/" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors">
          Home
        </Link>
        <span className="mx-1.5" aria-hidden="true">/</span>
        <Link to="/blog" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors">
          Blog
        </Link>
        <span className="mx-1.5" aria-hidden="true">/</span>
        <span className="text-slate-700 dark:text-slate-300">{article.category}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Main Article Prose */}
        <article className="lg:col-span-8 space-y-8 min-w-0">
          <header className="space-y-4 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                {article.category}
              </span>
              <span aria-hidden="true">·</span>
              <span>{article.readTime}</span>
              <span aria-hidden="true">·</span>
              <span>Published {article.publishedDate}</span>
              <span aria-hidden="true">·</span>
              <span>Updated {article.updatedDate}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 leading-[1.15]">
              {article.title}
            </h1>

            <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-300">
              {article.excerpt}
            </p>
          </header>

          {/* Key Takeaways */}
          <section
            aria-label="Key takeaways"
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900 p-5 sm:p-6"
          >
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3">
              Key Takeaways
            </h2>
            <ul className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300 list-disc pl-5">
              {article.keyTakeaways.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </section>

          {/* Content Sections */}
          <div className="space-y-9">
            {article.sections.map((section) => (
              <section key={section.id} id={section.id} className="space-y-4 scroll-mt-24">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 leading-snug">
                  {section.heading}
                </h2>

                {section.paragraphs.map((p, idx) => (
                  <p
                    key={idx}
                    className="text-[16px] leading-[1.72] text-slate-700 dark:text-slate-300 max-w-[72ch]"
                  >
                    {p}
                  </p>
                ))}

                {section.subheadings?.map((sub) => (
                  <div key={sub.heading} className="pt-2 space-y-3">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                      {sub.heading}
                    </h3>
                    {sub.paragraphs.map((p, idx) => (
                      <p
                        key={idx}
                        className="text-[16px] leading-[1.72] text-slate-700 dark:text-slate-300 max-w-[72ch]"
                      >
                        {p}
                      </p>
                    ))}
                    {sub.bullets && (
                      <ul className="space-y-2 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300 list-disc pl-5">
                        {sub.bullets.map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}

                {section.bullets && (
                  <ul className="space-y-2.5 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300 list-disc pl-5">
                    {section.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                )}

                {section.formula && (
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-2">
                    <div className="font-mono text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 overflow-x-auto">
                      {section.formula.expression}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                      {section.formula.notes}
                    </p>
                  </div>
                )}

                {section.table && (
                  <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                    <table className="w-full text-left border-collapse text-sm">
                      {section.table.caption && (
                        <caption className="text-left px-4 py-2.5 text-xs font-medium text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50">
                          {section.table.caption}
                        </caption>
                      )}
                      <thead className="bg-slate-50 dark:bg-slate-800/70 text-xs font-semibold text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                        <tr>
                          {section.table.headers.map((h) => (
                            <th key={h} scope="col" className="py-2.5 px-4 whitespace-nowrap">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {section.table.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`py-2.5 px-4 text-[13px] ${
                                  cIdx === 0
                                    ? 'font-medium text-slate-900 dark:text-slate-100'
                                    : 'text-slate-700 dark:text-slate-300 tabular-nums'
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            ))}
          </div>

          {/* Inline Calculator Callout */}
          <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/80 dark:bg-emerald-950/40 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Try these numbers in our Loan Calculator
              </h2>
              <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                Test extra payments, compare three lender quotes, and download a full CSV amortisation schedule.
              </p>
            </div>
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold rounded-lg bg-emerald-700 dark:bg-emerald-600 text-white hover:bg-emerald-800 dark:hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0"
            >
              Open Calculator
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Article FAQs */}
          <section aria-label="Article FAQ" className="pt-4">
            <FaqAccordion items={article.faqs} heading="Frequently Asked Questions" />
          </section>

          {/* Back to Blog */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
            <Link
              to="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Back to all 10 loan guides
            </Link>
          </div>
        </article>

        {/* Sidebar */}
        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          {/* Table of Contents */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3">
              In This Guide
            </h2>
            <nav aria-label="Table of contents">
              <ul className="space-y-2 text-sm">
                {article.sections.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        const el = document.getElementById(section.id);
                        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                      className="text-slate-600 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors block leading-snug"
                    >
                      {section.heading}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <AdSlot format="rectangle" label="Advertisement" />

          {/* Related Guides */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Related Guides
            </h2>
            <ul className="space-y-4 divide-y divide-slate-100 dark:divide-slate-800">
              {related.map((item) => (
                <li key={item.slug} className="pt-3 first:pt-0">
                  <Link
                    to={`/blog/${item.slug}`}
                    className="group block space-y-1"
                  >
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {item.category} · {item.readTime}
                    </span>
                    <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors leading-snug">
                      {item.title}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
