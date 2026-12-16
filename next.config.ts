import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    // Emit a self-contained server (.next/standalone) for the Docker image.
    output: "standalone",
    eslint: {
        ignoreDuringBuilds: true,
    },
    typescript: {
        ignoreBuildErrors: true,
    },
};

export default nextConfig;
