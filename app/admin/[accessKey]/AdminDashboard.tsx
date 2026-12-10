"use client";

import { type FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import styles from "./admin.module.css";

type Status = "new" | "in_progress" | "contacted" | "closed";
type Filter = "all" | Status;
type Consultation = {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  contact?: string;
  status: Status;
  createdAt: string;
};

const statusLabels: Record<Status, string> = {
  new: "Новая",
  in_progress: "В работе",
  contacted: "Связались",
  closed: "Закрыта",
};

const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "Все" },
  { value: "new", label: "Новые" },
  { value: "in_progress", label: "В работе" },
  { value: "contacted", label: "Связались" },
  { value: "closed", label: "Закрытые" },
];

function formatDate(value: string) {
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export default function AdminDashboard() {
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState<Consultation[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  const loadRequests = useCallback(async () => {
    const response = await fetch("/api/admin/consultations", { cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error ?? "Не удалось загрузить заявки.");
    setRequests(data.requests as Consultation[]);
  }, []);

  useEffect(() => {
    fetch("/api/admin/session", { cache: "no-store" })
      .then((response) => response.json())
      .then(async (data) => {
        setConfigured(Boolean(data.configured));
        setAuthenticated(Boolean(data.authenticated));
        if (data.authenticated) await loadRequests();
      })
      .catch(() => setError("Не удалось подключиться к серверу."))
      .finally(() => setLoading(false));
  }, [loadRequests]);

  const counts = useMemo(() => ({
    all: requests.length,
    new: requests.filter((request) => request.status === "new").length,
    in_progress: requests.filter((request) => request.status === "in_progress").length,
    contacted: requests.filter((request) => request.status === "contacted").length,
    closed: requests.filter((request) => request.status === "closed").length,
  }), [requests]);

  const normalizedSearch = searchQuery.trim().toLocaleLowerCase("ru-RU");
  const visibleRequests = requests.filter((request) => {
    const matchesStatus = filter === "all" || request.status === filter;
    const searchableText = [request.name, request.email, request.phone, request.contact]
      .filter(Boolean)
      .join(" ")
      .toLocaleLowerCase("ru-RU");
    return matchesStatus && (!normalizedSearch || searchableText.includes(normalizedSearch));
  });

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSigningIn(true);
    const formData = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/admin/session", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ login: formData.get("login"), password: formData.get("password") }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Не удалось выполнить вход.");
      setAuthenticated(true);
      await loadRequests();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Не удалось выполнить вход.");
    } finally {
      setSigningIn(false);
    }
  }

  async function changeStatus(id: string, status: Status) {
    setError("");
    setBusyId(id);
    try {
      const response = await fetch(`/api/admin/consultations/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Не удалось изменить статус.");
      setRequests((current) => current.map((request) => request.id === id ? data.consultation : request));
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Не удалось изменить статус.");
    } finally {
      setBusyId("");
    }
  }

  async function deleteRequest(request: Consultation) {
    const confirmed = window.confirm(`Удалить заявку от ${request.name}? Это действие нельзя отменить.`);
    if (!confirmed) return;

    setError("");
    setBusyId(request.id);
    try {
      const response = await fetch(`/api/admin/consultations/${encodeURIComponent(request.id)}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Не удалось удалить заявку.");
      setRequests((current) => current.filter((item) => item.id !== request.id));
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Не удалось удалить заявку.");
    } finally {
      setBusyId("");
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/session", { method: "DELETE" });
    setAuthenticated(false);
    setRequests([]);
    setFilter("all");
    setSearchQuery("");
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.brand}>
          <span className={styles.brandMark} aria-hidden="true">д</span>
          <span>дом по праву<span>УПРАВЛЕНИЕ ЗАЯВКАМИ</span></span>
        </div>
        {authenticated && <button type="button" className={styles.logout} onClick={handleLogout}>Выйти</button>}
      </header>

      {loading ? (
        <div className={styles.loading}>Загружаем админку…</div>
      ) : !configured ? (
        <section className={styles.loginCard}>
          <p className={styles.overline}>АДМИНИСТРАТОР</p>
          <h1>Админка не настроена</h1>
          <p>На сервере задайте ADMIN_LOGIN, ADMIN_PASSWORD, ADMIN_SESSION_SECRET и ADMIN_PANEL_KEY.</p>
        </section>
      ) : authenticated ? (
        <section className={styles.dashboard}>
          <div className={styles.heading}>
            <div>
              <p className={styles.overline}>КОНСУЛЬТАЦИИ</p>
              <h1>Заявки</h1>
              <p className={styles.subtitle}>Новые обращения появляются здесь после отправки формы на сайте.</p>
            </div>
            <button className={styles.refresh} type="button" onClick={() => loadRequests().catch((loadError) => setError(loadError.message))}>Обновить список <span aria-hidden="true">↻</span></button>
          </div>

          <label className={styles.searchBox}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></svg>
            <span className={styles.visuallyHidden}>Поиск заявок по имени, email или телефону</span>
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Поиск по имени, email или телефону"
            />
            {searchQuery && <button type="button" className={styles.clearSearch} onClick={() => setSearchQuery("")} aria-label="Очистить поиск">×</button>}
          </label>

          <div className={styles.filters} aria-label="Фильтр заявок по статусу">
            {filters.map((item) => (
              <button key={item.value} type="button" aria-pressed={filter === item.value} className={filter === item.value ? styles.activeFilter : ""} onClick={() => setFilter(item.value)}>
                {item.label}<span>{counts[item.value]}</span>
              </button>
            ))}
          </div>

          {error && <p className={styles.error} role="alert">{error}</p>}
          {visibleRequests.length === 0 ? (
            <div className={styles.emptyState}>
              <span aria-hidden="true">{normalizedSearch ? "⌕" : "✓"}</span>
              <h2>{normalizedSearch ? "Ничего не найдено" : filter === "all" ? "Заявок пока нет" : "Заявок с таким статусом нет"}</h2>
              <p>{normalizedSearch ? "Проверьте запрос или очистите строку поиска." : filter === "all" ? "Когда посетитель отправит форму консультации, обращение появится в этом списке." : "Выберите другой статус, чтобы посмотреть остальные обращения."}</p>
            </div>
          ) : (
            <div className={styles.requestList}>
              {visibleRequests.map((request) => (
                <article className={styles.requestCard} key={request.id}>
                  <div className={styles.requestMain}>
                    <div className={styles.requestMeta}>
                      <span className={`${styles.statusDot} ${styles[`status_${request.status}`]}`} />
                      <span>{statusLabels[request.status]}</span>
                      <time dateTime={request.createdAt}>{formatDate(request.createdAt)}</time>
                    </div>
                    <h2>{request.name}</h2>
                    <p className={styles.contact}>
                      {request.email
                        ? <a href={`mailto:${request.email}`}>{request.email}</a>
                        : request.contact?.includes("@")
                          ? <a href={`mailto:${request.contact}`}>{request.contact}</a>
                          : request.contact}
                    </p>
                    {request.phone && <p className={styles.contact}><a href={`tel:${request.phone.replace(/[^\d+]/g, "")}`}>{request.phone}</a></p>}
                  </div>
                  <div className={styles.requestActions}>
                    <label className={styles.statusControl}>
                      <span>Статус заявки</span>
                      <select value={request.status} disabled={busyId === request.id} onChange={(event) => changeStatus(request.id, event.target.value as Status)}>
                        {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                      </select>
                    </label>
                    <button className={styles.deleteButton} type="button" disabled={busyId === request.id} onClick={() => void deleteRequest(request)}>
                      {busyId === request.id ? "Удаляем…" : "Удалить"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
          <p className={styles.privacyNote}>Здесь отображаются только имя и контакт, оставленные для обратной связи. Не запрашивайте и не добавляйте в заявку сканы документов.</p>
        </section>
      ) : (
        <section className={styles.loginCard}>
          <p className={styles.overline}>ЗАКРЫТЫЙ ДОСТУП</p>
          <h1>Вход для менеджера</h1>
          <p className={styles.loginIntro}>Введите данные администратора, чтобы просмотреть обращения.</p>
          <form className={styles.loginForm} onSubmit={handleLogin}>
            <label htmlFor="admin-login">Логин</label>
            <input id="admin-login" type="text" name="login" autoComplete="username" required />
            <label htmlFor="admin-password">Пароль</label>
            <input id="admin-password" type="password" name="password" autoComplete="current-password" required />
            {error && <p className={styles.error} role="alert">{error}</p>}
            <button type="submit" disabled={signingIn}>{signingIn ? "Проверяем…" : "Войти"}<span aria-hidden="true">→</span></button>
          </form>
        </section>
      )}
    </main>
  );
}

