import type { NextConfig } from "next";

// Extra origins allowed to call Server Actions (comma-separated hosts), read at
// BUILD time. Leave unset in production: Next.js then only accepts same-origin
// requests (CSRF protection). Needed behind proxies that rewrite the Origin /
// X-Forwarded-Host headers, e.g. GitHub Codespaces port forwarding:
//   docker build --build-arg SERVER_ACTIONS_ALLOWED_ORIGINS=localhost:3000 ...
const serverActionsAllowedOrigins = (process.env.SERVER_ACTIONS_ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

const nextConfig: NextConfig = {
    // Emit a self-contained server (.next/standalone) ONLY for the Docker image.
    // Azure App Service runs `next start`, which is incompatible with standalone
    // output, so enable it only when DOCKER_BUILD=true is set during the build.
    ...(process.env.DOCKER_BUILD === "true" && { output: "standalone" as const }),
    eslint: {
        ignoreDuringBuilds: true,
    },
    typescript: {
        ignoreBuildErrors: true,
    },
    ...(serverActionsAllowedOrigins.length > 0 && {
        experimental: {
            serverActions: { allowedOrigins: serverActionsAllowedOrigins },
        },
    }),
};

export default nextConfig;
