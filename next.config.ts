import type { NextConfig } from "next";

import { TRANSFER_ROUTES } from './src/lib/transfer-routes';

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: '/transport', destination: '/transportation', permanent: true },
      ...TRANSFER_ROUTES.map(route => ({
        source: `/transportation/${route.id}`,
        destination: `/transportation/${route.slug}`,
        permanent: true,
      })),
    ];
  },
};

export default nextConfig;
