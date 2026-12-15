import "./globals.css";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getLocale, getTranslations } from "next-intl/server";
import { FaroInitializer } from "./components/FaroInitializer";
import { ThemeProvider } from "./components/ThemeProvider";
import type { Metadata } from "next";
import Script from 'next/script'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");

  return {
    title: "Titt på ting",
    description: t("description"),
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
        { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      ],
      apple: "/apple-touch-icon.png",
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html lang={locale} suppressHydrationWarning>
      <body>
        <FaroInitializer />
        <Script defer src="https://cdn.nav.no/team-researchops/sporing/sporing.js" 
          data-website-id = "2a9a4955-d065-44c2-af6b-4451a7195ab8"
          data-domains = "tpt.ansatt.nav.no"
          data-do-not-track = "true"  
          data-exclude-search = "true"
        />
        <ThemeProvider>
          <NextIntlClientProvider messages={messages}>
            {children}
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
