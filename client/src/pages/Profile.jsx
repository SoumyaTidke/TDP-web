import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Breadcrumbs from "../components/ui/Breadcrumbs";
import FormField from "../components/ui/FormField";
import Modal from "../components/ui/Modal";
import { useToast } from "../components/ui/toastContext";
import { useAuth } from "../context/authContext";
import { useCases } from "../context/casesContext";

export default function Profile() {
  const { t } = useTranslation();
  const toast = useToast();
  const navigate = useNavigate();
  const { user, updateUser, logout } = useAuth();
  const { cases } = useCases();
  const [name, setName] = useState(user.name);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const nameError = name.trim() === "" ? t("auth.errName") : "";

  function saveName(e) {
    e.preventDefault();
    if (nameError) return;
    updateUser({ name: name.trim() });
    toast(t("profile.saved"), "success");
  }

  function exportData() {
    const blob = new Blob([JSON.stringify({ user, cases }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "c-justice-my-data.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function deleteAccount() {
    setConfirmOpen(false);
    logout();
    toast(t("profile.deleted"), "success");
    navigate("/");
  }

  return (
    <div className="max-w-2xl space-y-6">
      <Breadcrumbs items={[{ label: t("nav.home"), to: "/" }, { label: t("profile.title") }]} />
      <h1 className="text-3xl font-bold">{t("profile.title")}</h1>

      <form onSubmit={saveName} noValidate className="card space-y-4">
        <h2 className="text-xl font-bold">{t("profile.account")}</h2>
        <FormField label={t("auth.email")} value={user.email} readOnly />
        <FormField
          label={t("auth.name")}
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={nameError}
        />
        <button type="submit" className="btn btn-primary">
          {t("profile.save")}
        </button>
      </form>

      <section className="card space-y-3">
        <h2 className="text-xl font-bold">{t("profile.consentTitle")}</h2>
        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            checked={!!user.consent}
            onChange={(e) => {
              updateUser({ consent: e.target.checked });
              toast(t("profile.consentSaved"), "success");
            }}
            className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--primary)]"
          />
          <span>{t("profile.consentLabel")}</span>
        </label>
      </section>

      <section className="card space-y-3">
        <h2 className="text-xl font-bold">{t("profile.dataTitle")}</h2>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="button" className="btn btn-outline" onClick={exportData}>
            {t("profile.export")}
          </button>
          <button type="button" className="btn btn-outline !text-danger" onClick={() => setConfirmOpen(true)}>
            {t("profile.deleteBtn")}
          </button>
        </div>
      </section>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={t("profile.deleteTitle")}
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setConfirmOpen(false)}>
              {t("profile.cancel")}
            </button>
            <button type="button" className="btn btn-cta" onClick={deleteAccount}>
              {t("profile.confirmDelete")}
            </button>
          </>
        }
      >
        <p className="text-muted">{t("profile.deleteText")}</p>
      </Modal>
    </div>
  );
}