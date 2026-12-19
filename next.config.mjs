/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  images: {
    unoptimized: false,
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [320, 480, 640, 768, 1024, 1280, 1536, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'firebasestorage.googleapis.com',
        pathname: '/v0/b/boutique-f2fcb.firebasestorage.app/**',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
      {
        protocol: 'https',
        hostname: 'via.placeholder.com',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
    dangerouslyAllowSVG: false,
  },
  experimental: {
    optimizeCss: process.env.NODE_ENV === 'production',
    optimizePackageImports: ['framer-motion'],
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
    if (!isServer) {
      config.optimization.splitChunks = {
        chunks: 'all',
        cacheGroups: {
          vendor: {
            test: /[\\/]node_modules[\\/]/,
            name: 'vendors',
            priority: -10,
          },
          react: {
            test: /[\\/]node_modules[/]react/,
            name: 'react',
            priority: -20,
          },
        },
      }
    }
    return config
  },
}

// Bundle analyzer — only runs when ANALYZE env var is true
let config = nextConfig
try {
  const { default: withBundleAnalyzer } = await import(
    '@next/bundle-analyzer'
  ).then(m => (m.default ? m : { default: m }))
  config = withBundleAnalyzer({
    enabled: process.env.ANALYZE === 'true',
    openForAll: true,
    analyzerPort: 8888,
  })(nextConfig)
} catch (_) {}

export default config