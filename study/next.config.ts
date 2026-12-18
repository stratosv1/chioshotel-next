import path from "node:path";
import type { NextConfig } from "next";

// Ιδιωτικοί χώροι μελέτης. Οι διαδρομές μένουν όπως ήταν στο chioshotel.gr
// (/mixalis/..., /sideris/...), ώστε όλοι οι υπάρχοντες σύνδεσμοι να δουλεύουν.
const nextConfig: NextConfig = {
  // Το repo του ξενοδοχείου είναι ο γονικός φάκελος: η εφαρμογή χτίζεται μόνο από εδώ.
  turbopack: { root: path.join(__dirname) },
  outputFileTracingRoot: path.join(__dirname),
  trailingSlash: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
