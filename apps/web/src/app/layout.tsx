import { type Metadata } from "next";
import { Inter } from "next/font/google";
import { cn } from "@/shared/lib/utils";
import { Providers } from "./providers";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter"
});

export const metadata: Metadata = {
  title: "User control",
  description: "Manage users using the toolbar"
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={cn("h-full", "antialiased", inter.variable)}>
      <body className="flex min-h-full flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
