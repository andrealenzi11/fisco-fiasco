import type { Metadata } from "next";
import { Roboto } from "next/font/google";

import ThemeRegistry from "@/lib/ThemeRegistry";
import { AppServicesProvider } from "@/services/AppServicesProvider";
import ClientLayout from "@/components/layout/ClientLayout";
import { GOOGLE_SITE_VERIFICATION, withBasePath } from "@/config/site";

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
  display: "swap",
  variable: "--font-roboto",
});

/**
 * Metadata for the entire application
 * Sets default title, description, and icons for all pages
 */
export const metadata: Metadata = {
  title: "Fisco Fiasco",
  description:
    "Calcolatore fiscale online pensato per i lavoratori italiani. Gratuito e facile da usare, con normativa aggiornata all'anno fiscale 2027.",
  icons: {
    icon: withBasePath("/LOGO.png"),
    apple: withBasePath("/LOGO.png"),
  },
  // Google Search Console ownership verification
  // (emits <meta name="google-site-verification" content="..."> in the <head>).
  verification: {
    google: GOOGLE_SITE_VERIFICATION,
  },
  other: {
    "theme-color": "#121212",
  },
};

/**
 * RootLayout Component - Main layout wrapping the entire application
 *
 * Server Component that provides necessary client-side providers:
 * - ThemeRegistry: MUI theme and CssBaseline
 * - AppServicesProvider: client-side services (fiscal engines, logger) via DI
 * - ClientLayout: Header and Footer with navigation
 *
 * @param props - Object containing children components to render
 * @returns JSX.Element - The root HTML structure with providers
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="it" className={roboto.variable}>
      <head>
        {/* The Content-Security-Policy meta tag is injected at the top of the <head>
            by scripts/postbuild.mjs (see src/config/csp.ts). */}
        <meta name="referrer" content="strict-origin-when-cross-origin" />
      </head>
      <body>
        <ThemeRegistry>
          <AppServicesProvider>
            <ClientLayout>{children}</ClientLayout>
          </AppServicesProvider>
        </ThemeRegistry>
      </body>
    </html>
  );
}
