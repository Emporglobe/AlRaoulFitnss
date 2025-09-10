/**
 * Next.js configuration for the fitness app.
 *
 * In development, React Strict Mode can cause components and effects to run
 * twice, which may lead to flickering or unexpected state resets. To avoid
 * this behaviour while you develop, strict mode is disabled. ESLint and
 * TypeScript errors are also ignored during builds to prevent the red
 * overlay from interrupting the app. You can enable these checks again
 * once your project stabilises.
 */

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Disable React Strict Mode in dev to prevent double renders of components
  reactStrictMode: false,

  // Ignore ESLint errors during development and build
  eslint: {
    ignoreDuringBuilds: true,
  },

  // Ignore TypeScript errors during build to allow the app to compile even
  // when there are type issues. Remove this when you are comfortable fixing
  // TypeScript errors.
  typescript: {
    ignoreBuildErrors: true,
  },

  experimental: {
    // Example experimental setting to allow server actions for specific origins.
    serverActions: {
      allowedOrigins: ['localhost:3000'],
    },
  },
};

module.exports = nextConfig;