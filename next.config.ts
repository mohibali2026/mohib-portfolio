import type { NextConfig } from "next";

// The site is now one page at "/". Old addresses send visitors there instead of to a
// 404. Temporary (307) so browsers don't cache them for good, in case any come back.
//
// /mohib is matched EXACTLY, never /mohib/:path*. Redirects run before public files are
// served, and the page's own images live in public/mohib/ (name.svg, tagline.svg,
// photography.png), so a wildcard there would redirect them away and blank the page.
const OLD_SECTIONS = ["/bibin", "/contact", "/experience", "/photography", "/poetry", "/recommendations"];

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/mohib", destination: "/", permanent: false },
      ...OLD_SECTIONS.flatMap((source) => [
        { source, destination: "/", permanent: false },
        { source: `${source}/:path*`, destination: "/", permanent: false },
      ]),
    ];
  },
};

export default nextConfig;
