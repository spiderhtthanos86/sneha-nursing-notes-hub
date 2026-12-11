import fs from "fs";
import path from "path";

const distDir = path.resolve(process.cwd(), "dist");
const indexHtmlPath = path.join(distDir, "index.html");
const BASE_URL = "https://sneha-nursing-notes-hub.vercel.app";

const routeMeta = {
  recover: {
    title: "Find My Order & Re-Download PDFs | Sneha e-Medical Classes",
    description:
      "Recover your purchased nursing PDF notes using your Order ID or checkout Email and Phone number.",
    robots: "index, follow",
  },
  admin: {
    title: "Admin Dashboard | Sneha e-Medical Classes",
    description: "Private owner dashboard for managing nursing PDF notes and orders.",
    robots: "noindex, nofollow",
  },
  about: {
    title: "About Us | Sneha e-Medical Classes – Nursing Notes Hub",
    description:
      "Learn about Sneha e-Medical Classes and our mission to help B.Sc. Nursing, GNM, and NORCET students study smart.",
    robots: "index, follow",
  },
  contact: {
    title: "Contact Us | Sneha e-Medical Classes – Nursing Notes Hub",
    description:
      "Contact Sneha e-Medical Classes student support for nursing PDF notes, order recovery, or download help.",
    robots: "index, follow",
  },
  "privacy-policy": {
    title: "Privacy Policy | Sneha e-Medical Classes – Nursing Notes Hub",
    description:
      "Read the Privacy Policy for Sneha e-Medical Classes – Nursing Notes Hub.",
    robots: "index, follow",
  },
  terms: {
    title: "Terms & Conditions | Sneha e-Medical Classes – Nursing Notes Hub",
    description:
      "Read the Terms & Conditions for purchasing digital nursing PDF notes from Sneha e-Medical Classes.",
    robots: "index, follow",
  },
  "refund-policy": {
    title: "Refund & Cancellation Policy | Sneha e-Medical Classes – Nursing Notes Hub",
    description:
      "Read the Refund & Cancellation Policy for instant digital PDF notes at Sneha e-Medical Classes.",
    robots: "index, follow",
  },
};

if (!fs.existsSync(indexHtmlPath)) {
  throw new Error("dist/index.html not found after Vite build.");
}

const baseHtml = fs.readFileSync(indexHtmlPath, "utf8");

for (const [route, meta] of Object.entries(routeMeta)) {
  const canonicalUrl = `${BASE_URL}/${route}`;
  let routeHtml = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${meta.title}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/,
      `<meta name="description" content="${meta.description}" />`
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[\s\S]*?"\s*\/>/,
      `<meta property="og:url" content="${canonicalUrl}" />`
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[\s\S]*?"\s*\/>/,
      `<link rel="canonical" href="${canonicalUrl}" />\n    <meta name="robots" content="${meta.robots}" />`
    );

  const dirPath = path.join(distDir, route);
  fs.mkdirSync(dirPath, { recursive: true });
  fs.writeFileSync(path.join(dirPath, "index.html"), routeHtml);
  fs.writeFileSync(path.join(distDir, `${route}.html`), routeHtml);
}

console.log(
  `Generated SEO-tailored static SPA entry pages for ${Object.keys(routeMeta).length} routes.`
);
