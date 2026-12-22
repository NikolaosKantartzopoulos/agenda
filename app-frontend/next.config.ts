import type { NextConfig } from 'next';
import { resolveFeEnv } from './src/lib/feEnv';

const fe = resolveFeEnv();

const nextConfig: NextConfig = {
    output: 'standalone',
    env: {
        NEXT_PUBLIC_API_BASE_URL: fe.nextPublicApiBaseUrl,
    },
    typescript: {
        ignoreBuildErrors: false,
    },
    async headers() {
        return [
            {
                source: '/:path*',
                headers: [
                    { key: 'X-Frame-Options', value: 'DENY' },
                    { key: 'X-Content-Type-Options', value: 'nosniff' },
                    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
                    {
                        key: 'Content-Security-Policy',
                        value: "frame-ancestors 'none'; base-uri 'self'",
                    },
                ],
            },
        ];
    },
    async redirects() {
        return [
            { source: '/cycling', destination: '/health/cycling', permanent: true },
            { source: '/running', destination: '/health/running', permanent: true },
        ];
    },
    async rewrites() {
        if (!fe.apiRewriteDestination) return [];
        return [{ source: '/api/:path*', destination: `${fe.apiRewriteDestination}/:path*` }];
    },
};

export default nextConfig;
