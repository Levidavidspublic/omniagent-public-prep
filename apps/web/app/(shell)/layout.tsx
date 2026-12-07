import type { Metadata } from "next";
import "../globals.css";
import "@/components/noir/shared/tokens.css";
import "@/components/noir/shared/motion.css";
import { Providers } from "@/components/providers/providers";
import { FirebaseShellGate } from "@/components/shell/FirebaseShellGate";

export const metadata: Metadata = {
  title: "App",
  description: "Next.js template (InsForge auth + Polar checkout routes).",
};

function AppShell({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html dir="ltr" lang="en">
      <body className="antialiased">
        <Providers>
          <FirebaseShellGate>{children}</FirebaseShellGate>
        </Providers>
      </body>
    </html>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <AppShell>{children}</AppShell>;
}
