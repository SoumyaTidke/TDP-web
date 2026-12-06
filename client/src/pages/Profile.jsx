import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Breadcrumbs from "../components/ui/Breadcrumbs";
import FormField from "../components/ui/FormField";
import Modal from "../components/ui/Modal";
import { useToast } from "../components/ui/toastContext";
import { useAuth } from "../context/authContext";
import { api } from "../lib/api";

export default function Profile() {
  const { t } = useTranslation();
  const toast = useToast();
  const navigate = useNavigate();
  const { user, updateUser, removeAccount } = useAuth();
  const [name, setName] = useState(user.name);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [deleteError, setDeleteError] = useState("");

  const nameError = name.trim() === "" ? t("auth.errName") : "";

  async function saveName(e) {
    e.preventDefault();
    if (nameError) return;
    try {
      await updateUser({ name: name.trim() });
      toast(t("profile.saved"), "success");
    } catch (err) {
      toast(err.message, "error");
    }
  }

  async function toggleConsent(checked) {
    try {
      await updateUser({ consent: checked });
      toast(t("profile.consentSaved"), "success");
    } catch (err) {
      toast(err.message, "error");
    }
  }

  async function exportData() {
    try {
      const data = await api.get("/me/export");
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "c-justice-my-data.json";
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast(err.message, "error");
    }
  }

  function openDelete() {
    setPassword("");
    setDeleteError("");
    setConfirmOpen(true);
  }

  async function deleteAccount() {
    try {
      await removeAccount(password);
      setConfirmOpen(false);
      toast(t("profile.deleted"), "success");
      navigate("/");
    } catch (err) {
      setDeleteError(err.message);
    }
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
            onChange={(e) => toggleConsent(e.target.checked)}
            className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--primary)]"
          />
          <span>{t("profile.consentLabel")}</span>
        </label>
        <p className="text-sm text-muted">{t("s8.consentHelp")}</p>
      </section>

      <section className="card space-y-3">
        <h2 className="text-xl font-bold">{t("profile.dataTitle")}</h2>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="button" className="btn btn-outline" onClick={exportData}>
            {t("profile.export")}
          </button>
          <button type="button" className="btn btn-outline !text-danger" onClick={openDelete}>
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
              {t("s8.cancel")}
            </button>
            <button type="button" className="btn btn-cta" onClick={deleteAccount} disabled={!password}>
              {t("s8.deleteConfirm")}
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-muted">{t("s8.deleteAccountText")}</p>
          <FormField
            label={t("s8.passwordConfirm")}
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={deleteError}
          />
        </div>
      </Modal>
    </div>
  );
}