"use client";

import React, { createContext, useContext, useState } from "react";

import { createAppServices, type AppServices } from "./container";

const AppServicesContext = createContext<AppServices | null>(null);

/**
 * Makes the application services available to client components.
 * Tests and stories can pass their own `services` (e.g. with fake loggers or
 * a different tax year) without touching the components.
 */
export function AppServicesProvider({
  services,
  children,
}: {
  services?: AppServices;
  children: React.ReactNode;
}) {
  const [value] = useState<AppServices>(() => services ?? createAppServices());
  return (
    <AppServicesContext.Provider value={value}>
      {children}
    </AppServicesContext.Provider>
  );
}

export function useAppServices(): AppServices {
  const services = useContext(AppServicesContext);
  if (!services) {
    throw new Error(
      "useAppServices must be used inside <AppServicesProvider>.",
    );
  }
  return services;
}
