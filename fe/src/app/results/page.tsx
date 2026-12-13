"use client";

import React from "react";

import ProtectedRoute from "@/components/common/ProtectedRoute";
import ResultsPanels from "@/components/views/ResultsPanels";

/**
 * ResultsPage CSR Component that displays the results panels.
 * It is protected by the ProtectedRoute component: without a calculation in memory the user is sent back to the home page.
 *
 * @returns A React component that renders the results panels within a protected route.
 */
export default function ResultsPage() {
  return (
    <ProtectedRoute>
      <ResultsPanels />
    </ProtectedRoute>
  );
}
