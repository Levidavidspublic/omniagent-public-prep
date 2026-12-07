"use client";

import { useSession } from "@/components/auth/InsforgeSession";
import { shellBackend } from "@/lib/shell/account";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const backend = shellBackend(process.env.NEXT_PUBLIC_DATA_BACKEND);
  switch (backend) {
    case "firebase":
      return (
        <div className="min-h-screen bg-linear-to-br from-gray-900 via-gray-800 to-black">
          {children}
        </div>
      );
    case "insforge":
      return <InsforgeAuthLayout>{children}</InsforgeAuthLayout>;
    default: {
      const unreachable: never = backend;
      return unreachable;
    }
  }
}

function InsforgeAuthLayout({ children }: { children: React.ReactNode }) {
  const { profile, ready, signedIn } = useSession();

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
      </div>
    );
  }

  if (signedIn || profile) {
    return null;
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-900 via-gray-800 to-black">
      {children}
    </div>
  );
}
