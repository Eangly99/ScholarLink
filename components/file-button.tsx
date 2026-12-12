"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { MAX_DOCUMENT_SIZE, type DocumentKey } from "@/lib/documents";
import { sniff } from "@/lib/sniff";
import { Check, Paperclip } from "./icons";

export function DocumentField({ slot, title, hint, choose, replace, error }: {
  slot: DocumentKey; title: string; hint: string; choose: string; replace: string; error: string;
}) {
  const [name, setName] = useState("");
  const [invalid, setInvalid] = useState(false);
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-4">
      <div className="min-w-0 flex-[1_1_15rem]">
        <label className="font-semibold" htmlFor={slot}>{title}</label>
        <p id={`${slot}-hint`} className="mt-1 text-sm text-muted">{hint}</p>
        {name && <p role="status" className="mt-2 flex items-center gap-2 text-sm text-mint-ink"><Check className="shrink-0" />{name}</p>}
        {invalid && <p role="alert" className="mt-2 text-sm text-coral-ink">{error}</p>}
      </div>
      <label className="relative inline-flex min-h-11 cursor-pointer items-center gap-2 overflow-hidden rounded-full border border-line-strong px-4 text-sm font-medium hover:bg-mist focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-lagoon">
        <Paperclip width={16} />{name ? replace : choose}
        <input type="file" id={slot} name={`doc:${slot}`} required accept="application/pdf,image/jpeg,image/png,image/webp"
          aria-describedby={`${slot}-hint formats`} aria-invalid={invalid} className="absolute inset-0 w-full cursor-pointer opacity-0"
          onChange={async event => {
            const input = event.currentTarget;
            const file = input.files?.[0];
            setName("");
            setInvalid(false);
            if (!file) return;
            const bytes = await file.slice(0, 12).arrayBuffer().catch(() => null);
            if (input.files?.[0] !== file) return;
            if (!bytes || file.size > MAX_DOCUMENT_SIZE || !sniff(new Uint8Array(bytes))) {
              input.value = "";
              setInvalid(true);
            } else setName(file.name);
          }}
        />
      </label>
    </div>
  );
}

/** A file input dressed as a button: choosing a file submits its form at once, so there is no second "Upload" step. */
export function FileButton({ label, pending, accept, className }: { label: string; pending: string; accept: string; className: string }) {
  const { pending: busy } = useFormStatus();
  return (
    <label className={`${className} cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-lagoon ${busy ? "pointer-events-none opacity-70" : ""}`}>
      <input
        type="file"
        name="file"
        accept={accept}
        required
        className="sr-only"
        disabled={busy}
        onChange={(e) => e.currentTarget.files?.length && e.currentTarget.form?.requestSubmit()}
      />
      <span aria-live="polite">{busy ? pending : label}</span>
    </label>
  );
}
