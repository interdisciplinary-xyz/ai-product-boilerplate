import 'server-only';

import config from '@payload-config';
import { getPayload } from 'payload';

/** Payload caches the instance itself; this only saves passing the config. */
export const payloadClient = () => getPayload({ config });
