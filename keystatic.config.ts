import { config, fields, collection } from '@keystatic/core';
import { TAG_OPTIONS } from './src/lib/tags';

export default config({
  storage:
    process.env.NODE_ENV === 'production'
      ? { kind: 'github', repo: 'juliethiri/julietedjere-portfolio' }
      : { kind: 'local' },
  collections: {
    blog: collection({
      label: 'Field notes',
      slugField: 'title',
      path: 'src/content/blog/*',
      format: { contentField: 'content' },
      entryLayout: 'content',
      columns: ['title', 'publishedAt', 'description'],
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        description: fields.text({
          label: 'Description',
          multiline: true,
          validation: { length: { min: 40, max: 220 } },
        }),
        publishedAt: fields.date({
          label: 'Published',
          defaultValue: { kind: 'today' },
        }),
        updatedAt: fields.date({
          label: 'Updated',
          validation: { isRequired: false },
        }),
        tags: fields.multiselect({
          label: 'Tags',
          options: TAG_OPTIONS,
        }),
        coverImage: fields.image({
          label: 'Cover image',
          directory: 'public/images/blog',
          publicPath: '/images/blog/',
          validation: { isRequired: false },
        }),
        coverAlt: fields.text({
          label: 'Cover alt text',
          validation: { isRequired: false },
        }),
        canonicalUrl: fields.url({
          label: 'Canonical URL',
          description: 'Set this when the post was first published elsewhere.',
          validation: { isRequired: false },
        }),
        draft: fields.checkbox({ label: 'Draft' }),
        featured: fields.checkbox({ label: 'Featured' }),
        content: fields.markdoc({
          label: 'Content',
          options: {
            image: {
              directory: 'public/images/blog',
              publicPath: '/images/blog/',
            },
          },
        }),
      },
    }),
  },
});
