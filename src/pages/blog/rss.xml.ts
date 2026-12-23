import rss from '@astrojs/rss';
import { getPublishedPosts } from '../../lib/blog';

export async function GET(context: { site: URL | undefined }) {
  const posts = await getPublishedPosts();
  const site = context.site ?? new URL('https://julietedjere.com');

  return rss({
    title: 'Field notes · Juliet Edjere A.',
    description:
      'Practical notes on operations, data, legal technology and the work around them.',
    site,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.publishedAt,
      link: `/blog/${post.id}/`,
      categories: post.data.tags,
    })),
    customData: '<language>en-gb</language>',
  });
}
