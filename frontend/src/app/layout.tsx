import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Tandoori Nights | Preston, Paignton — Indian & Bangladeshi Restaurant",
  description:
    "286 Torquay Road, Preston, Paignton, TQ3 2EU. Clay-oven tandoori, balti & traditional curries. £15.95 Set Meal, free boiled/pilau rice or plain naan on mains, £1 local delivery over £15.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-GB" className="dark">
      <body className="min-h-screen flex flex-col font-sans">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
