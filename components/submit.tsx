"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

/** Submit button that shows progress and blocks double-submits while the server action runs. */
export function Submit({ children, pending, className, name, value }: { children: ReactNode; pending: string; className: string; name?: string; value?: string }) {
  const status = useFormStatus();
  const mine = status.pending && (!name || status.data?.get(name) === value);
  return (
    <button type="submit" name={name} value={value} disabled={status.pending} aria-busy={mine} className={className}>
      {mine ? pending : children}
    </button>
  );
}
