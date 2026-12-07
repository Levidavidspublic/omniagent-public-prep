"use client";

import { OtpAuthModal } from "@/components/auth/OtpAuthModal";

interface SignInModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSwitchToSignUp?: () => void;
}

export default function SignInModal(props: SignInModalProps) {
  return (
    <OtpAuthModal
      open={props.open}
      onOpenChange={props.onOpenChange}
      mode="sign-in"
      onSwitch={
        props.onSwitchToSignUp
          ? () => {
              props.onOpenChange(false);
              props.onSwitchToSignUp?.();
            }
          : undefined
      }
    />
  );
}
