import { useMemo, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import FormField from "../components/ui/FormField";
import { useAuth } from "../context/authContext";

export default function Login() {
  const { t } = useTranslation();
  const { user, login } = useAuth();
  const location = useLocation();
  const from = location.state?.from || "/dashboard";
  const [serverError, setServerError] = useState("");

  const schema = useMemo(
    () =>
      z.object({
        email: z.string().trim().email(t("auth.errEmail")),
        password: z.string().min(1, t("auth.errPasswordRequired")),
      }),
    [t]
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), mode: "onTouched" });

  async function onSubmit(v) {
    setServerError("");
    try {
      await login(v.email, v.password);
    } catch (e) {
      setServerError(e.message);
    }
  }

  if (user) return <Navigate to={from} replace />;

  return (
    <div className="mx-auto max-w-md space-y-5">
      <header className="space-y-1">
        <h1 className="text-3xl font-bold">{t("auth.loginTitle")}</h1>
        <p className="text-muted">{t("auth.loginIntro")}</p>
      </header>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="card space-y-4">
        {serverError && (
          <p role="alert" className="rounded-input border border-danger/50 bg-danger/10 p-3 text-sm font-medium text-danger">
            {serverError}
          </p>
        )}
        <FormField
          label={t("auth.email")}
          type="email"
          autoComplete="email"
          required
          error={errors.email?.message}
          {...register("email")}
        />
        <FormField
          label={t("auth.password")}
          type="password"
          autoComplete="current-password"
          required
          error={errors.password?.message}
          {...register("password")}
        />
        <button type="submit" className="btn btn-primary w-full" disabled={isSubmitting}>
          {t("auth.login")}
        </button>
      </form>

      <p className="text-sm">
        {t("auth.noAccount")}{" "}
        <Link to="/register" state={{ from }} className="font-semibold text-primary underline">
          {t("auth.register")}
        </Link>
      </p>
    </div>
  );
}