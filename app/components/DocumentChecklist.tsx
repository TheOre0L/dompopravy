"use client";

import { useEffect, useState } from "react";

const storageKey = "dom-po-pravu-checklist-v1";

const documents = [
  {
    id: "application",
    title: "Заявление о включении в список",
    note: "Форму и адрес подачи уточните на сайте уполномоченного органа вашего региона.",
  },
  {
    id: "identity",
    title: "Паспорт или свидетельство о рождении",
    note: "Для заявителя и, если нужно, законного представителя.",
  },
  {
    id: "status",
    title: "Документы, подтверждающие статус",
    note: "Например, акт органа опеки или судебный акт — в зависимости от обстоятельств.",
  },
  {
    id: "residence",
    title: "Сведения о регистрации и местах проживания",
    note: "Проверьте, за какой период и по каким адресам нужны сведения в вашем регионе.",
  },
  {
    id: "housing",
    title: "Сведения о закреплённом жилье или его отсутствии",
    note: "Выписки и документы о праве пользования или собственности — если применимо.",
  },
  {
    id: "impossible",
    title: "Подтверждение невозможности жить в закреплённом помещении",
    note: "Основания: помещение непригодно; площадь на человека ниже учётной нормы; совместное проживание с лицом, лишённым родительских прав в отношении заявителя (если суд отказал в принудительном обмене), либо с человеком с тяжёлой хронической болезнью, при которой совместное проживание невозможно. Региональный закон может предусматривать и другие случаи.",
  },
];

export function DocumentChecklist() {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) setChecked(JSON.parse(saved) as Record<string, boolean>);
    } catch {
      setChecked({});
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(storageKey, JSON.stringify(checked));
  }, [checked, ready]);

  const completed = documents.filter((document) => checked[document.id]).length;
  const progress = Math.round((completed / documents.length) * 100);

  return (
    <div className="checklist-card" data-reveal>
      <div className="checklist-topline">
        <div>
          <p className="eyebrow eyebrow-dark">МОЙ ЧЕК-ЛИСТ</p>
          <h3>Что уже готово?</h3>
        </div>
        <div className="progress-count" aria-live="polite">
          <strong>{completed}</strong>
          <span>из {documents.length}</span>
        </div>
      </div>

      <div
        className="progress-track"
        role="progressbar"
        aria-label="Готовность документов"
        aria-valuemin={0}
        aria-valuemax={documents.length}
        aria-valuenow={completed}
      >
        <span style={{ width: `${progress}%` }} />
      </div>

      <ul className="document-list">
        {documents.map((document, index) => (
          <li className="document-item" key={document.id}>
            <label className="document-label">
              <input
                type="checkbox"
                checked={Boolean(checked[document.id])}
                onChange={(event) =>
                  setChecked((current) => ({
                    ...current,
                    [document.id]: event.target.checked,
                  }))
                }
              />
              <span className="custom-checkbox" aria-hidden="true">
                <svg viewBox="0 0 16 16" focusable="false">
                  <path d="m3.3 8.1 3 3 6.4-6.4" />
                </svg>
              </span>
              <span className="document-copy">
                <span className="document-title">
                  <span className="document-number">0{index + 1}</span>
                  {document.title}
                </span>
                <span className="document-note">{document.note}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>

      <div className="checklist-actions">
        <button className="text-button" type="button" onClick={() => window.print()}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M5.5 7V3.5h9V7M5 14H3.5V8.5h13V14H15M5.5 11.5h9v5h-9z" />
            <path d="M13.5 10.8h.01" />
          </svg>
          Распечатать список
        </button>
        {completed > 0 && (
          <button className="reset-button" type="button" onClick={() => setChecked({})}>
            Сбросить отметки
          </button>
        )}
      </div>
      <p className="privacy-note">
        Отметки сохраняются только в этом браузере. Никакие документы или личные данные сайт не собирает.
      </p>
    </div>
  );
}
