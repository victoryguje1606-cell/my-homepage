import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // 같은 와이파이의 휴대폰(예: http://192.168.0.33:3000)에서 개발 서버를 볼 때
  // 개발용 스크립트가 차단되지 않도록 허용 (개발 모드에서만 적용)
  allowedDevOrigins: ["192.168.*.*"],
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
