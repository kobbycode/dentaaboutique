/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    unoptimized: true,
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [320, 480, 640, 768, 1024, 1280, 1536],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'firebasestorage.googleapis.com',
        pathname: '/v0/b/dentaahs-heritage.firebasestorage.app/**',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
      {
        protocol: 'https',
        hostname: 'via.placeholder.com',
      },
    ],
    dangerouslyAllowSVG: true,
  },
  experimental: {
    optimizeCss: process.env.NODE_ENV === 'production',
  },
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.resolve.alias = {
        ...config.resolve.alias,
        'firebase/app': false,
        'firebase/auth': false,
        'firebase/firestore': false,
        'firebase/storage': false,
      }
    }
    if (!isServer && typeof config.optimization.splitChunks === 'object') {
      config.optimization.splitChunks.cacheGroups = {
        ...config.optimization.splitChunks.cacheGroups,
        vendor: {
          test: /[\\/]node_modules[\\/]/,
          name: 'vendors',
          chunks: 'all',
          priority: -10,
        },
      }
    }
    return config
  },
}

// Bundle analyzer — only runs when ANALYZE env var is true
let config = nextConfig
try {
  const { default: withBundleAnalyzer } = await import('@next/bundle-analyzer').then(m => m.default ? m : { default: m })
  config = withBundleAnalyzer({ enabled: process.env.ANALYZE === 'true' })(nextConfig)
} catch (_) {}

export default config
