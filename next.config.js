/** @type {import('next').NextConfig} */

// 검사 결과 이미지(4도형·6도형·인생그래프)를 Supabase Storage에서 next/image로 불러온다.
function supabaseImageHostname() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) return null;
  try {
    return new URL(url).hostname;
  } catch {
    return null;
  }
}

const supabaseHost = supabaseImageHostname();

const nextConfig = {
  reactStrictMode: true,
  experimental: {
    staleTimes: { dynamic: 0, static: 0 },
  },
  images: {
    remotePatterns: supabaseHost
      ? [{ protocol: "https", hostname: supabaseHost, pathname: "/**" }]
      : [],
  },
};

module.exports = nextConfig;
