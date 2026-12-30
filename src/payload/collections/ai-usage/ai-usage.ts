import type { CollectionConfig } from 'payload';

import { isOperator, nobody } from '../../access/access';

/** One row per model call: tokens and money, never the text. */
export const AiUsage: CollectionConfig = {
  slug: 'ai-usage',
  access: {
    create: nobody,
    delete: nobody,
    read: isOperator,
    update: nobody,
  },
  admin: {
    defaultColumns: ['operation', 'model', 'costUsd', 'outcome', 'createdAt'],
    useAsTitle: 'operation',
  },
  fields: [
    {
      name: 'owner',
      index: true,
      relationTo: 'users',
      required: true,
      type: 'relationship',
    },
    { name: 'operation', index: true, required: true, type: 'text' },
    { name: 'model', required: true, type: 'text' },
    { name: 'outcome', required: true, type: 'text' },
    { name: 'inputTokens', required: true, type: 'number' },
    { name: 'outputTokens', required: true, type: 'number' },
    { name: 'costUsd', required: true, type: 'number' },
  ],
};
