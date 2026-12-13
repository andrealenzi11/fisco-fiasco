"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/store/useAppStore";

/**
 * Props for ProtectedRoute component
 */
interface ProtectedRouteProps {
  /** Child components to render once a calculation result is available */
  children: React.ReactNode;
}

/**
 * ProtectedRoute Component - Client-side route guard
 *
 * The results exist only in memory after a calculation (nothing is persisted),
 * so a direct visit or a page reload of `/results` has nothing to show:
 * in that case the user is redirected to the home page.
 *
 * @param props - Component props containing children to protect
 * @returns JSX.Element | null - Children if results are available, null otherwise
 */
export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const router = useRouter();
  const hasResults = useAppStore((s) => s.results.fiscal !== null);

  useEffect(() => {
    if (!hasResults) {
      router.replace("/");
    }
  }, [hasResults, router]);

  // Render nothing while redirecting
  if (!hasResults) return null;

  return <>{children}</>;
}
