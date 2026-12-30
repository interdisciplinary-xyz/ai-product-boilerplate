import type { Access, FieldAccess } from 'payload';

/**
 * Who may do what over Payload's own surfaces: `/admin` and `/api`. The app's
 * loaders and actions use the Local API, which skips these rules, so each of
 * them filters by owner itself.
 */
export const nobody: Access = () => false;

export const isOperator: Access = ({ req }) => req.user?.operator === true;

export const isOperatorField: FieldAccess = ({ req }) =>
  req.user?.operator === true;

/** Operators see every row, everyone else only their own. */
export const ownerOrOperator: Access = ({ req }) => {
  if (!req.user) {
    return false;
  }
  return req.user.operator === true || { owner: { equals: req.user.id } };
};

export const selfOrOperator: Access = ({ req }) => {
  if (!req.user) {
    return false;
  }
  return req.user.operator === true || { id: { equals: req.user.id } };
};
