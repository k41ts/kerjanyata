import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "KerjaNyata — tugas kecil, klien nyata, bukti terverifikasi",
  description: "Prototype: UMKM sekitar kampus × mahasiswa freelancer pemula. Data simulasi.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#1f6b4f" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${jakarta.variable} h-full antialiased`}>
      <body className="min-h-full">
        <div className="flex min-h-screen w-full flex-col">{children}</div>
      </body>
    </html>
  );
}
