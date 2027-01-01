import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

import { createSitemap, renderSeoHtml } from "./server/seo.js";

function routeAwareSeo() {
  return {
    name: "route-aware-seo",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url?.split("?")[0] === "/sitemap.xml") {
          const host = `${req.headers["x-forwarded-proto"] || "http"}://${req.headers.host || "localhost:5173"}`;
          res.statusCode = 200;
          res.setHeader("Content-Type", "application/xml; charset=utf-8");
          res.end(createSitemap(host));
          return;
        }
        if (req.url?.split("?")[0] === "/robots.txt") {
          const host = `${req.headers["x-forwarded-proto"] || "http"}://${req.headers.host || "localhost:5173"}`;
          res.statusCode = 200;
          res.setHeader("Content-Type", "text/plain; charset=utf-8");
          res.end(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${host}/sitemap.xml\n`);
          return;
        }
        next();
      });
    },
    transformIndexHtml(html, context) {
      const host = context.server?.resolvedUrls?.local?.[0] || "http://localhost:5173";
      return renderSeoHtml(html, new URL(context.path || "/", host).pathname, host);
    },
  };
}

export default defineConfig({
  plugins: [react(), routeAwareSeo()],
  server: {
    proxy: {
      "/api": process.env.VITE_DEV_API_TARGET || "http://localhost:4000",
    },
  },
});
