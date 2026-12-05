import { useMemo } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import FormField from "../components/ui/FormField";
import { useAuth } from "../context/authContext";

export default function Register() {
  const { t } = useTranslation();
  const { user, register: signUp } = useAuth();
  const location = useLocation();
  const from = location.state?.from || "/dashboard";

  const schema = useMemo(
    () =>
      z
        .object({
          name: z.string().trim().min(1, t("auth.errName")).max(80),
          email: z.string().trim().email(t("auth.errEmail")),
          password: z.string().min(8, t("auth.errPassword")).max(128),
          confirm: z.string(),
          consent: z.boolean(),
        })
        .refine((d) => d.password === d.confirm, { message: t("auth.errMatch"), path: ["confirm"] }),
    [t]
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: { name: "", email: "", password: "", confirm: "", consent: false },
  });

  if (user) return <Navigate to={from} replace />;

  return (
    <div className="mx-auto max-w-md space-y-5">
      <header className="space-y-1">
        <h1 className="text-3xl font-bold">{t("auth.registerTitle")}</h1>
        <p className="text-muted">{t("auth.registerIntro")}</p>
      </header>
      <p className="rounded-input border border-warning/50 bg-warning/10 p-3 text-sm">{t("auth.mockNote")}</p>

      <form
        onSubmit={handleSubmit((v) => signUp({ name: v.name, email: v.email, consent: v.consent }))}
        noValidate
        className="card space-y-4"
      >
        <FormField label={t("auth.name")} autoComplete="name" required error={errors.name?.message} {...register("name")} />
        <FormField label={t("auth.email")} type="email" autoComplete="email" required error={errors.email?.message} {...register("email")} />
        <FormField label={t("auth.password")} type="password" autoComplete="new-password" required error={errors.password?.message} {...register("password")} />
        <FormField label={t("auth.confirm")} type="password" autoComplete="new-password" required error={errors.confirm?.message} {...register("confirm")} />

        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--primary)]" {...register("consent")} />
          <span>{t("auth.consent")}</span>
        </label>

        <button type="submit" className="btn btn-primary w-full">
          {t("auth.register")}
        </button>
      </form>

      <p className="text-sm">
        {t("auth.haveAccount")}{" "}
        <Link to="/login" state={{ from }} className="font-semibold text-primary underline">
          {t("auth.login")}
        </Link>
      </p>
    </div>
  );
}