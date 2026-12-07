"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useFirebaseAccount } from "@/components/shell/useFirebaseAccount";
import { shellBackend, shellRouteIsPublic } from "@/lib/shell/account";

export function FirebaseShellGate({ children }: { children: React.ReactNode }) {
  const backend = shellBackend(process.env.NEXT_PUBLIC_DATA_BACKEND);
  switch (backend) {
    case "insforge":
      return <>{children}</>;
    case "firebase":
      return <FirebaseSignedInGate>{children}</FirebaseSignedInGate>;
    default: {
      const unreachable: never = backend;
      return unreachable;
    }
  }
}

function FirebaseSignedInGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { ready, user } = useFirebaseAccount();
  const isPublic = shellRouteIsPublic(pathname);

  useEffect(() => {
    if (isPublic || !ready || user) {
      return;
    }
    router.replace("/firebase");
  }, [isPublic, ready, router, user]);

  if (isPublic || (ready && user)) {
    return <>{children}</>;
  }
  return <div className="min-h-[60vh]" />;
}
