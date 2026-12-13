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
  const tone = name
    ? "border-mint bg-mint-tint/60"
    : invalid ? "border-coral bg-coral-tint/50" : "border-dashed border-line-strong bg-mist hover:border-lagoon hover:bg-lagoon-tint/40";
  return (
    // The file input covers the whole tile, so a tap anywhere on it opens the picker.
    <div className={`relative flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border p-4 transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-lagoon sm:px-5 ${tone}`}>
      <span aria-hidden className={`grid size-11 shrink-0 place-items-center rounded-full transition-colors ${name ? "bg-mint-ink text-white" : "bg-white text-lagoon"}`}>
        {name ? <Check width={20} height={20} strokeWidth={2.25} /> : <Paperclip width={20} height={20} />}
      </span>
      <div className="min-w-0 flex-[1_1_12rem]">
        <label className="font-semibold" htmlFor={slot}>{title}</label>
        <p id={`${slot}-hint`} className="mt-0.5 text-sm text-muted">{hint}</p>
        {name && <p role="status" className="mt-1.5 truncate text-sm font-medium text-mint-ink">{name}</p>}
        {invalid && <p role="alert" className="mt-1.5 text-sm text-coral-ink">{error}</p>}
      </div>
      <span aria-hidden className="inline-flex min-h-11 items-center rounded-full border border-line-strong bg-white px-4 text-sm font-medium max-sm:ml-15">
        {name ? replace : choose}
      </span>
      <input type="file" id={slot} name={`doc:${slot}`} required accept="application/pdf,image/jpeg,image/png,image/webp"
        aria-describedby={`${slot}-hint formats`} aria-invalid={invalid} className="absolute inset-0 size-full cursor-pointer opacity-0"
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
