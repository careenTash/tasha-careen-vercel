/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config, { isServer }) => {
    if (isServer && Array.isArray(config.externals)) {
      config.externals.push({ ws: 'ws' });
    }

    return config;
  },
};

export default nextConfig;
