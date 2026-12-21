import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";

// Deploy target: GitHub -> Vercel. Nitro auto-detects Vercel (VERCEL=1) and emits
// .vercel/output; locally it falls back to a Node server build.
export default defineConfig(({ command }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  css: { transformer: "lightningcss" },
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    dedupe: [
      "react",
      "react-dom",
      "react/jsx-runtime",
      "react/jsx-dev-runtime",
      "@tanstack/react-query",
      "@tanstack/query-core",
    ],
  },
  optimizeDeps: {
    include: ["react", "react-dom", "react-dom/client", "react/jsx-runtime", "react/jsx-dev-runtime"],
  },
  plugins: [
    tailwindcss(),
    tsConfigPaths({ projects: ["./tsconfig.json"] }),
    tanstackStart({
      // Use src/server.ts (API + standalone landing pages + SSR error wrapper) as server entry.
      server: { entry: "server" },
      importProtection: {
        behavior: "error",
        client: {
          files: ["**/server/**"],
          specifiers: ["server-only"],
        },
      },
    }),
    ...(command === "build" ? [nitro()] : []),
    viteReact(),
  ],
  build: {
    // Target Safari 14+ (iOS 14) to ensure compatibility with iPhone using older iOS.
    // This makes esbuild transpile: optional catch binding, nullish coalescing,
    // optional chaining, logical assignment, and other ES2020+ features.
    target: ["es2020", "safari14", "chrome87", "firefox78"],
  },
}));
