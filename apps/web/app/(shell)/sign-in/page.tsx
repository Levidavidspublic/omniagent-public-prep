import { redirect } from "next/navigation";
import { shellBackend, shellSignInPath } from "@/lib/shell/account";
import { SignInPanel } from "./SignInPanel";

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ account?: string }>;
}) {
  const path = shellSignInPath(shellBackend(process.env.NEXT_PUBLIC_DATA_BACKEND));
  if (path === "/firebase") {
    redirect("/firebase");
  }
  const account = (await searchParams).account;
  return (
    <SignInPanel
      accountStatus={account === "deleted" || account === "already-deleted" ? account : undefined}
    />
  );
}
