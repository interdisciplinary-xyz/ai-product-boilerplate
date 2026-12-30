import type { MetadataRoute } from 'next';

const robots = (): MetadataRoute.Robots => ({
  rules: {
    allow: '/',
    disallow: ['/admin', '/api', '/graphql'],
    userAgent: '*',
  },
});

export default robots;
