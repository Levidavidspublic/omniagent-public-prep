"use client";

import { OtpAuthModal } from "@/components/auth/OtpAuthModal";

interface SignUpModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSwitchToSignIn?: () => void;
}

export default function SignUpModal(props: SignUpModalProps) {
  return (
    <OtpAuthModal
      open={props.open}
      onOpenChange={props.onOpenChange}
      mode="sign-up"
      onSwitch={
        props.onSwitchToSignIn
          ? () => {
              props.onOpenChange(false);
              props.onSwitchToSignIn?.();
            }
          : undefined
      }
    />
  );
}
