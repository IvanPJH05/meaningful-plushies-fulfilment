import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  outputFileTracingRoot: path.resolve(__dirname),
  serverExternalPackages: ["ffmpeg-static"],
  outputFileTracingIncludes: {
    "/api/shirt-customisation": ["./public/shirt-test/assets/meaningful-plushies-logo.webp"],
    "/api/ejs-cup": ["./lib/ejs-cup-template.png", "./public/cup-assets/ejs-schoole.webp"],
    "/closer-proxy/customise-billy{,/**}": ["./public/billy-customise/**/*"],
    "/closer-proxy/shirt-test{,/**}": ["./public/shirt-test/**/*"],
    "/api/production-tracking/proofs": ["./node_modules/ffmpeg-static/ffmpeg*"],
    "/api/production-tracking/audio": ["./node_modules/ffmpeg-static/ffmpeg*"],
    "/api/fulfilment/batches/audio": ["./node_modules/ffmpeg-static/ffmpeg*"],
    "/api/customisation/audio-download": ["./node_modules/ffmpeg-static/ffmpeg*"],
    "/api/mobile/orders/*/assets": ["./node_modules/ffmpeg-static/ffmpeg*"],
  },
  // Shopify forwards the root app-proxy URL with a trailing slash. Preserve it
  // instead of sending Shopify an internal redirect that becomes a storefront 404.
  skipTrailingSlashRedirect: true,
  // App proxy HTML is served from Shopify's domain. Load its Next assets from
  // the app host while keeping the customer-facing URL on the Shopify domain.
  assetPrefix: process.env.VERCEL_ENV === "preview"
    ? undefined
    : process.env.NEXT_PUBLIC_APP_URL || "https://meaningful-plushies-fulfilment.vercel.app",
  // The storefront proxy occasionally returns an HTML gateway response instead
  // of the Closer API response. Permit the customer page to fall back to the
  // app host for a read-only state check when that happens.
  async headers() {
    return [{
      source: "/nfc-certificate/:path*",
      headers: [{ key: "Access-Control-Allow-Origin", value: "https://meaningfulplushies.com" }],
    }, {
      source: "/api/closer",
      headers: [{ key: "Access-Control-Allow-Origin", value: "https://meaningfulplushies.com" }],
    }, {
      source: "/api/mobile/:path*",
      headers: [
        { key: "Access-Control-Allow-Origin", value: "https://localhost" },
        { key: "Access-Control-Allow-Methods", value: "GET, POST, OPTIONS" },
        { key: "Access-Control-Allow-Headers", value: "Authorization, Content-Type" },
      ],
    }];
  },
};

export default nextConfig;
