"use client";

import Link from "next/link";
import { useState } from "react";
import { useSession } from "@/components/auth/InsforgeSession";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PRIVACY_URL, TERMS_URL } from "@/config/appConfig";
import { beginGoogleSignIn } from "@/lib/data/auth";
import type { DataError } from "@/lib/data/users";
import styles from "./OtpAuthModal.module.css";

const ERROR_TEXT: Record<DataError, string> = {
  not_configured: "השרת לא מוגדר",
  not_authenticated: "לא מחובר למערכת",
  forbidden: "הקוד שגוי או שפג תוקפו",
  invalid: "בדקו את הדואר ואת הקוד",
  rate_limited: "יותר מדי ניסיונות. נסו שוב מאוחר יותר",
  invite_only: "OmniAgent פתוח כרגע בהזמנה בלבד. שמרנו לכם מקום ברשימת ההמתנה.",
  unavailable: "לא ניתן להשלים את הפעולה כרגע",
};

export function OtpAuthModal({
  open,
  onOpenChange,
  mode,
  onSwitch,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "sign-in" | "sign-up";
  onSwitch?: () => void;
}) {
  const { sendCode, verifyCode } = useSession();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [fullName, setFullName] = useState("");
  const [consent, setConsent] = useState(false);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const title = mode === "sign-in" ? "התחברות" : "הרשמה";

  function handleFailure(failure: DataError | null) {
    if (!failure) {
      return false;
    }
    if (failure === "invite_only") {
      window.location.assign("/waiting");
      return true;
    }
    setError(ERROR_TEXT[failure]);
    return true;
  }

  async function requestCode() {
    setLoading(true);
    setError("");
    try {
      const failure = await sendCode(email);
      if (!handleFailure(failure)) {
        setSent(true);
        setCode("");
      }
    } catch {
      setError(ERROR_TEXT.unavailable);
    } finally {
      setLoading(false);
    }
  }

  async function onSend(event: React.FormEvent) {
    event.preventDefault();
    if (!consent) {
      setError("יש לאשר את תנאי השימוש ואת מדיניות הפרטיות");
      return;
    }
    await requestCode();
  }

  async function onVerify(event: React.FormEvent) {
    event.preventDefault();
    if (!consent) {
      setError("יש לאשר את תנאי השימוש ואת מדיניות הפרטיות");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const failure = await verifyCode({
        email,
        code,
        fullName: mode === "sign-up" ? fullName : undefined,
      });
      if (!handleFailure(failure)) {
        onOpenChange(false);
      }
    } catch {
      setError(ERROR_TEXT.unavailable);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        aria-describedby={`${mode}-description`}
        className={styles.dialog}
      >
        <form onSubmit={sent ? onVerify : onSend} className={styles.form} dir="rtl">
          <p className={styles.kicker}>{sent ? "גיליון א׳ · הקוד" : "גיליון א׳ · כניסה"}</p>
          <DialogHeader className={styles.header}>
            <DialogTitle className={styles.title}>
              {sent ? (
                <>
                  הקוד בדרך <em>אליכם.</em>
                </>
              ) : (
                <>
                  {title} ל־<em>OmniAgent.</em>
                </>
              )}
            </DialogTitle>
            <p className={styles.description} id={`${mode}-description`}>
              {sent ? (
                <>
                  הזינו את שש הספרות ששלחנו אל <bdi dir="ltr">{email}</bdi>.
                </>
              ) : (
                "קוד חד־פעמי, בלי סיסמה. הכניסה וההרשמה מתחילות באותה כתובת."
              )}
            </p>
          </DialogHeader>
          {!sent ? (
            <>
              <label className={styles.label} htmlFor={`${mode}-email`}>
                דואר אלקטרוני
              </label>
              <input
                id={`${mode}-email`}
                type="email"
                autoComplete="email"
                disabled={loading}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={styles.input}
                placeholder="you@email.com"
                dir="ltr"
                required={true}
              />
            </>
          ) : null}
          {mode === "sign-up" && !sent ? (
            <>
              <label className={styles.label} htmlFor="sign-up-name">
                שם
              </label>
              <input
                id="sign-up-name"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                className={styles.input}
              />
            </>
          ) : null}
          {!sent ? (
            <label className={styles.consent}>
              <input
                type="checkbox"
                checked={consent}
                disabled={loading}
                onChange={(event) => setConsent(event.target.checked)}
              />
              <span>
                אני מסכים ל<Link href={TERMS_URL}>תנאי השימוש</Link>
                ול
                <Link href={PRIVACY_URL}>מדיניות הפרטיות</Link>
              </span>
            </label>
          ) : null}
          {sent ? (
            <>
              <label className={styles.label} htmlFor={`${mode}-code`}>
                קוד בן 6 ספרות
              </label>
              <input
                id={`${mode}-code`}
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
                className={`${styles.input} ${styles.code}`}
                placeholder="000000"
                required={true}
              />
            </>
          ) : null}
          {error ? (
            <p className={styles.error} role="alert">
              {error}
            </p>
          ) : null}
          <button type="submit" disabled={loading} className={styles.primary}>
            {loading ? "רגע..." : sent ? title : "שלחו קוד"}
          </button>
          {process.env.NEXT_PUBLIC_INSFORGE_GOOGLE_ENABLED === "true" ? (
            <button
              type="button"
              disabled={loading}
              className={styles.secondary}
              onClick={async () => {
                setLoading(true);
                setError("");
                const result = await beginGoogleSignIn();
                if (!result.ok) {
                  setLoading(false);
                  setError(ERROR_TEXT[result.error]);
                  return;
                }
                window.location.assign(result.data.url);
              }}
            >
              המשך עם Google
            </button>
          ) : null}
          {sent ? (
            <div className={styles.codeActions}>
              <button type="button" disabled={loading} onClick={() => void requestCode()}>
                שלחו קוד מחדש
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  setSent(false);
                  setCode("");
                  setError("");
                }}
              >
                שנו כתובת
              </button>
            </div>
          ) : null}
          {onSwitch ? (
            <button type="button" onClick={onSwitch} className={styles.switch}>
              {mode === "sign-in" ? "אין חשבון? להרשמה" : "יש חשבון? להתחברות"}
            </button>
          ) : null}
        </form>
      </DialogContent>
    </Dialog>
  );
}
