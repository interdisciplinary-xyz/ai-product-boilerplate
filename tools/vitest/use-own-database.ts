import { randomUUID } from 'node:crypto';

/** Test files run at the same time, so each gets a database of its own. */
process.env.MONGODB_URI = `${process.env.TEST_MONGODB_ORIGIN ?? ''}${randomUUID()}`;
process.env.PAYLOAD_SECRET = 'only-for-the-integration-tests-0123456789';
