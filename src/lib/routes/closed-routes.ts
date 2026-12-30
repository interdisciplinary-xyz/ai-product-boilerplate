/**
 * Payload routes nobody needs here. On an empty database the first two create
 * any account the caller describes, an operator included. The `users`
 * collection refuses them as well: a proxy is not a security boundary.
 */
const CLOSED = [
  '/admin/create-first-user',
  '/api/users/first-register',
  '/api/users/init',
  '/api/users/forgot-password',
  '/api/users/reset-password',
];

export const isClosedRoute = (pathname: string): boolean => {
  const path = pathname.toLowerCase().replace(/\/+/g, '/').replace(/\/$/, '');
  return CLOSED.includes(path);
};
