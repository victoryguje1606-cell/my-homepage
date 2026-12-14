import type { Metadata, Viewport } from "next";
import { Noto_Sans_KR, Noto_Serif_KR } from "next/font/google";
import "./globals.css";

// 제목: 인터뷰 특집 느낌의 한글 명조(Noto Serif KR) / 본문: 읽기 쉬운 Noto Sans KR
// 한글 글리프는 unicode-range로 필요한 부분만 내려받습니다.
const notoSerifKr = Noto_Serif_KR({
  variable: "--font-display",
  weight: ["400", "600"],
  subsets: ["latin"],
  display: "swap",
});

const notoSansKr = Noto_Sans_KR({
  variable: "--font-body",
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "수퍼로이어 & 딸둘 수퍼맘의 홈페이지",
  description:
    "부산에서 이혼·형사·학폭 사건을 다루는 법무법인 구제 대표변호사 변경민의 홈페이지입니다.",
};

export const viewport: Viewport = {
  themeColor: "#e0f2eb",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${notoSerifKr.variable} ${notoSansKr.variable} antialiased`}
    >
      <body>{children}</body>
    </html>
  );
}
