import config from '@payload-config';
import { generatePageMetadata, RootPage } from '@payloadcms/next/views';
import type { Metadata } from 'next';

import { importMap } from '../importMap';

type Args = {
  params: Promise<{ segments: string[] }>;
  searchParams: Promise<{ [key: string]: string | string[] }>;
};

export const generateMetadata = (args: Args): Promise<Metadata> =>
  generatePageMetadata({ config, ...args });

const Page = (args: Args) => RootPage({ config, importMap, ...args });

export default Page;
