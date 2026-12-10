import { DocumentChecklist } from "./components/DocumentChecklist";
import HomeControls from "./components/HomeControls";
import RequestForm from "./components/RequestForm";
import ScrollReveal from "./components/ScrollReveal";

const steps = [
  {
    number: "01",
    title: "Проверьте право",
    text: "В МФЦ запросите сведения о жилье в собственности. Если оно есть, уточните в уполномоченном органе, пригодно ли оно для проживания.",
    tag: "Обычно с 14 лет — включение в список",
  },
  {
    number: "02",
    title: "Соберите документы",
    text: "Сверьте общий список с требованиями своего региона. В отдельных ситуациях понадобятся дополнительные бумаги.",
    tag: "Начните с чек-листа ниже",
  },
  {
    number: "03",
    title: "Подайте заявление",
    text: "Обратитесь в орган, который ведёт список в вашем регионе. Способ подачи зависит от местного порядка.",
    tag: "Несовершеннолетнему нужен представитель",
  },
  {
    number: "04",
    title: "Следите за решением",
    text: "Уточните, включили ли вас в список, и сохраняйте ответы ведомства. После этого важно следить за очередью.",
    tag: "Право сохраняется до получения жилья",
  },
];

const questions = [
  {
    question: "Кому положено жильё?",
    answer:
      "Право зависит от статуса и жилищной ситуации. Как правило, жильё предоставляют тем, у кого нет пригодного жилья по социальному найму или в собственности, либо проживание в имеющемся помещении признано невозможным. Решение принимают по федеральным и региональным правилам.",
  },
  {
    question: "Сколько рассматривают заявление о включении в список?",
    answer:
      "По Постановлению № 397 решение о включении или отказе принимают не позднее 60 рабочих дней. Если орган запросит уточнения, срок приостанавливается до получения ответа. Это срок решения о включении в список, а не срок предоставления квартиры.",
  },
  {
    question: "Если мне уже исполнилось 23 года, право пропадает?",
    answer:
      "Нет. Федеральный закон сохраняет право на обеспечение жильём за теми, кто относился к этой категории и достиг 23 лет, до фактического получения жилого помещения.",
  },
  {
    question: "Мне дадут квартиру в собственность?",
    answer:
      "Сначала квартиру предоставляют по договору найма специализированного жилого помещения на 5 лет. Если к концу срока нет оснований продлить договор из-за трудной жизненной ситуации, жильё переводят в социальный наём. После заключения договора социального найма можно обратиться за приватизацией по общему порядку — автоматически квартира в собственность не переходит.",
  },
];

function HouseIllustration() {
  return (
    <svg className="house-illustration" viewBox="0 0 520 390" role="img" aria-labelledby="house-title">
      <title id="house-title">Иллюстрация дома и пути к своему жилью</title>
      <circle cx="305" cy="179" r="153" fill="#d7e2cc" />
      <circle cx="305" cy="179" r="122" fill="#edf0e5" />
      <path d="M48 322h412" stroke="#91a294" strokeWidth="2" />
      <path d="M78 322V212l69-51 69 51v110" fill="#a9c3ac" />
      <path d="m62 214 85-64 85 64" fill="none" stroke="#284b43" strokeWidth="9" strokeLinejoin="round" />
      <path d="M111 322v-71h45v71M174 223h23v25h-23" fill="#edf0e5" stroke="#284b43" strokeWidth="5" />
      <path d="M238 322V166l78-59 78 59v156" fill="#f7f6ef" stroke="#284b43" strokeWidth="6" strokeLinejoin="round" />
      <path d="m222 170 94-74 94 74" fill="none" stroke="#284b43" strokeWidth="8" strokeLinejoin="round" />
      <path d="M286 322v-91h57v91" fill="#c98f57" stroke="#284b43" strokeWidth="5" />
      <path d="M257 184h28v31h-28zM348 184h28v31h-28z" fill="#c5d8d0" stroke="#284b43" strokeWidth="4" />
      <path d="M316 96V66" stroke="#284b43" strokeWidth="5" />
      <path d="M316 67h40l-10 12 10 12h-40" fill="#e7a85d" stroke="#284b43" strokeWidth="4" strokeLinejoin="round" />
      <path d="M83 133c8-26 26-39 54-39M423 276c13-12 25-17 41-15" fill="none" stroke="#758f7f" strokeWidth="3" strokeDasharray="4 9" strokeLinecap="round" />
      <path d="M98 283c7-14 13-21 22-24 6 14 3 26-9 35M419 318c7-15 13-23 23-28 7 15 4 29-9 39" fill="#a9c3ac" />
      <path d="M95 322c8-10 18-16 30-18M414 329c12-12 25-18 39-18" stroke="#284b43" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M4 10h11M10 4l6 6-6 6" />
    </svg>
  );
}

export default function Home() {
  return (
    <>
      <ScrollReveal />
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#top" aria-label="Дом по праву — на главную">
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 42 42">
                <path d="M6 19 21 7l15 12v16H6V19Z" />
                <path d="M17 35V23h9v12M11 20h20" />
              </svg>
            </span>
            <span className="brand-name">Дом По Праву<span>маршрут к жилью</span></span>
          </a>
          <nav className="desktop-nav" aria-label="Основная навигация">
            <a href="#route">Как это работает</a>
            <a href="#documents">Документы</a>
            <a href="#faq">Вопросы</a>
          </nav>
          <a className="header-cta" href="#request">
            Оставить заявку <span aria-hidden="true">↗</span>
          </a>
        </div>
      </header>

      <main id="top">
        <section className="hero-section">
          <div className="hero-inner page-width">
            <div className="hero-copy">
              <p className="eyebrow"><span className="eyebrow-dot" />ПУТЕВОДИТЕЛЬ ПО ЖИЛЬЮ ДЛЯ ДЕТЕЙ-СИРОТ</p>
              <h1>Путь к своему жилью начинается <em>с ясного плана.</em></h1>
              <p className="hero-description">
                Разберитесь, какие документы собрать и куда обратиться, чтобы оформить право на жильё от государства.
              </p>
              <div className="hero-actions">
                <a className="button button-primary" href="#documents">
                  Собрать документы <ArrowIcon />
                </a>
                <a className="button button-quiet" href="#route">Посмотреть шаги</a>
                <a className="button button-quiet" href="#request">Бесплатная консультация</a>
              </div>
              <div className="hero-footnote">
                <span className="footnote-icon" aria-hidden="true">i</span>
                <span>Материал поможет подготовиться к обращению, а не заменит решение регионального органа.</span>
              </div>
            </div>

            <div className="hero-art-wrap">
              <div className="hero-art-backdrop" />
              <div className="hero-art-label"><span className="status-dot" />ПОНЯТНО ПО ШАГАМ</div>
              <HouseIllustration />
            </div>
          </div>
          <div className="hero-bottom page-width">
            <span className="scroll-cue"><span /> ЛИСТАЙТЕ, ЧТОБЫ УВИДЕТЬ МАРШРУТ</span>
            <span className="hero-bottom-note">Информация для заявителей и их представителей</span>
          </div>
        </section>

        <section className="quick-facts" aria-label="Коротко о маршруте">
          <div className="quick-facts-inner page-width">
            <div className="fact-item" data-reveal>
              <span className="fact-index">01</span>
              <p><strong>Список ведёт регион</strong><span>Порядок и адрес подачи зависят от места жительства.</span></p>
            </div>
            <div className="fact-item" data-reveal>
              <span className="fact-index">02</span>
              <p><strong>Начните с проверки права</strong><span>Жилищная ситуация каждого заявителя своя.</span></p>
            </div>
            <div className="fact-item" data-reveal>
              <span className="fact-index">03</span>
              <p><strong>Отметки останутся у вас</strong><span>Чек-лист работает прямо в браузере.</span></p>
            </div>
          </div>
        </section>

        <section className="route-section section-pad" id="route">
          <div className="page-width">
            <div className="section-heading route-heading" data-reveal>
              <div>
                <p className="eyebrow eyebrow-dark">ВАШ МАРШРУТ</p>
                <h2>Четыре шага<br />до подачи заявления</h2>
              </div>
              <p className="section-intro">
                Обычно путь начинается с включения в региональный список тех, кто подлежит обеспечению жильём. Важно не терять подтверждения на каждом этапе.
              </p>
            </div>
            <div className="steps-grid">
              {steps.map((step) => (
                <article className="step-card" data-reveal key={step.number}>
                  <span className="step-number">{step.number}</span>
                  <div className="step-line" />
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                  <span className="step-tag"><span />{step.tag}</span>
                </article>
              ))}
            </div>
            <div className="route-note" data-reveal>
              <span className="route-note-symbol" aria-hidden="true">↗</span>
              <p><strong>Важно:</strong> включение в список и фактическое предоставление жилья — разные этапы. Сохраняйте номер заявления и периодически уточняйте статус.</p>
              <a href="#documents">К списку документов <ArrowIcon /></a>
            </div>
          </div>
        </section>

        <section className="documents-section section-pad" id="documents">
          <div className="page-width documents-layout">
            <div className="documents-copy" data-reveal>
              <p className="eyebrow"><span className="eyebrow-dot" />ПОДГОТОВКА БЕЗ СУЕТЫ</p>
              <h2>Соберите свой<br /><em>комплект.</em></h2>
              <p className="documents-intro">
                Отмечайте готовые пункты, распечатайте список и сверьте его с требованиями вашего региона.
              </p>
              <div className="region-warning">
                <span className="warning-icon" aria-hidden="true">!</span>
                <div>
                  <strong>Единого списка для всех регионов нет</strong>
                  <p>Этот перечень — для самопроверки. Перед подачей запросите актуальный список и форму заявления в органе, который ведёт жилищный учёт.</p>
                </div>
              </div>
              <div className="mini-facts">
                <div><strong>14 лет</strong><span>с этого возраста обычно включают в список</span></div>
                <div><strong>23+</strong><span>право сохраняется до фактического получения жилья</span></div>
              </div>
            </div>
            <DocumentChecklist />
          </div>
        </section>

        <section className="eligibility-section section-pad">
          <div className="page-width eligibility-grid">
            <div className="eligibility-title" data-reveal>
              <p className="eyebrow eyebrow-dark">ПЕРЕД ОБРАЩЕНИЕМ</p>
              <h2>Проверьте<br />свою ситуацию</h2>
              <p>Право на жильё зависит от статуса и того, есть ли пригодное жильё.</p>
            </div>
            <div className="eligibility-points">
              <article data-reveal>
                <span className="eligibility-icon">A</span>
                <div><h3>Нет закреплённого жилья</h3><p>Уточните, не числится ли за вами помещение по социальному найму или в собственности.</p></div>
              </article>
              <article data-reveal>
                <span className="eligibility-icon">Б</span>
                <div><h3>Жить в нём невозможно</h3><p>Если жильё закреплено, могут иметь значение предусмотренные законом обстоятельства, из-за которых проживание в нём невозможно.</p></div>
              </article>
              <article data-reveal>
                <span className="eligibility-icon">В</span>
                <div><h3>Вы достигли нужного этапа</h3><p>В список включают с 14 лет. Заявление о предоставлении жилья обычно подают с 18 лет; конкретный момент зависит от закона и обстоятельств региона.</p></div>
              </article>
            </div>
          </div>
        </section>

        <section className="faq-section section-pad" id="faq">
          <div className="page-width faq-layout">
            <div className="faq-title" data-reveal>
              <p className="eyebrow eyebrow-dark">ОТВЕТЫ НА ВОПРОСЫ</p>
              <h2>Коротко<br />о важном</h2>
              <p>Если ситуация сложная, попросите письменное разъяснение у профильного органа.</p>
            </div>
            <div className="faq-list">
              {questions.map((item, index) => (
                <details className="faq-item" data-reveal key={item.question} open={index === 0}>
                  <summary><span>{item.question}</span><span className="faq-toggle" aria-hidden="true" /></summary>
                  <p>{item.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <RequestForm />

        <section className="source-section">
          <div className="page-width source-inner" data-reveal>
            <div className="source-icon" aria-hidden="true">
              <svg viewBox="0 0 32 32"><path d="M8 4h11l6 6v18H8zM19 4v7h6M12 17h9M12 22h9" /></svg>
            </div>
            <div className="source-copy">
              <p className="eyebrow eyebrow-dark">ПРАВОВАЯ ОСНОВА</p>
              <h2>Два документа — два уровня правил</h2>
              <div className="legal-explainer">
                <p><strong>Федеральный закон № 159-ФЗ</strong> закрепляет дополнительные гарантии детям-сиротам и людям из их числа — в образовании, медицинской помощи, труде и жилье. Статья 8 описывает право на жильё и условия его предоставления.</p>
                <p><strong>Постановление № 397</strong> устанавливает порядок включения в список на жильё: форму заявления, примерный перечень документов, способы подачи и основания решения. Решение о включении или отказе принимают не позднее 60 рабочих дней; при запросе уточнений срок приостанавливается. Это срок рассмотрения заявления, а не ожидания квартиры.</p>
              </div>
              <div className="source-links">
                <a href="https://www.consultant.ru/document/cons_doc_LAW_12778/" target="_blank" rel="noreferrer">Полный текст закона № 159-ФЗ <span aria-hidden="true">↗</span></a>
                <a href="https://www.consultant.ru/document/cons_doc_LAW_12778/785ff748eda8db09e9275dc8231632fa1a2d0062/" target="_blank" rel="noreferrer">Статья 8: право на жильё <span aria-hidden="true">↗</span></a>
                <a href="https://legalacts.ru/doc/postanovlenie-pravitelstva-rf-ot-04042019-n-397-o-formirovanii/" target="_blank" rel="noreferrer">Постановление Правительства № 397 <span aria-hidden="true">↗</span></a>
                <a href="https://www.consultant.ru/document/cons_doc_law_100/b6b3ad6cfdf02e6fab52356db00a28d96b2cb9e8/" target="_blank" rel="noreferrer">Закон о приватизации, статья 2 <span aria-hidden="true">↗</span></a>
              </div>
            </div>
            <p className="source-disclaimer">Информация на сайте дана для общего ознакомления и не является индивидуальной юридической консультацией.</p>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="page-width footer-inner">
          <a className="brand footer-brand" href="#top">
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 42 42"><path d="M6 19 21 7l15 12v16H6V19Z" /><path d="M17 35V23h9v12M11 20h20" /></svg>
            </span>
            <span className="brand-name">Дом По Праву<span>маршрут к жилью</span></span>
          </a>
          <span className="footer-caption">Понятная информация — чтобы сделать следующий шаг.</span>
          <HomeControls />
          <a className="back-to-top" href="#top">Наверх ↑</a>
        </div>
      </footer>
    </>
  );
}
