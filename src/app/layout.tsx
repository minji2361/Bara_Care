import type { Metadata } from "next";

import { Providers } from "@/components/Providers";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "발아 | 나를 이해하는 시간, 성장의 시작",
  description:
    "발아는 자기이해와 성장을 돕는 상담 공간입니다. 심리 검사 및 상담, 담소 모임, 10문항 무료 성향 테스트을 제공합니다.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
