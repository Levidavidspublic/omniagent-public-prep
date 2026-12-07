"use client";

import type React from "react";
import { InsforgeSessionProvider } from "@/components/auth/InsforgeSession";
import { shellBackend, shellRequiresSession } from "@/lib/shell/account";

const backend = shellBackend(process.env.NEXT_PUBLIC_DATA_BACKEND);

interface ProvidersProps {
  children: React.ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  if (!shellRequiresSession(backend)) {
    return <>{children}</>;
  }
  return <InsforgeSessionProvider>{children}</InsforgeSessionProvider>;
}
