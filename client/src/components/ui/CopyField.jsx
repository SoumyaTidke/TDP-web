
import { useState } from "react";
import { Check, Copy } from "lucide-react";

// Used later in the "File it" pack: label + text + character counter + Copy button
export default function CopyField({ label, text, limit }) {
  const [copied, setCopied] = useState(false);
  const over = limit && text.length > limit;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="card space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold">{label}</h3>
        <button type="button" onClick={handleCopy} className="btn btn-outline !min-h-[40px] !px-3 text-sm">
          {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <p lang="en" className="whitespace-pre-wrap rounded-input border border-line bg-page p-3 text-sm">
        {text}
      </p>
      {limit && (
        <p className={`text-xs ${over ? "font-semibold text-danger" : "text-muted"}`}>
          {text.length} / {limit} characters {over && "(too long for this field)"}
        </p>
      )}
      <span className="sr-only" aria-live="polite">
        {copied ? `${label} copied` : ""}
      </span>
    </div>
  );
}
