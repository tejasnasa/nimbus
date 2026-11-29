/**
 * @module web/components/GoogleButton
 * @description Google OAuth entry shared by the sign-in and signup cards.
 * Starts the social flow through `authClient` and lands on `/home`; while the
 * redirect starts, the button shows the turning stamp and stays disabled.
 */
"use client";
import Spinner from "@nimbus/ui/Spinner";
import Image from "next/image";
import { useState } from "react";
import google from "../assets/google.svg";
import { authClient } from "../lib/auth-client";

/**
 * @param props.children - Button label (e.g. "Continue with Google").
 */
export default function GoogleButton({ children }: { children: string }) {
  const [pending, setPending] = useState(false);

  return (
    <button
      type="button"
      disabled={pending}
      aria-busy={pending || undefined}
      onClick={async () => {
        setPending(true);
        try {
          await authClient.signIn.social({
            provider: "google",
            callbackURL: `${process.env.NEXT_PUBLIC_FRONTEND_URL}/home`,
          });
        } finally {
          setPending(false);
        }
      }}
      className="btn block bg-field! border-rule-strong!"
    >
      {pending ? (
        <Spinner size={18} />
      ) : (
        <Image src={google} alt="" width={18} height={18} />
      )}
      {children}
    </button>
  );
}
