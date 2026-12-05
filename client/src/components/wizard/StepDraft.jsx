import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import GateBanner from "../ui/GateBanner";
import { useToast } from "../ui/toastContext";
import { buildDraft } from "../../lib/draftBuilder";

const FILLER =
  "This part of the draft is shown after you sign in. It holds the problem, the relief you ask for, the 15-day request and the closing. ";

export default function StepDraft({ data, draftText, onChange, signedIn, onBack, onNext }) {
  const { t } = useTranslation();
  const toast = useToast();
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(draftText);
      setCopied(true);
      toast(t("wz.copied"), "success");
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      toast("Copy failed. Select the text and copy it by hand.", "error");
    }
  }

  const nav = (
    <div className="flex flex-col-reverse gap-3 sm:flex-row">
      <button type="button" className="btn btn-outline" onClick={onBack}>
        {t("wizard.fields.back")}
      </button>
      <button type="button" className="btn btn-primary" onClick={onNext}>
        {t("wizard.fields.next")}
      </button>
    </div>
  );

  // ----- Guest: preview only. The hidden part is NOT in the page, only filler. -----
  if (!signedIn) {
    const { previewText } = buildDraft(data);
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted">{t("wz.previewNote")}</p>
        <div className="card space-y-3">
          <p className="whitespace-pre-wrap">{previewText}</p>
          <div aria-hidden="true" className="select-none text-muted blur-sm">
            {FILLER.repeat(4)}
          </div>
        </div>
        <GateBanner message={t("wz.gateDraft")} />
        {nav}
      </div>
    );
  }

  // ----- Signed-in (test mode): full editable draft -----
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">{t("wz.draftNote")}</p>
      <label htmlFor="draft-text" className="sr-only">
        {t("wz.draftTitle")}
      </label>
      <textarea
        id="draft-text"
        value={draftText}
        onChange={(e) => onChange(e.target.value)}
        rows={22}
        className="input min-h-[420px] py-3 font-mono text-sm leading-relaxed"
      />
      <button type="button" className="btn btn-outline" onClick={copy}>
        {copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
        {t("wz.copy")}
      </button>
      {nav}
    </div>
  );
}