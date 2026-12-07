"use client";

// ============================================================================
// PremiumGate
// ============================================================================
// רכיב מעטפת שמאפשר "לנעול" תוכן למשתמשים חינמיים.
//
// מתי נציג Paywall?
// - PAYWALL_ENABLED דולק
// - המשתמש מחובר
// - המשתמש אינו בתשלום (userType !== 'paid')
//
// הערה:
// - אם PAYWALL_ENABLED כבוי — אנחנו לא נפריע למשתמש ונציג את התוכן.

import { useEffect, useState } from "react";

import { useSession } from "@/components/auth/InsforgeSession";
import PaywallModal from "@/components/payments/PaywallModal";
import { useFirebaseAccount } from "@/components/shell/useFirebaseAccount";
import { PAYWALL_ENABLED } from "@/config/appConfig";
import { shellBackend, shellIsPaid } from "@/lib/shell/account";

type PremiumGateProps = {
  children: React.ReactNode;
  // מאפשר Preview ידני (למשל מהדיבאג)
  forcePreview?: boolean;
};

export default function PremiumGate(props: PremiumGateProps) {
  const backend = shellBackend(process.env.NEXT_PUBLIC_DATA_BACKEND);
  switch (backend) {
    case "firebase":
      return <FirebasePremiumGate {...props} />;
    case "insforge":
      return <InsforgePremiumGate {...props} />;
    default: {
      const unreachable: never = backend;
      return unreachable;
    }
  }
}

function FirebasePremiumGate({ children, forcePreview }: PremiumGateProps) {
  const { ready, profileReady, user, profile } = useFirebaseAccount();
  const [paywallOpen, setPaywallOpen] = useState(false);
  const isPaid = shellIsPaid(profile?.userType);

  useEffect(() => {
    if (!PAYWALL_ENABLED) {
      return;
    }
    if (forcePreview) {
      setPaywallOpen(true);
      return;
    }
    if (user && profileReady && !isPaid) {
      setPaywallOpen(true);
    }
  }, [forcePreview, isPaid, profileReady, user]);

  if (!PAYWALL_ENABLED) {
    return <>{children}</>;
  }
  if (!ready || (user && !profileReady) || !user) {
    return <div className="min-h-[60vh]" />;
  }
  if (isPaid) {
    return <>{children}</>;
  }

  return (
    <>
      <PaywallModal
        open={paywallOpen}
        onOpenChange={setPaywallOpen}
        preview={Boolean(forcePreview)}
      />
      <div className="min-h-[60vh]" />
    </>
  );
}

function InsforgePremiumGate({ children, forcePreview }: PremiumGateProps) {
  const { error, ready, retry, signedIn, profile } = useSession();
  const [paywallOpen, setPaywallOpen] = useState(false);
  const isPaid = shellIsPaid(profile?.userType);

  useEffect(() => {
    if (!PAYWALL_ENABLED) {
      return;
    }
    if (forcePreview) {
      setPaywallOpen(true);
      return;
    }
    if (profile && !isPaid) {
      setPaywallOpen(true);
    }
  }, [forcePreview, isPaid, profile]);

  if (!PAYWALL_ENABLED) {
    return <>{children}</>;
  }
  if (!ready) {
    return <div className="min-h-[60vh]" />;
  }
  if (error === "unavailable" || (signedIn && !profile)) {
    return (
      <div role="alert" className="min-h-[60vh] p-8 text-center">
        <p>לא ניתן לטעון את הפרופיל. תוכן הפרימיום נשאר נעול.</p>
        <button
          type="button"
          className="mt-4 rounded bg-orange-600 px-4 py-2 text-white"
          onClick={() => void retry()}
        >
          נסו שוב
        </button>
      </div>
    );
  }
  if (!signedIn) {
    return (
      <div role="alert" className="min-h-[60vh] p-8 text-center">
        <a className="text-orange-500 underline" href="/sign-in">
          התחברו כדי להמשיך
        </a>
      </div>
    );
  }
  if (isPaid && profile) {
    return <>{children}</>;
  }

  return (
    <>
      <PaywallModal
        open={paywallOpen}
        onOpenChange={setPaywallOpen}
        preview={Boolean(forcePreview)}
      />
      <div className="min-h-[60vh]" />
    </>
  );
}
