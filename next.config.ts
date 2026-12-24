import type { NextConfig } from "next";

// 예약 공개 테스트(lib/scheduled-tests/meta.ts)가 서버와 브라우저에서 같은 기준 시각을 쓰게 빌드 때 박아 넣는다.
process.env.NEXT_PUBLIC_BUILD_NOW ??= String(Date.now());

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_BUILD_NOW: process.env.NEXT_PUBLIC_BUILD_NOW },
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
