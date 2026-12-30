import config from '@payload-config';
import { getPayload } from 'payload';

/**
 * `pnpm make:operator you@example.com` opens /admin to an account that already
 * exists. Sign up in the app first: that way no password passes through a
 * terminal.
 */
const makeOperator = async (email: string | undefined): Promise<string> => {
  if (!email) {
    throw new Error('Usage: pnpm make:operator <email>');
  }
  const payload = await getPayload({ config });
  const { docs } = await payload.update({
    collection: 'users',
    data: { operator: true },
    where: { email: { equals: email.toLowerCase() } },
  });
  if (docs.length === 0) {
    throw new Error('No account has that email. Sign up in the app first.');
  }
  return 'Done. Open /admin.';
};

try {
  console.log(await makeOperator(process.argv[2]));
  process.exit(0);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
