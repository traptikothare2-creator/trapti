
import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/JsonLd';
import PostList from '@/components/PostList';
import Pagination from '@/components/Pagination';
import { getAllPosts } from '@/lib/posts';
import {
  formatDate,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_DESCRIPTION
} from '@/lib/config';
import {
  blogLd,
  ogImage,
  pageMeta,
  pageNum,
  paginate,
  tagPath,
  topTags
} from '@/lib/seo';
import { getSiteSettings } from '@/lib/site-settings';

export const dynamic = 'force-dynamic';

// SEO Metadata
export async function generateMetadata({ searchParams }) {
  const settings = await getSiteSettings();

  const siteName = settings.siteName || SITE_NAME;
  const description = settings.description || SITE_DESCRIPTION;

  const page = pageNum(searchParams);

  return pageMeta({
    title: page > 1 ? `Page ${page}` : siteName,
    absolute: page === 1,
    description,
    path: page > 1 ? `/?page=${page}` : '/',
    image: ogImage(siteName),
  });
}

// Homepage
export default async function Home({ searchParams }) {
  // Fetch website settings
  const settings = await getSiteSettings();

  const siteName = settings.siteName || SITE_NAME;
  const tagline = settings.tagline || SITE_TAGLINE;

  // Fetch blog posts
  const all = await getAllPosts();

  const page = pageNum(searchParams);
  const { items, totalPages } = paginate(all, page);

  if (page > 1 && !items.length) {
    notFound();
  }

  // Empty blog state
  if (!all.length) {
    return (
      <section className="empty">
        <h1>{siteName}</h1>

        <p>
          No posts yet. Sign in to the{' '}
          <Link href="/admin">admin</Link> to write the first one.
        </p>
      </section>
    );
  }

  // Featured post
  const featured = page === 1 ? items[0] : null;

  const list = featured ? items.slice(1) : items;
  const tags = topTags(all);

  return (
    <>
      {/* SEO Heading */}
      <h1 className="sr-only">
        {siteName}: {tagline}
      </h1>

      {/* Structured Data */}
      <JsonLd data={blogLd(items)} />

      {/* Featured Article */}
      {featured && (
        <article className="feature">
          <Link
            href={`/blog/${featured.slug}`}
            className="feature-link"
          >
            {featured.coverImage && (
              <img
                className="feature-img"
                src={featured.coverImage}
                alt={featured.coverAlt || ''}
                fetchPriority="high"
                decoding="async"
              />
            )}

            <time className="date" dateTime={featured.date}>
              {formatDate(featured.date)}
            </time>

            <h2 className="feature-title">
              {featured.title}
            </h2>

            {featured.excerpt && (
              <p className="feature-excerpt">
                {featured.excerpt}
              </p>
            )}
          </Link>
        </article>
      )}

      {/* Topics */}
      {page === 1 && tags.length > 0 && (
        <nav className="tags topics" aria-label="Topics">
          {tags.map((t) => (
            <Link
              key={t.key}
              className="tag-pill"
              href={tagPath(t.name)}
            >
              {t.name}
            </Link>
          ))}
        </nav>
      )}

      {/* Blog Posts */}
      {list.length > 0 && (
        <PostList posts={list} label="Posts" />
      )}

      {/* Pagination */}
      <Pagination
        page={page}
        totalPages={totalPages}
        basePath="/"
      />
    </>
  );
}
