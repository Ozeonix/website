import { useState } from "react";
import { Send, ShieldCheck } from "lucide-react";
import { CITIES, COUNTRIES, REQUIREMENTS, START_TIMES } from "../lib/constants.js";
import { getReferralCode } from "../lib/referral.js";
import { trackConversion, trackEvent } from "../lib/analytics.js";
import { PROJECT_BRIEF_FIELDS, projectBriefSchema, readProjectBrief } from "../lib/projectBrief.js";
import { useMarket } from "../lib/market/MarketContext";

const IDS = {
  name: "name",
  email: "email",
  phone: "phone",
  company: "company",
  country: "country",
  city: "city",
  requirements: "requirements",
  start_time: "start",
  budget: "budget",
  message: "message",
};

export default function ProjectBriefForm({ formLocation = "contact_page", heading = true }) {
  const { currentMarket, marketCode } = useMarket();
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const [submitError, setSubmitError] = useState("");
  const prefix = formLocation === "homepage" ? "home-brief" : "contact-brief";
  const id = (field) => `${prefix}-${IDS[field]}`;

  const clearError = (field) => {
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const submit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const result = projectBriefSchema.safeParse(readProjectBrief(form));
    if (!result.success) {
      const nextErrors = {};
      result.error.issues.forEach((issue) => {
        const field = issue.path[0];
        if (field && !nextErrors[field]) nextErrors[field] = issue.message;
      });
      setErrors(nextErrors);
      setStatus("idle");
      const first = PROJECT_BRIEF_FIELDS.find((field) => nextErrors[field]);
      if (first) form.querySelector(`[name="${first}"]`)?.focus();
      return;
    }

    setErrors({});
    setStatus("sending");
    setSubmitError("");
    try {
      const response = await fetch("/api/public/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...result.data,
          website: String(new FormData(form).get("website") || ""),
          market: marketCode,
          referral_code: getReferralCode(),
        }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok || !body.ok)
        throw new Error(body.error || "Something went wrong. Please try again.");
      setStatus("success");
      trackConversion("contact_lead", {
        form_location: formLocation,
        budget: result.data.budget,
        requirements: result.data.requirements,
        start_time: result.data.start_time,
      });
      form.reset();
    } catch (error) {
      setStatus("error");
      trackEvent("contact_lead_error", { form_location: formLocation });
      setSubmitError(error?.message || "Something went wrong. Please try again.");
    }
  };

  const fieldClass = (field, full = false) =>
    `oz-field${errors[field] ? " is-invalid" : ""}${full ? " oz-field--full" : ""}`;
  const describedBy = (field) => (errors[field] ? `${id(field)}-error` : undefined);
  const errorFor = (field) =>
    errors[field] ? (
      <span id={`${id(field)}-error`} className="oz-field__error">
        {errors[field]}
      </span>
    ) : null;

  return (
    <form
      className="oz-form oz-form--clean"
      onSubmit={submit}
      noValidate
      aria-label="Contact Ozeonix Infinity"
    >
      {heading && (
        <header className="oz-form__heading oz-field--full">
          <div className="oz-form__brand-icon" aria-hidden="true">
            <Send size={20} strokeWidth={2.2} />
          </div>
          <div>
            <h2>Tell us about your project</h2>
            <p>Share the essentials and we’ll reply within one business day.</p>
          </div>
        </header>
      )}
      {status === "success" && (
        <div className="oz-field oz-field--full" role="status" aria-live="polite">
          <div className="oz-form__status oz-form__status--ok">
            Thanks - we’ve received your brief and will reply within one business day.
          </div>
        </div>
      )}
      {status === "error" && (
        <div className="oz-field oz-field--full" role="alert" aria-live="assertive">
          <div className="oz-form__status oz-form__status--error">
            {submitError || "Something went wrong. Please try again or WhatsApp us."}
          </div>
        </div>
      )}

      <fieldset className={fieldClass("name")}>
        <legend className="oz-field__legend">
          <label htmlFor={id("name")}>Name</label>
        </legend>
        <input
          id={id("name")}
          name="name"
          autoComplete="name"
          placeholder="e.g. Priya Sharma"
          required
          aria-required="true"
          aria-invalid={!!errors.name}
          aria-describedby={describedBy("name")}
          onChange={() => clearError("name")}
        />
        {errorFor("name")}
      </fieldset>
      <fieldset className={fieldClass("email")}>
        <legend className="oz-field__legend">
          <label htmlFor={id("email")}>Email</label>
        </legend>
        <input
          id={id("email")}
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          required
          aria-required="true"
          aria-invalid={!!errors.email}
          aria-describedby={describedBy("email")}
          onChange={() => clearError("email")}
        />
        {errorFor("email")}
      </fieldset>
      <fieldset className={fieldClass("phone")}>
        <legend className="oz-field__legend">
          <label htmlFor={id("phone")}>
            Phone <span className="oz-muted">(optional)</span>
          </label>
        </legend>
        <input
          id={id("phone")}
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="+977 98765 43210"
          aria-invalid={!!errors.phone}
          aria-describedby={describedBy("phone")}
          onChange={() => clearError("phone")}
        />
        {errorFor("phone")}
      </fieldset>
      <fieldset className={fieldClass("company")}>
        <legend className="oz-field__legend">
          <label htmlFor={id("company")}>
            Company <span className="oz-muted">(optional)</span>
          </label>
        </legend>
        <input
          id={id("company")}
          name="company"
          autoComplete="organization"
          placeholder="Company or institution name"
          aria-invalid={!!errors.company}
          aria-describedby={describedBy("company")}
          onChange={() => clearError("company")}
        />
        {errorFor("company")}
      </fieldset>
      <fieldset className={fieldClass("country")}>
        <legend className="oz-field__legend">
          <label htmlFor={id("country")}>Country</label>
        </legend>
        <select
          id={id("country")}
          name="country"
          autoComplete="country-name"
          defaultValue={marketCode === "NP" ? "Nepal" : marketCode === "IN" ? "India" : ""}
          key={`country-${marketCode}`}
          required
          aria-required="true"
          aria-invalid={!!errors.country}
          aria-describedby={describedBy("country")}
          onChange={() => clearError("country")}
        >
          <option value="" disabled>
            Select your country
          </option>
          {COUNTRIES.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        {errorFor("country")}
      </fieldset>
      <fieldset className={fieldClass("city")}>
        <legend className="oz-field__legend">
          <label htmlFor={id("city")}>City / Region</label>
        </legend>
        <input
          id={id("city")}
          name="city"
          type="text"
          autoComplete="address-level2"
          list={`${id("city")}-list`}
          placeholder={marketCode === "NP" ? "e.g. Kathmandu, Janakpur" : "e.g. London, New York"}
          maxLength={120}
          required
          aria-required="true"
          aria-invalid={!!errors.city}
          aria-describedby={describedBy("city")}
          onChange={() => clearError("city")}
        />
        <datalist id={`${id("city")}-list`}>
          {CITIES.map((item) => (
            <option key={item} value={item} />
          ))}
        </datalist>
        {errorFor("city")}
      </fieldset>
      <fieldset className={fieldClass("requirements", true)}>
        <legend className="oz-field__legend">
          <label htmlFor={id("requirements")}>Requirements</label>
        </legend>
        <select
          id={id("requirements")}
          name="requirements"
          defaultValue=""
          required
          aria-required="true"
          aria-invalid={!!errors.requirements}
          aria-describedby={describedBy("requirements")}
          onChange={() => clearError("requirements")}
        >
          <option value="" disabled>
            What do you need?
          </option>
          {REQUIREMENTS.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        {errorFor("requirements")}
      </fieldset>
      <fieldset className={fieldClass("start_time", true)}>
        <legend className="oz-field__legend">
          <label htmlFor={id("start_time")}>When do you want to start?</label>
        </legend>
        <select
          id={id("start_time")}
          name="start_time"
          defaultValue=""
          required
          aria-required="true"
          aria-invalid={!!errors.start_time}
          aria-describedby={describedBy("start_time")}
          onChange={() => clearError("start_time")}
        >
          <option value="" disabled>
            Select a start timeframe
          </option>
          {START_TIMES.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        {errorFor("start_time")}
      </fieldset>
      <fieldset className={fieldClass("budget", true)}>
        <legend className="oz-field__legend">
          <label htmlFor={id("budget")}>Approximate budget ({currentMarket.currency})</label>
        </legend>
        <input
          id={id("budget")}
          name="budget"
          type="text"
          inputMode="text"
          maxLength={80}
          placeholder={
            marketCode === "NP"
              ? "e.g. NPR 85,000 or Not sure yet"
              : marketCode === "IN"
                ? "e.g. ₹65,000 or Not sure yet"
                : "e.g. $1,200 or Not sure yet"
          }
          list={`${id("budget")}-list`}
          required
          aria-required="true"
          aria-invalid={!!errors.budget}
          aria-describedby={describedBy("budget")}
          onChange={() => clearError("budget")}
        />
        <datalist id={`${id("budget")}-list`}>
          {currentMarket.budgets.map((b) => (
            <option key={b} value={b} />
          ))}
        </datalist>
        {errorFor("budget")}
      </fieldset>
      <fieldset className={fieldClass("message", true)}>
        <legend className="oz-field__legend">
          <label htmlFor={id("message")}>Project details</label>
        </legend>
        <textarea
          id={id("message")}
          name="message"
          rows="5"
          maxLength={1200}
          placeholder="What do you want to build, who is it for, and what should it improve?"
          required
          aria-required="true"
          aria-invalid={!!errors.message}
          aria-describedby={describedBy("message")}
          onChange={() => clearError("message")}
        />
        {errorFor("message")}
      </fieldset>

      <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
        <label htmlFor={`${prefix}-website`}>Website</label>
        <input id={`${prefix}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {Object.keys(errors).some((field) => errors[field]) && (
        <div className="oz-field oz-field--full oz-form__error-summary" role="alert">
          <strong>Please correct the highlighted fields.</strong>
        </div>
      )}
      <footer className="oz-field oz-field--full oz-form__submit-row">
        <span className="oz-form__privacy">
          <ShieldCheck size={16} aria-hidden="true" /> Your details stay private.
        </span>
        <button
          type="submit"
          className="oz-btn oz-btn--primary oz-form__submit"
          disabled={status === "sending"}
        >
          {status === "sending" ? (
            "Sending…"
          ) : (
            <>
              Send project brief <Send size={16} aria-hidden="true" />
            </>
          )}
        </button>
      </footer>
    </form>
  );
}
