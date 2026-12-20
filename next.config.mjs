/** @type {import('next').NextConfig} */
const nextConfig = {
    // A self-contained server in .next/standalone, so the Docker image ships only what the app needs.
    output: 'standalone',
}

export default nextConfig
