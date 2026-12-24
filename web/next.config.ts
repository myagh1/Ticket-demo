import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

/**
 * Everything the browser may load or call. Next.js inlines its bootstrap scripts, and a nonce
 * would force every page to render per request, so inline scripts stay allowed.
 */
const contentSecurityPolicy = {
  "default-src": ["'self'"],
  "script-src": [
    "'self'",
    "'unsafe-inline'",
    // React needs eval for its development error overlay only.
    ...(isDev ? ["'unsafe-eval'"] : []),
    "https://challenges.cloudflare.com",
  ],
  "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
  "font-src": ["'self'", "data:", "https://fonts.gstatic.com"],
  "img-src": [
    "'self'",
    "data:",
    "blob:",
    "https://explorer-api.walletconnect.com",
    "https://api.web3modal.org",
  ],
  "connect-src": [
    "'self'",
    ...(isDev ? ["ws:"] : []),
    "https://challenges.cloudflare.com",
    // Public Base RPCs, used for reads and for transfers.
    "https://mainnet.base.org",
    "https://sepolia.base.org",
    // WalletConnect
    "wss://relay.walletconnect.com",
    "wss://relay.walletconnect.org",
    "https://rpc.walletconnect.org",
    "https://explorer-api.walletconnect.com",
    "https://pulse.walletconnect.org",
    "https://api.web3modal.org",
    // MetaMask relay. On phones the MetaMask app only opens once this has connected.
    "wss://metamask-sdk.api.cx.metamask.io",
    // Coinbase Wallet
    "https://www.walletlink.org",
    "wss://www.walletlink.org",
    "https://rpc.wallet.coinbase.com",
    "https://keys.coinbase.com",
    "https://cca-lite.coinbase.com",
  ],
  "frame-src": [
    "https://challenges.cloudflare.com",
    "https://verify.walletconnect.com",
    "https://verify.walletconnect.org",
    "https://secure.walletconnect.org",
    "https://keys.coinbase.com",
  ],
  "object-src": ["'none'"],
  "base-uri": ["'self'"],
  "form-action": ["'self'"],
  "frame-ancestors": ["'none'"],
};

const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  {
    key: "Content-Security-Policy",
    value: Object.entries(contentSecurityPolicy)
      .map(([directive, sources]) => `${directive} ${sources.join(" ")}`)
      .join("; "),
  },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      {
        // Wallets and marketplaces fetch the NFT metadata and artwork from their own origins.
        source: "/nft/:path*",
        headers: [{ key: "Access-Control-Allow-Origin", value: "*" }],
      },
    ];
  },
};

export default nextConfig;
