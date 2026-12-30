import type { CollectionConfig } from 'payload';

import { nobody, ownerOrOperator } from '../../access/access';

/** Written only by the app's actions, so `/api` and `/admin` are read-only. */
export const Briefs: CollectionConfig = {
  slug: 'briefs',
  access: {
    create: nobody,
    delete: ownerOrOperator,
    read: ownerOrOperator,
    update: nobody,
  },
  admin: {
    defaultColumns: ['title', 'owner', 'createdAt'],
    useAsTitle: 'title',
  },
  // The list page: one owner, newest first.
  indexes: [{ fields: ['owner', 'createdAt'] }],
  fields: [
    {
      name: 'owner',
      index: true,
      relationTo: 'users',
      required: true,
      type: 'relationship',
    },
    { name: 'title', required: true, type: 'text' },
    { name: 'notes', required: true, type: 'textarea' },
    { name: 'summary', required: true, type: 'textarea' },
    { name: 'problem', required: true, type: 'textarea' },
    { name: 'audience', required: true, type: 'textarea' },
    { name: 'goals', hasMany: true, type: 'text' },
    { name: 'risks', hasMany: true, type: 'text' },
    { name: 'openQuestions', hasMany: true, type: 'text' },
    { name: 'nextSteps', hasMany: true, type: 'text' },
  ],
};
