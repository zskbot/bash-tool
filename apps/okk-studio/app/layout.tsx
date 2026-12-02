import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "OKK Studio — Bash & Markdown",
  description: "A browser-based developer workspace powered by just-bash and bash-tool.",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
