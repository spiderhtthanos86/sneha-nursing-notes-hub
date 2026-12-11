import fs from "fs";
import path from "path";

const distDir = path.resolve(process.cwd(), "dist");
const indexHtmlPath = path.join(distDir, "index.html");

const routes = [
  "recover",
  "admin",
  "about",
  "contact",
  "privacy-policy",
  "terms",
  "refund-policy",
];

if (!fs.existsSync(indexHtmlPath)) {
  throw new Error("dist/index.html not found after Vite build.");
}

const html = fs.readFileSync(indexHtmlPath, "utf8");

for (const route of routes) {
  const dirPath = path.join(distDir, route);
  fs.mkdirSync(dirPath, { recursive: true });
  fs.writeFileSync(path.join(dirPath, "index.html"), html);
  fs.writeFileSync(path.join(distDir, `${route}.html`), html);
}

console.log(`Generated static SPA entry pages for ${routes.length} routes.`);
