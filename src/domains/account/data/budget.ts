import 'server-only';

import { spentUsd } from '@/lib/ai/budget';
import { env } from '@/lib/env/env';
import { payloadClient } from '@/lib/payload/client';

export const loadBudget = async (userId: string) => ({
  limitUsd: env().AI_MONTHLY_BUDGET_USD,
  spentUsd: await spentUsd(await payloadClient(), userId),
});
