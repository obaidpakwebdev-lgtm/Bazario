import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Providers from "@/components/Providers";

const siteUrl = "https://bazario-opal.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Bazario | Discover. Shop. Sell.",
    template: "%s | Bazario"
  },
  description: "Discover products, shop from independent sellers, and grow your business on Bazario, Pakistan's online marketplace.",
  alternates: {
    canonical: "/"
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Bazario",
    title: "Bazario | Discover. Shop. Sell.",
    description: "Discover products, shop from independent sellers, and connect directly with sellers on WhatsApp."
  },
  twitter: {
    card: "summary_large_image",
    title: "Bazario | Discover. Shop. Sell.",
    description: "Discover products and connect directly with independent sellers across Pakistan."
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <Header />
          {children}
          <footer className="footer">© {new Date().getFullYear()} Bazario. Discover more. Shop smarter.</footer>
        </Providers>
      </body>
    </html>
  );
}