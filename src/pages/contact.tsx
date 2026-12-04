import { type NextPage } from "next";
import Head from "next/head";
import Link from "next/link";
import { type FormEvent, useState } from "react";
import {
  ArrowLeftIcon,
  ArrowUpRightIcon,
  CheckCircleIcon,
} from "~/components/Icons";
import { SiteFooter } from "~/components/SiteFooter";
import { SiteHeader } from "~/components/SiteHeader";
import { RESUME } from "~/data/resume";
import { cx } from "~/lib/cx";
import { type ContactApiResponse } from "~/pages/api/contact";
import styles from "./contact.module.css";

type SubmitStatus = "idle" | "submitting" | "success" | "error";

interface FormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isContactApiResponse(value: unknown): value is ContactApiResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  return "ok" in value && typeof (value as { ok: unknown }).ok === "boolean";
}

const ContactPage: NextPage = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [botField, setBotField] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [submitError, setSubmitError] = useState<string | null>(null);

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};

    if (name.trim().length < 2) {
      nextErrors.name = "Please enter your name.";
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      nextErrors.email = "Please enter a valid reply-to email address.";
    }
    if (subject.trim().length < 2) {
      nextErrors.subject = "Please add a brief subject.";
    }
    if (message.trim().length < 10) {
      nextErrors.message = "Please enter a message of at least 10 characters.";
    }

    return nextErrors;
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    event.preventDefault();
    setSubmitError(null);

    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setStatus("submitting");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
          botField,
        }),
      });

      let payload: ContactApiResponse | null = null;
      try {
        const raw: unknown = await response.json();
        if (isContactApiResponse(raw)) {
          payload = raw;
        }
      } catch {
        payload = null;
      }

      if (!response.ok || !payload?.ok) {
        if (payload?.fieldErrors) {
          setErrors(payload.fieldErrors);
        }
        setStatus("error");
        setSubmitError(
          payload?.error ??
            "Unable to send your message right now. Please try again shortly or reach out via LinkedIn.",
        );
        return;
      }

      setStatus("success");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
      setBotField("");
      setErrors({});
    } catch {
      setStatus("error");
      setSubmitError(
        "Unable to send your message right now. Please try again shortly or reach out via LinkedIn.",
      );
    }
  };

  const handleReset = () => {
    setStatus("idle");
    setSubmitError(null);
    setErrors({});
  };

  return (
    <>
      <Head>
        <title>Contact — {RESUME.profile.name}</title>
        <meta
          name="description"
          content={`Send a message to ${RESUME.profile.name} (${RESUME.profile.headline}) or connect on LinkedIn and GitHub.`}
        />
        <link rel="canonical" href={`${RESUME.siteUrl}/contact`} />
        <meta property="og:title" content={`Contact — ${RESUME.profile.name}`} />
        <meta
          property="og:description"
          content={`Send a message to ${RESUME.profile.name} or connect via public engineering profiles.`}
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${RESUME.siteUrl}/contact`} />
      </Head>

      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <SiteHeader activePage="contact" />

      <main id="main-content" className={styles.main}>
        <div className={styles.backRow}>
          <Link href="/" id="contact-back-link" className={styles.backLink}>
            <ArrowLeftIcon size={15} />
            <span>Back to Resume</span>
          </Link>
        </div>

        <div className={styles.layout}>
          <aside className={styles.sidebar}>
            <p className={styles.eyebrow}>Direct Contact</p>
            <h1 className={styles.title}>Get in Touch</h1>
            <p className={styles.description}>
              Send a note regarding software architecture, technical writing,
              speaking, or professional opportunities.
            </p>

            <div className={styles.channelsCard}>
              <h2 className={styles.channelsTitle}>Public Profiles</h2>
              <ul className={styles.channelsList}>
                {RESUME.links.map((link) => (
                  <li key={link.id} className={styles.channelItem}>
                    <a
                      id={`contact-profile-${link.id}`}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.channelLink}
                    >
                      <div className={styles.channelCopy}>
                        <span className={styles.channelLabel}>
                          {link.label}
                        </span>
                        <span className={styles.channelHandle}>
                          {link.handle}
                        </span>
                      </div>
                      <ArrowUpRightIcon
                        size={15}
                        className={styles.channelArrow}
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <p className={styles.locationNote}>
              Based in {RESUME.profile.location}
            </p>
          </aside>

          <section className={styles.formCard} aria-label="Contact form">
            {status === "success" ? (
              <div
                id="contact-success-state"
                className={styles.successState}
                role="status"
                aria-live="polite"
              >
                <div className={styles.successIcon}>
                  <CheckCircleIcon size={24} />
                </div>
                <h2 className={styles.successTitle}>Message sent</h2>
                <p className={styles.successText}>
                  Thank you for reaching out. Your message has been delivered
                  and I will follow up using the reply-to email you provided.
                </p>
                <div className={styles.successActions}>
                  <button
                    type="button"
                    id="contact-send-another"
                    className={styles.secondaryButton}
                    onClick={handleReset}
                  >
                    Send Another Message
                  </button>
                  <Link href="/" className={styles.primaryButton}>
                    Return to Resume
                  </Link>
                </div>
              </div>
            ) : (
              <form
                id="contact-form"
                method="POST"
                action="/api/contact"
                className={styles.form}
                onSubmit={(event) => {
                  void handleSubmit(event);
                }}
                noValidate
              >
                <div className={styles.honeypot} aria-hidden="true">
                  <label htmlFor="contact-bot-field">
                    Do not fill out this field
                  </label>
                  <input
                    id="contact-bot-field"
                    name="bot-field"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={botField}
                    onChange={(event) => setBotField(event.target.value)}
                  />
                </div>

                {submitError && (
                  <div
                    id="contact-submit-error"
                    className={styles.errorBanner}
                    role="alert"
                  >
                    {submitError}
                  </div>
                )}

                <div className={styles.fieldRow}>
                  <div className={styles.field}>
                    <label htmlFor="contact-name" className={styles.label}>
                      Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      autoComplete="name"
                      placeholder="Your name"
                      value={name}
                      onChange={(event) => {
                        setName(event.target.value);
                        if (errors.name) {
                          setErrors((prev) => ({ ...prev, name: undefined }));
                        }
                      }}
                      className={cx(
                        styles.input,
                        errors.name && styles.inputInvalid,
                      )}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={
                        errors.name ? "contact-name-error" : undefined
                      }
                    />
                    {errors.name && (
                      <p
                        id="contact-name-error"
                        className={styles.fieldError}
                        role="alert"
                      >
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="contact-email" className={styles.label}>
                      Email
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        if (errors.email) {
                          setErrors((prev) => ({ ...prev, email: undefined }));
                        }
                      }}
                      className={cx(
                        styles.input,
                        errors.email && styles.inputInvalid,
                      )}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={
                        errors.email ? "contact-email-error" : undefined
                      }
                    />
                    {errors.email && (
                      <p
                        id="contact-email-error"
                        className={styles.fieldError}
                        role="alert"
                      >
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className={styles.field}>
                  <label htmlFor="contact-subject" className={styles.label}>
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    required
                    placeholder="Engineering inquiry, speaking, or collaboration"
                    value={subject}
                    onChange={(event) => {
                      setSubject(event.target.value);
                      if (errors.subject) {
                        setErrors((prev) => ({ ...prev, subject: undefined }));
                      }
                    }}
                    className={cx(
                      styles.input,
                      errors.subject && styles.inputInvalid,
                    )}
                    aria-invalid={Boolean(errors.subject)}
                    aria-describedby={
                      errors.subject ? "contact-subject-error" : undefined
                    }
                  />
                  {errors.subject && (
                    <p
                      id="contact-subject-error"
                      className={styles.fieldError}
                      role="alert"
                    >
                      {errors.subject}
                    </p>
                  )}
                </div>

                <div className={styles.field}>
                  <label htmlFor="contact-message" className={styles.label}>
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={6}
                    required
                    placeholder="Share context about what you would like to discuss..."
                    value={message}
                    onChange={(event) => {
                      setMessage(event.target.value);
                      if (errors.message) {
                        setErrors((prev) => ({ ...prev, message: undefined }));
                      }
                    }}
                    className={cx(
                      styles.textarea,
                      errors.message && styles.inputInvalid,
                    )}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={
                      errors.message ? "contact-message-error" : undefined
                    }
                  />
                  {errors.message && (
                    <p
                      id="contact-message-error"
                      className={styles.fieldError}
                      role="alert"
                    >
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className={styles.formFooter}>
                  <p className={styles.formNote}>
                    Your message will be forwarded directly via email.
                  </p>
                  <button
                    type="submit"
                    id="contact-submit-button"
                    className={styles.primaryButton}
                    disabled={status === "submitting"}
                  >
                    {status === "submitting" ? "Sending..." : "Send Message"}
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      </main>

      <SiteFooter />
    </>
  );
};

export default ContactPage;
