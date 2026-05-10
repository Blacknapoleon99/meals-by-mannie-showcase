/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'standalone',
  eslint: {
    // During production builds, ignore ESLint errors
    ignoreDuringBuilds: true,
  },
  images: {
    domains: [], // Removed lovable.dev domain
  },
  async redirects() {
    return []
  },
  webpack: (config) => {
    // Handle SVG imports
    config.module.rules.push({
      test: /\.svg$/,
      use: ['@svgr/webpack']
    })
    return config
  }
}

export default nextConfig
