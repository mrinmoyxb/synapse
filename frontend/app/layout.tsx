import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pippo — stay close to your people.",
  description: "Catch up with your people, share little updates, and keep every conversation in one place.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
