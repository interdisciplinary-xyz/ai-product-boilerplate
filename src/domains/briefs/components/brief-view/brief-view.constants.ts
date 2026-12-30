import type { Brief } from '@/payload-types';

export type BriefViewProps = { brief: Brief };

export const TEXT_SECTIONS = ['problem', 'audience'] as const;

export const LIST_SECTIONS = [
  'goals',
  'risks',
  'openQuestions',
  'nextSteps',
] as const;
