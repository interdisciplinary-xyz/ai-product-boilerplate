import { type CollectionConfig, Forbidden } from 'payload';

import {
  isOperator,
  isOperatorField,
  selfOrOperator,
} from '../../access/access';
import { deleteOwnedRows } from '../../hooks/delete-owned-rows';

const WEEK = 60 * 60 * 24 * 7;

export const Users: CollectionConfig = {
  slug: 'users',
  access: {
    admin: ({ req }) => req.user?.operator === true,
    create: isOperator,
    delete: isOperator,
    read: selfOrOperator,
    unlock: isOperator,
    update: isOperator,
  },
  admin: {
    defaultColumns: ['email', 'name', 'operator', 'createdAt'],
    useAsTitle: 'email',
  },
  auth: {
    cookies: {
      sameSite: 'Lax',
      secure:
        process.env.NODE_ENV === 'production' &&
        // `next start` on plain http, as in the e2e suite.
        !process.env.SITE_URL?.startsWith('http://'),
    },
    lockTime: 10 * 60 * 1000,
    maxLoginAttempts: 5,
    tokenExpiration: WEEK,
    // Signing out ends the session on the server, not only in the browser.
    useSessions: true,
  },
  fields: [
    { name: 'name', maxLength: 80, required: true, type: 'text' },
    {
      name: 'operator',
      access: { create: isOperatorField, update: isOperatorField },
      admin: { description: 'May open /admin and see every account.' },
      defaultValue: false,
      saveToJWT: true,
      type: 'checkbox',
    },
  ],
  hooks: {
    beforeDelete: [deleteOwnedRows],
    beforeOperation: [
      // Payload's "first user" route skips access control. On an empty
      // database it would hand a stranger an operator account.
      ({ operation, req }) => {
        if (
          operation === 'create' &&
          req.payloadAPI !== 'local' &&
          req.user?.operator !== true
        ) {
          throw new Forbidden(req.t);
        }
      },
    ],
  },
};
