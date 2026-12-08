"use client";

import { ArrowUpRight, Check, LoaderCircle } from "lucide-react";
import { startTransition, useActionState, useState, type ReactNode } from "react";

import { SEND_DETAILS_LABEL } from "@/lib/copy";
import { cn } from "@/lib/utils";

type Field = "name" | "email" | "message";
type State =
  | { status: "idle" }
  | { status: "success" }
  | { status: "error"; message: string; fieldErrors?: Partial<Record<Field, string>> };

const BUDGETS = ["Under $1K", "$1K – $5K", "$5K – $15K", "$15K+", "Not sure yet"];
const TIMELINES = ["ASAP", "Within 1 month", "1–3 months", "Just exploring"];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function send(_: State, formData: FormData): Promise<State> {
  const value = (key: string) => String(formData.get(key) ?? "").trim();
  const name = value("name");
  const email = value("email");
  const company = value("company");
  const needs = formData.getAll("needs").map(String);
  const budget = value("budget");
  const timeline = value("timeline");
  const details = value("message");

  const fieldErrors: Partial<Record<Field, string>> = {};
  if (!name) fieldErrors.name = "Please add your name.";
  if (!EMAIL.test(email)) fieldErrors.email = "Please add a valid email.";
  if (details.length < 10) fieldErrors.message = "Tell me a little more (10+ characters).";
  if (Object.keys(fieldErrors).length) {
    return { status: "error", message: "Please check the highlighted fields.", fieldErrors };
  }

  const serviceId = process.env.NEXT_PUBLIC_MAIL_SERVICE_ID;
  const templateId = process.env.NEXT_PUBLIC_MAIL_TEMPLATE_ID;
  const publicKey = process.env.NEXT_PUBLIC_MAIL_KEY;
  if (!serviceId || !templateId || !publicKey) {
    return { status: "error", message: "The form isn't configured yet. Please email me directly." };
  }

  // The extra answers go into the message body, so the EmailJS template stays the same.
  const summary = [
    company && `Company: ${company}`,
    needs.length > 0 && `Needs: ${needs.join(", ")}`,
    budget && `Budget: ${budget}`,
    timeline && `Timeline: ${timeline}`,
  ].filter(Boolean);
  const message = summary.length ? `${details}\n\n---\n${summary.join("\n")}` : details;

  try {
    const { default: emailjs } = await import("@emailjs/browser");
    await emailjs.send(
      serviceId,
      templateId,
      {
        from_name: name,
        email,
        subject: needs.length ? `New project: ${needs.join(", ")}` : "New project enquiry from your portfolio",
        message,
      },
      { publicKey },
    );
    return { status: "success" };
  } catch {
    return { status: "error", message: "Your message couldn't be sent. Please try again or email me directly." };
  }
}

export function ContactForm({
  needs,
}: {
  /** Options for "What do you need?": the services' short titles plus "Something else". */
  needs: string[];
}) {
  const [state, action, pending] = useActionState(send, { status: "idle" });
  const [formKey, setFormKey] = useState(0);
  const errors = state.status === "error" ? (state.fieldErrors ?? {}) : {};

  if (state.status === "success") {
    return (
      <div className="flex min-h-96 flex-col items-start justify-center gap-4 p-8 @2xl:p-10" role="status">
        <span className="grid size-12 place-items-center rounded-full bg-moss/15 text-moss">
          <Check className="size-5" aria-hidden />
        </span>
        <p className="font-display text-3xl font-semibold">Thanks, it&apos;s on its way.</p>
        <p className="max-w-[44ch] text-mist">
          I&apos;ll read it properly and reply within a day with thoughts on approach and next steps.
        </p>
        <button type="button" className="btn-ghost mt-2" onClick={() => setFormKey((key) => key + 1)}>
          Send another
        </button>
      </div>
    );
  }

  return (
    <form
      key={formKey}
      noValidate
      // Submitting via onSubmit (not `action`) so React doesn't clear the fields when validation fails.
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => action(data));
      }}
      className="grid gap-9 p-7 @2xl:p-10"
      data-testid="contact-form"
    >
      <div className="grid gap-9 @2xl:grid-cols-2 @2xl:gap-8">
        <Field label="Name" required error={errors.name}>
          <input
            name="name"
            autoComplete="name"
            placeholder="Jane Smith"
            className="contact-input"
            aria-invalid={Boolean(errors.name)}
            required
          />
        </Field>
        <Field label="Email" required error={errors.email}>
          <input
            name="email"
            type="email"
            autoComplete="email"
            placeholder="jane@company.com"
            className="contact-input"
            aria-invalid={Boolean(errors.email)}
            required
          />
        </Field>
      </div>

      <Field label="Company">
        <input
          name="company"
          autoComplete="organization"
          placeholder="Company or project name"
          className="contact-input"
        />
      </Field>

      <Choices legend="What do you need?" name="needs" type="checkbox" options={needs} />

      <div className="grid gap-9 @2xl:grid-cols-2 @2xl:gap-8">
        <Choices legend="Budget range" name="budget" type="radio" options={BUDGETS} />
        <Choices legend="Timeline" name="timeline" type="radio" options={TIMELINES} />
      </div>

      <Field label="Project details" required error={errors.message}>
        <textarea
          name="message"
          rows={5}
          placeholder="What are you building, who is it for, and what does success look like?"
          className="contact-input resize-y"
          aria-invalid={Boolean(errors.message)}
          required
        />
      </Field>

      <div className="flex flex-col-reverse items-start gap-5 border-t border-line pt-7 @2xl:flex-row @2xl:items-center @2xl:justify-between">
        <p
          className={cn("text-sm", state.status === "error" ? "text-red-300" : "text-dim")}
          role={state.status === "error" ? "alert" : undefined}
        >
          {state.status === "error" ? state.message : "Your details are never shared."}
        </p>
        <button type="submit" className="btn-primary px-6 py-3.5" disabled={pending}>
          {pending ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : null}
          {pending ? "Sending…" : SEND_DETAILS_LABEL}
          {!pending && <ArrowUpRight className="size-4" aria-hidden />}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="grid gap-2.5">
      <span className="font-mono text-[0.66rem] tracking-[0.18em] text-mist uppercase">
        {label}
        {required && (
          <span aria-hidden className="ml-1.5 text-ember">
            *
          </span>
        )}
      </span>
      {children}
      {error && <span className="text-xs text-red-300">{error}</span>}
    </label>
  );
}

function Choices({
  legend,
  name,
  type,
  options,
}: {
  legend: string;
  name: string;
  type: "checkbox" | "radio";
  options: readonly string[];
}) {
  return (
    <fieldset>
      <legend className="mb-3.5 font-mono text-[0.66rem] tracking-[0.18em] text-mist uppercase">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label key={option} className="contact-chip">
            <input type={type} name={name} value={option} className="peer sr-only" />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
