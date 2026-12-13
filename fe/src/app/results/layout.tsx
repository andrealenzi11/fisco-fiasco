import type { Metadata } from "next";

import { buildPageMetadata } from "@/lib/metadata";

// The results only exist in the browser memory after a calculation: keep the
// page out of search engines (robots.txt is not honoured on a project page).
export const metadata: Metadata = buildPageMetadata({
  title: "Risultati",
  description: "Risultati del calcolo fiscale.",
  path: "/results",
  noIndex: true,
});

export default function ResultsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
