"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, AlertCircle, Loader2, ShieldAlert } from "lucide-react";
import { SiteDictionary } from "@/content/types";

interface ConsultationFormValues {
  fullName: string;
  phone: string;
  preferredLanguage: string;
  serviceCategory: string;
  preferredDate: string;
  enquiry?: string;
  website?: string;
}

export function ConsultationForm({ dict }: { dict: SiteDictionary["contactPage"] }) {
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [serverError, setServerError] = useState<string>("");
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (formRef.current) {
      formRef.current.dataset.startedAt = String(Date.now());
    }
  }, []);

  const schema = useMemo(
    () =>
      z.object({
        fullName: z.string().trim().min(2, dict.validation.fullNameRequired).max(120),
        phone: z
          .string()
          .trim()
          .min(1, dict.validation.phoneRequired)
          .regex(/^[+\d\s()-]{7,20}$/, dict.validation.phoneInvalid),
        preferredLanguage: z.string().min(1, dict.validation.languageRequired),
        serviceCategory: z.string().min(1, dict.validation.serviceRequired),
        preferredDate: z.string().min(1, dict.validation.dateRequired),
        enquiry: z.string().max(600, dict.validation.enquiryTooLong).optional(),
        website: z.string().max(0).optional(),
      }),
    [dict.validation]
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ConsultationFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: "",
      phone: "",
      preferredLanguage: dict.fields.languageOptions[0]?.value ?? "English",
      serviceCategory: dict.fields.serviceOptions[0]?.value ?? "Corporate Law",
      preferredDate: "",
      enquiry: "",
      website: "",
    },
  });

  const onSubmit = async (
    data: ConsultationFormValues,
    event?: React.BaseSyntheticEvent
  ) => {
    setStatus("idle");
    setServerError("");

    const formEl = event?.target as HTMLFormElement | undefined;
    const formStartedAt = Number(formEl?.dataset?.startedAt || 0);

    try {
      const response = await fetch("/api/consultation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, formStartedAt }),
      });

      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { error?: string } | null;
        setServerError(body?.error || dict.states.errorBody);
        setStatus("error");
        return;
      }

      setStatus("success");
      reset();
    } catch {
      setServerError(dict.states.errorBody);
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div
        role="status"
        className="border border-forest/20 bg-ivory-soft p-8 sm:p-10 space-y-5"
      >
        <div className="flex items-center gap-3 text-forest">
          <CheckCircle2 className="h-6 w-6 text-gold shrink-0" aria-hidden="true" />
          <h3 className="font-serif text-2xl font-medium">{dict.states.successTitle}</h3>
        </div>
        <p className="text-sm leading-relaxed text-charcoal/85">{dict.states.successBody}</p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="inline-flex items-center border border-forest px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-forest transition-colors hover:bg-forest hover:text-ivory"
        >
          {dict.states.resetButton}
        </button>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      {/* Honeypot anti-spam field */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...register("website")}
        />
      </div>

      {status === "error" && (
        <div
          role="alert"
          className="flex items-start gap-3 border border-burgundy/40 bg-burgundy/5 p-4 text-sm text-burgundy"
        >
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-medium">{dict.states.errorTitle}</p>
            <p className="mt-1 text-charcoal/80">{serverError || dict.states.errorBody}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {/* Full Name */}
        <div className="space-y-2">
          <label htmlFor="fullName" className="block text-xs font-medium uppercase tracking-[0.12em] text-charcoal/80">
            {dict.fields.fullName} *
          </label>
          <input
            id="fullName"
            type="text"
            placeholder={dict.fields.fullNamePlaceholder}
            aria-invalid={Boolean(errors.fullName)}
            {...register("fullName")}
            className="w-full border border-charcoal/20 bg-ivory-soft px-4 py-3 text-sm text-charcoal placeholder:text-muted/60 focus:border-forest focus:outline-none"
          />
          {errors.fullName && (
            <p className="text-xs text-burgundy">{errors.fullName.message}</p>
          )}
        </div>

        {/* Phone / WhatsApp */}
        <div className="space-y-2">
          <label htmlFor="phone" className="block text-xs font-medium uppercase tracking-[0.12em] text-charcoal/80">
            {dict.fields.phone} *
          </label>
          <input
            id="phone"
            type="tel"
            placeholder={dict.fields.phonePlaceholder}
            aria-invalid={Boolean(errors.phone)}
            {...register("phone")}
            className="w-full border border-charcoal/20 bg-ivory-soft px-4 py-3 text-sm text-charcoal placeholder:text-muted/60 focus:border-forest focus:outline-none"
          />
          {errors.phone && (
            <p className="text-xs text-burgundy">{errors.phone.message}</p>
          )}
        </div>

        {/* Preferred Language */}
        <div className="space-y-2">
          <label
            htmlFor="preferredLanguage"
            className="block text-xs font-medium uppercase tracking-[0.12em] text-charcoal/80"
          >
            {dict.fields.preferredLanguage} *
          </label>
          <select
            id="preferredLanguage"
            aria-invalid={Boolean(errors.preferredLanguage)}
            {...register("preferredLanguage")}
            className="w-full border border-charcoal/20 bg-ivory-soft px-4 py-3 text-sm text-charcoal focus:border-forest focus:outline-none"
          >
            {dict.fields.languageOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          {errors.preferredLanguage && (
            <p className="text-xs text-burgundy">{errors.preferredLanguage.message}</p>
          )}
        </div>

        {/* Legal Service Category */}
        <div className="space-y-2">
          <label
            htmlFor="serviceCategory"
            className="block text-xs font-medium uppercase tracking-[0.12em] text-charcoal/80"
          >
            {dict.fields.serviceCategory} *
          </label>
          <select
            id="serviceCategory"
            aria-invalid={Boolean(errors.serviceCategory)}
            {...register("serviceCategory")}
            className="w-full border border-charcoal/20 bg-ivory-soft px-4 py-3 text-sm text-charcoal focus:border-forest focus:outline-none"
          >
            {dict.fields.serviceOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          {errors.serviceCategory && (
            <p className="text-xs text-burgundy">{errors.serviceCategory.message}</p>
          )}
        </div>

        {/* Preferred Appointment Date */}
        <div className="space-y-2 sm:col-span-2">
          <label
            htmlFor="preferredDate"
            className="block text-xs font-medium uppercase tracking-[0.12em] text-charcoal/80"
          >
            {dict.fields.preferredDate} *
          </label>
          <input
            id="preferredDate"
            type="date"
            aria-invalid={Boolean(errors.preferredDate)}
            {...register("preferredDate")}
            className="w-full border border-charcoal/20 bg-ivory-soft px-4 py-3 text-sm text-charcoal focus:border-forest focus:outline-none"
          />
          {errors.preferredDate && (
            <p className="text-xs text-burgundy">{errors.preferredDate.message}</p>
          )}
        </div>

        {/* Brief Optional Enquiry */}
        <div className="space-y-2 sm:col-span-2">
          <label htmlFor="enquiry" className="block text-xs font-medium uppercase tracking-[0.12em] text-charcoal/80">
            {dict.fields.enquiry}
          </label>
          <textarea
            id="enquiry"
            rows={4}
            placeholder={dict.fields.enquiryPlaceholder}
            aria-invalid={Boolean(errors.enquiry)}
            {...register("enquiry")}
            className="w-full border border-charcoal/20 bg-ivory-soft px-4 py-3 text-sm text-charcoal placeholder:text-muted/60 focus:border-forest focus:outline-none"
          />
          <p className="flex items-center gap-1.5 text-xs text-muted">
            <ShieldAlert className="h-3.5 w-3.5 text-burgundy shrink-0" aria-hidden="true" />
            <span>{dict.fields.enquiryNote}</span>
          </p>
          {errors.enquiry && (
            <p className="text-xs text-burgundy">{errors.enquiry.message}</p>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex w-full sm:w-auto items-center justify-center gap-2.5 bg-forest px-8 py-4 text-xs font-medium uppercase tracking-[0.16em] text-ivory transition-colors hover:bg-forest-deep hover:text-gold-light disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2"
      >
        {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        <span>{isSubmitting ? dict.fields.submitting : dict.fields.submit}</span>
      </button>
    </form>
  );
}
