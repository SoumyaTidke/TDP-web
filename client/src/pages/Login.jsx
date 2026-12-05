import { useMemo } from "react";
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
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema), mode: "onTouched" });

  // Once signed in, go back to where the person came from
  if (user) return <Navigate to={from} replace />;

  return (
    <div className="mx-auto max-w-md space-y-5">
      <header className="space-y-1">
        <h1 className="text-3xl font-bold">{t("auth.loginTitle")}</h1>
        <p className="text-muted">{t("auth.loginIntro")}</p>
      </header>
      <p className="rounded-input border border-warning/50 bg-warning/10 p-3 text-sm">{t("auth.mockNote")}</p>

      <form onSubmit={handleSubmit((v) => login(v.email))} noValidate className="card space-y-4">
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
        <button type="submit" className="btn btn-primary w-full">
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