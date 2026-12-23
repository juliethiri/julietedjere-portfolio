import { getCollection, type CollectionEntry } from 'astro:content';
import { TAG_LABELS } from './tags';

export type Post = CollectionEntry<'blog'>;


export function tagSlug(tag: string): string {
  return tag
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function tagLabel(tag: string): string {
  const key = tag.trim().toLowerCase();
  return TAG_LABELS[key] ?? key.charAt(0).toUpperCase() + key.slice(1);
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export async function getPublishedPosts(): Promise<Post[]> {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  return posts.sort(
    (a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime(),
  );
}

export function getTags(posts: Post[]): { slug: string; label: string; count: number }[] {
  const tags = new Map<string, { label: string; count: number }>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      const slug = tagSlug(tag);
      const current = tags.get(slug);
      tags.set(slug, {
        label: current?.label ?? tagLabel(tag),
        count: (current?.count ?? 0) + 1,
      });
    }
  }
  return [...tags.entries()]
    .map(([slug, value]) => ({ slug, ...value }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

export function postCanonical(post: Post, site: URL | undefined): string {
  if (post.data.canonicalUrl) return post.data.canonicalUrl;
  return new URL(`/blog/${post.id}/`, site ?? 'https://julietedjere.com').href;
}
