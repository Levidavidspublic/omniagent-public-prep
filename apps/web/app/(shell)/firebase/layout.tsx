import { FirebaseProvider } from "@/components/firebase/FirebaseProvider";

export default function FirebaseLayout({ children }: { children: React.ReactNode }) {
  return <FirebaseProvider>{children}</FirebaseProvider>;
}
