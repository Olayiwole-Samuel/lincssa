"use client";

import { use, useActionState } from "react";
import { Field, Input, Notice } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/submit-button";
import { signIn, type LoginState } from "./actions";

const ERRORS: Record<string, string> = {
  "not-admin": "You're signed in, but this account isn't on the admin list. Ask a super admin to add you.",
};

export function LoginForm({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = use(searchParams);
  const next = typeof params.next === "string" ? params.next : "/admin";
  const notice = typeof params.error === "string" ? ERRORS[params.error] : undefined;
  const [state, action] = useActionState<LoginState, FormData>(signIn, {});

  return (
    <form action={action} className="space-y-5">
      {(state.error || notice) && <Notice tone="crimson">{state.error ?? notice}</Notice>}
      <input type="hidden" name="next" value={next} />
      <Field label="Email" htmlFor="email">
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </Field>
      <Field label="Password" htmlFor="password">
        <Input id="password" name="password" type="password" autoComplete="current-password" required />
      </Field>
      <div className="pt-1 [&>button]:w-full">
        <SubmitButton pendingText="Signing in…">Sign in</SubmitButton>
      </div>
    </form>
  );
}
