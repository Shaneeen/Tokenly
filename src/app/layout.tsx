import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tokenly",
  description: "Digital carnival credit wallet prototype"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
