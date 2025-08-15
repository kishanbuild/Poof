/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        formats: ["image/avif", "image/webp"],
    remotePatterns: [],
    },
    reactStrictMode: true,
}
const withPWA = require("next-pwa")({
    dest: "public",
    register: true,
    skipWaiting: true,
    disable: process.env.NODE_ENV === "development",
    runtimeCaching: [
        {
            urlPattern: /^\/$/,
            handler: 'NetworkFirst',
            options: {
                cacheName: 'rootCache',
                expiration: {
                    maxEntries: 200,
                },
            },
        },
    ],
});

module.exports = withPWA(nextConfig);