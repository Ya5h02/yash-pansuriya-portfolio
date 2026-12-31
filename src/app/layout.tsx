import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Yash Pansuriya | Software Development Engineer II",
  description:
    "Personal developer portfolio of Yash Pansuriya, Software Development Engineer II specializing in Full-Stack Development, Mobile Applications, Real-Time Systems, and AI Engineering.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#060611] text-[#f4f6fb] antialiased">
        {children}
      </body>
    </html>
  );
}
