import config from '@payload-config';
import { generatePageMetadata, NotFoundPage } from '@payloadcms/next/views';
import type { Metadata } from 'next';

import { importMap } from '../importMap';

type Args = {
  params: Promise<{ segments: string[] }>;
  searchParams: Promise<{ [key: string]: string | string[] }>;
};

export const generateMetadata = (args: Args): Promise<Metadata> =>
  generatePageMetadata({ config, ...args });

const NotFound = (args: Args) => NotFoundPage({ config, importMap, ...args });

export default NotFound;
