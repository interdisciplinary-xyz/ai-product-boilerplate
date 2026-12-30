import type { CollectionConfig } from 'payload';

import { nobody, ownerOrOperator } from '../../access/access';

/** Written only by the app's actions, so `/api` and `/admin` are read-only. */
export const __Plural__: CollectionConfig = {
  slug: '__plural__',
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
  indexes: [{ fields: ['owner', 'createdAt'] }],
  fields: [
    {
      name: 'owner',
      index: true,
      relationTo: 'users',
      required: true,
      type: 'relationship',
    },
    { name: 'title', maxLength: 120, required: true, type: 'text' },
  ],
};
