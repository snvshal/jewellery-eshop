"use client";

import React, { createContext, useContext } from "react";

type StorefrontConfig = {
  currencySymbol: string;
};

const StorefrontConfigContext = createContext<StorefrontConfig>({
  currencySymbol: "₹",
});

export function StorefrontConfigProvider({
  currencySymbol,
  children,
}: {
  currencySymbol: string;
  children: React.ReactNode;
}) {
  return (
    <StorefrontConfigContext.Provider value={{ currencySymbol }}>
      {children}
    </StorefrontConfigContext.Provider>
  );
}

export function useStorefrontConfig() {
  return useContext(StorefrontConfigContext);
}
