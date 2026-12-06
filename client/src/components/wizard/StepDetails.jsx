
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import FormField from "../ui/FormField";
import ErrorSummary from "../ui/ErrorSummary";
import { PLATFORMS } from "../../config/wizard";

export default function StepDetails({ data, onSave, onBack }) {
  const { t } = useTranslation();

  const schema = useMemo(
    () =>
      z.object({
        platform: z.string().trim().min(1, t("wz.errPlatform")).max(60),
        orderId: z.string().trim().max(60),
        amount: z.string().trim().regex(/^\d{0,9}(\.\d{1,2})?$/, t("wz.errAmount")),
        purchaseDate: z
          .string()
          .refine((v) => !v || new Date(v) <= new Date(), t("wz.errDate")),
        name: z.string().trim().max(80),
        description: z.string().trim().min(10, t("wz.errDescription")).max(2000),
      }),
    [t]
  );

  const {
    register,
    handleSubmit,
    setFocus,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: {
      platform: data.platform,
      orderId: data.orderId,
      amount: data.amount,
      purchaseDate: data.purchaseDate,
      name: data.name,
      description: data.description,
    },
  });

  const description = useWatch({
    control,
    name: "description",
    defaultValue: data.description || "",
  });

  // After a failed submit, show the summary and move keyboard focus to it
  const summaryRef = useRef(null);
  const [tries, setTries] = useState(0);

  useEffect(() => {
    if (tries > 0) summaryRef.current?.focus();
  }, [tries]);

  const labels = {
    platform: t("wizard.fields.platform"),
    orderId: t("wizard.fields.orderId"),
    amount: t("wizard.fields.amount"),
    purchaseDate: t("wizard.fields.purchaseDate"),
    name: t("wizard.fields.name"),
    description: t("wizard.fields.description"),
  };

  const items =
    tries > 0
      ? Object.entries(errors).map(([name, e]) => ({
          name,
          label: labels[name] || name,
          message: e.message,
        }))
      : [];

  const descLength = (description || "").length;
  const today = new Date().toISOString().split("T")[0];
  const optional = ` (${t("wz.optional")})`;

  return (
    <form
      onSubmit={handleSubmit(onSave, () => setTries((n) => n + 1))}
      noValidate
      className="space-y-5"
    >
      <ErrorSummary ref={summaryRef} items={items} onPick={setFocus} />

      <datalist id="platforms">
        {PLATFORMS.map((p) => (
          <option key={p} value={p} />
        ))}
      </datalist>

      <FormField
        label={t("wizard.fields.platform")}
        hint={t("wz.platformHint")}
        list="platforms"
        required
        autoComplete="off"
        error={errors.platform?.message}
        {...register("platform")}
      />

      <FormField
        label={t("wizard.fields.orderId") + optional}
        hint={t("wz.orderIdHint")}
        autoComplete="off"
        error={errors.orderId?.message}
        {...register("orderId")}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          label={t("wizard.fields.amount") + optional}
          inputMode="decimal"
          error={errors.amount?.message}
          {...register("amount")}
        />

        <FormField
          label={t("wizard.fields.purchaseDate") + optional}
          type="date"
          max={today}
          error={errors.purchaseDate?.message}
          {...register("purchaseDate")}
        />
      </div>

      <FormField
        label={t("wizard.fields.name") + optional}
        autoComplete="name"
        error={errors.name?.message}
        {...register("name")}
      />

      <div>
        <FormField
          as="textarea"
          label={t("wizard.fields.description")}
          hint={t("wz.descriptionHint")}
          required
          error={errors.description?.message}
          {...register("description")}
        />

        <p className="mt-1 text-xs text-muted">
          {descLength} / 2000 {t("wz.chars")}
        </p>
      </div>

      <div className="flex flex-col-reverse gap-3 sm:flex-row">
        <button type="button" className="btn btn-outline" onClick={onBack}>
          {t("wizard.fields.back")}
        </button>

        <button type="submit" className="btn btn-primary">
          {t("wizard.fields.next")}
        </button>
      </div>
    </form>
  );
}
