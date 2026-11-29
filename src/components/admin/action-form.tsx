"use client";

import { useActionState, type ReactNode } from "react";
import type { ActionState } from "@/lib/admin/actions";
import { Notice } from "./ui";

/** A form bound to a Server Action that returns { error } or { ok }, shown above the fields. */
export function ActionForm({
  action,
  children,
  className = "space-y-5",
}: {
  action: (prev: ActionState, form: FormData) => Promise<ActionState>;
  children: ReactNode;
  className?: string;
}) {
  const [state, formAction] = useActionState(action, {});
  return (
    <form action={formAction} className={className}>
      {state.error && <Notice tone="crimson">{state.error}</Notice>}
      {state.ok && <Notice tone="green">{state.ok}</Notice>}
      {children}
    </form>
  );
}
