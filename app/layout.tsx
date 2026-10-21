import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kai Sphere — The orb of truth",
  description: "Three ASICs. Infinite possibility. An affectionate little monument to Kai.",
};

export const viewport: Viewport = { themeColor: "#f5f4ef" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
