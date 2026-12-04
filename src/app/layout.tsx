import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RibersGuard IAM — PT Ribers Group",
  description:
    "Implementasi Sistem Manajemen Keamanan Data dan Pengelolaan Akses (IAM) pada E-Commerce Musiman Aksesori Natal — Studi Kasus: PT Ribers Group.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-[#f8fbf9] text-[#0f291a] antialiased">
        {children}
      </body>
    </html>
  );
}
