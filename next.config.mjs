/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  webpack: (config) => {
    // Stub unused optional wagmi connector peer deps so the barrel import resolves.
    config.resolve.alias = {
      ...(config.resolve.alias ?? {}),
      "@base-org/account": false,
      porto: false,
      "porto/internal": false,
      "@safe-global/safe-apps-provider": false,
      "@safe-global/safe-apps-sdk": false,
      accounts: false,
    };
    return config;
  },
};
export default nextConfig;
