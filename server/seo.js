import { branches, branchSlug } from "../src/features/branches/data.js";
import { getPageMetadata, getStructuredData, siteName } from "../src/seo/metadata.js";
import { config } from "./config.js";

const staticPaths = [
  "/", "/about/story", "/about/vision-mission", "/about/board", "/about/management", "/about/milestones",
  "/deposits/accounts", "/deposits/schemes", "/deposits/calculator", "/deposits/eligibility-documents",
  "/loans/products", "/loans/emi-calculator", "/loans/eligibility-documents", "/loans/rates-charges", "/branches/directory",
  "/news-downloads-careers/updates", "/customer-service/faqs", "/customer-service/enquiry", "/customer-service/grievance",
  "/financial-legal/annual-reports", "/financial-legal/privacy-security", "/financial-legal/terms-accessibility",
];

const escapeHtml = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
const originFor = (req) => config.publicSiteOrigin || `${req.protocol}://${req.get("host")}`;

export function createSitemap(origin) {
  const paths = [...staticPaths, ...branches.map((branch) => `/branches/${branchSlug(branch)}`)];
  const urls = paths.map((path) => `  <url><loc>${escapeHtml(new URL(path, origin).toString())}</loc><changefreq>${path === "/" ? "weekly" : "monthly"}</changefreq><priority>${path === "/" ? "1.0" : path === "/branches/directory" || path === "/deposits/schemes" || path === "/loans/products" ? "0.9" : "0.7"}</priority></url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
}

export function registerSeoRoutes(app) {
  app.get("/robots.txt", (req, res) => {
    res.type("text/plain").send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${originFor(req)}/sitemap.xml\n`);
  });
  app.get("/sitemap.xml", (req, res) => res.type("application/xml").send(createSitemap(originFor(req))));
}

export function renderSeoHtml(template, pathname, origin) {
  const page = getPageMetadata(pathname);
  const canonical = new URL(pathname, origin).toString();
  const structuredData = JSON.stringify(getStructuredData(pathname, origin)).replace(/</g, "\\u003c");
  const robots = page.noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
  const title = escapeHtml(page.title);
  const description = escapeHtml(page.description);
  const head = `\n    <meta name="description" content="${description}" />\n    <meta name="robots" content="${robots}" />\n    <link rel="canonical" href="${escapeHtml(canonical)}" />\n    <meta property="og:type" content="${page.branch ? "place" : "website"}" />\n    <meta property="og:site_name" content="${escapeHtml(siteName)}" />\n    <meta property="og:title" content="${title}" />\n    <meta property="og:description" content="${description}" />\n    <meta property="og:url" content="${escapeHtml(canonical)}" />\n    <meta property="og:image" content="${escapeHtml(new URL("/logo.png", origin).toString())}" />\n    <meta name="twitter:card" content="summary_large_image" />\n    <script id="seo-structured-data" type="application/ld+json">${structuredData}</script>`;
  return template
    .replace(/<title>[^<]*<\/title>/i, `<title>${title}</title>`)
    .replace(/<html lang="[^"]*"/i, '<html lang="en"')
    .replace(/<meta\s+name="description"[^>]*\/>/i, "")
    .replace("</head>", `${head}\n  </head>`);
}
