import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const nextConfig: NextConfig = {
  agentRules: false,
  images: { formats: ['image/avif', 'image/webp'], qualities: [75, 85] },
};

export default createNextIntlPlugin('./src/i18n/request.ts')(nextConfig);
