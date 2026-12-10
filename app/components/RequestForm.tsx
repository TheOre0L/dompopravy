"use client";

import { type FormEvent, useRef, useState } from "react";
import styles from "./RequestForm.module.css";

const sentStoragePrefix = "dom-po-pravu-consultation-sent-v2:";
const confirmationMessage = "Заявка уже отправлена. Менеджер свяжется с вами по указанному контакту. Консультация бесплатна.";

async function emailFingerprint(email: string) {
  const normalized = email.trim().toLowerCase();
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(normalized));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function rememberSentEmail(fingerprint: string) {
  if (!fingerprint) return;
  try {
    window.localStorage.setItem(`${sentStoragePrefix}${fingerprint}`, "1");
  } catch {
    // The server remains the source of truth if local storage is unavailable.
  }
}

export default function RequestForm() {
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [email, setEmail] = useState("");
  const [alreadySent, setAlreadySent] = useState(false);
  const emailCheckId = useRef(0);

  async function checkStoredRequest(value: string) {
    const checkId = ++emailCheckId.current;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(value.trim())) {
      setAlreadySent(false);
      return;
    }

    try {
      const fingerprint = await emailFingerprint(value);
      const exists = window.localStorage.getItem(`${sentStoragePrefix}${fingerprint}`) === "1";
      if (checkId === emailCheckId.current) {
        setAlreadySent(exists);
        setMessage(exists ? "С этой почты заявка уже отправлена." : "");
      }
    } catch {
      if (checkId === emailCheckId.current) setAlreadySent(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get("name") ?? "").trim();
    const submittedEmail = String(formData.get("email") ?? "").trim();
    const phone = String(formData.get("phone") ?? "").trim();
    setSending(true);
    try {
      let fingerprint = "";
      try {
        fingerprint = await emailFingerprint(submittedEmail);
        if (window.localStorage.getItem(`${sentStoragePrefix}${fingerprint}`) === "1") {
          setAlreadySent(true);
          setMessage("С этой почты заявка уже отправлена.");
          return;
        }
      } catch {
        // The server still prevents duplicate requests if browser storage is unavailable.
      }

      const response = await fetch("/api/consultations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email: submittedEmail,
          phone,
          consent: formData.get("consent") === "on",
        }),
      });
      const data = await response.json();
      if (response.status === 409) {
        rememberSentEmail(fingerprint);
        setAlreadySent(true);
        setMessage(data.error ?? "С этой электронной почты заявка уже отправлена.");
        return;
      }
      if (!response.ok) throw new Error(data.error ?? "Не удалось отправить заявку.");
      rememberSentEmail(fingerprint);
      setAlreadySent(true);
      setMessage(confirmationMessage);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Не удалось отправить заявку. Попробуйте позже.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section className={styles.section} id="request" data-reveal>
      <div className={styles.layout}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}><span />БЕСПЛАТНАЯ КОНСУЛЬТАЦИЯ</p>
          <h2>Оставьте заявку —<br /><em>мы поможем разобраться.</em></h2>
          <p className={styles.description}>Менеджер свяжется с вами по указанному контакту и поможет сориентироваться в следующих шагах.</p>
          <div className={styles.freeBadge}><span aria-hidden="true">✓</span><strong>Консультация бесплатна</strong></div>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          {alreadySent ? (
            <div className={styles.success} role="status">
              <span aria-hidden="true">✓</span>
              <h3>Заявка отправлена</h3>
              <p>{message || confirmationMessage}</p>
              <button type="button" className={styles.reset} onClick={() => { setAlreadySent(false); setMessage(""); setEmail(""); }}>Указать другой email</button>
            </div>
          ) : <>
            <p className={styles.formTitle}>Как с вами связаться?</p>
            <label htmlFor="request-name">Ваше имя</label>
            <input id="request-name" name="name" type="text" autoComplete="name" maxLength={100} placeholder="Как к вам обращаться" required />
            <label htmlFor="request-email">Электронная почта</label>
            <input id="request-email" name="email" type="email" autoComplete="email" maxLength={254} placeholder="name@example.ru" value={email} onChange={(event) => { emailCheckId.current += 1; setEmail(event.target.value); setAlreadySent(false); setMessage(""); }} onBlur={(event) => { void checkStoredRequest(event.currentTarget.value); }} required />
            <label htmlFor="request-phone">Телефон <span>(необязательно)</span></label>
            <input id="request-phone" name="phone" type="tel" autoComplete="tel" maxLength={32} placeholder="+7 900 000-00-00" />
            <label className={styles.consent}>
              <input name="consent" type="checkbox" required />
              <span>Согласен(-на) на обработку имени и контактов, чтобы менеджер связался со мной по заявке.</span>
            </label>
            <button className={styles.submit} type="submit" disabled={sending}>
              {sending ? "Отправляем…" : "Оставить заявку"}<span aria-hidden="true">→</span>
            </button>
            {message && <p className={styles.message} role="alert">{message}</p>}
            <p className={styles.privacy}>После отправки имя и контакт сохраняются в системе сайта и видны авторизованному менеджеру. В браузере сохраняется отметка об отправке для указанной почты. Не указывайте паспортные данные и не прикладывайте документы.</p>
          </>}
        </form>
      </div>
    </section>
  );
}

