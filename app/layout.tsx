import type { Metadata, Viewport } from "next";
import { Kanit, Roboto } from "next/font/google";
import { getDictionary } from "@/lib/i18n";
import "./globals.css";

const kanit = Kanit({
  variable: "--font-kanit",
  subsets: ["latin"],
  weight: ["200", "400", "500", "600", "700"],
  display: "swap",
});

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  display: "swap",
});

const dict = getDictionary("de");

export const metadata: Metadata = {
  title: dict.meta.title,
  description: dict.meta.description,
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#231f20",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="de" className={`${kanit.variable} ${roboto.variable}`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
