import { useState } from "react";
import { useTranslation } from "react-i18next";
import FormField from "./ui/FormField";
import { useToast } from "./ui/toastContext";
import { api } from "../lib/api";

export default function FeedbackForm() {
  const { t } = useTranslation();
  const toast = useToast();
  const [message, setMessage] = useState("");
  const [page, setPage] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (message.trim().length < 5) {
      setError(t("s9.errMessage"));
      return;
    }
    setSending(true);
    setError("");
    try {
      await api.post("/feedback", { message, page });
      setMessage("");
      setPage("");
      toast(t("s9.thanks"), "success");
    } catch (err) {
      setError(Object.values(err.fields || {})[0] || err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="card space-y-4">
      <h2 className="text-xl font-bold">{t("s9.feedbackTitle")}</h2>
      <p className="text-muted">{t("s9.feedbackIntro")}</p>
      <FormField
        as="textarea"
        label={t("s9.messageLabel")}
        required
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        error={error}
      />
      <FormField label={t("s9.pageLabel")} value={page} onChange={(e) => setPage(e.target.value)} maxLength={100} />
      <p className="text-sm text-muted">{t("s9.privacyNote")}</p>
      <button type="submit" className="btn btn-primary" disabled={sending}>
        {t("s9.send")}
      </button>
    </form>
  );
}