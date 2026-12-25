"use client";

import Image from "next/image";
import Link from "next/link";

const subjects = [
  {
    id: "programming",
    number: "01",
    title: "Программирование",
    category: "DIGITAL TECHNOLOGY",
    tutor: "Евгений Анатольевич",
    image: "/courses/programming.jpg",
    description:
      "Начни создавать сайты и цифровые проекты. Изучай HTML, работай с кодом и постепенно переходи к полноценной веб-разработке.",
    level: "Для начинающих",
    lessons: "2 вводных урока HTML",
    available: true,
    href: "/lessons/1",
    accent: "cyan",
  },
  {
    id: "ai-agents",
    number: "02",
    title: "ИИ-агенты с нуля",
    category: "ARTIFICIAL INTELLIGENCE",
    tutor: "Синтакс",
    image: "/courses/ai-agents.jpg",
    description:
      "Научись проектировать интеллектуальных агентов: задавать роль и цель, подключать инструменты, продумывать память и ограничения.",
    level: "Вводный курс",
    lessons: "4 практических урока",
    available: true,
    href: "/lessons/3",
    accent: "purple",
  },
  {
    id: "math",
    number: "03",
    title: "Математика",
    category: "MATHEMATICAL SCIENCE",
    tutor: "Людмила Алексеевна",
    image: "/courses/math.jpg",
    description:
      "Развивай математическое мышление с помощью наглядных объяснений, видеоуроков, упражнений и практических заданий.",
    level: "Начальный уровень",
    lessons: "3 видеоурока по дробям",
    available: true,
    href: "/lessons/7",
    accent: "blue",
  },
  {
    id: "physics",
    number: "04",
    title: "Физика",
    category: "SCIENCE & UNIVERSE",
    tutor: "Альберт Германович",
    image: "/courses/physics.jpg",
    description:
      "Исследуй движение, энергию, электричество, материю и фундаментальные законы природы.",
    level: "Скоро открытие",
    lessons: "Готовим программу",
    available: false,
    href: "/courses",
    accent: "gold",
  },
];

export default function Courses() {
  return (
    <main className="courses-page">
      <nav className="courses-nav">
        <Link href="/" className="courses-logo">
          <span>IQ</span>Academ
          <small>NEURO ACADEMY</small>
        </Link>

        <div className="courses-nav-links">
          <Link href="/">Главная</Link>
          <Link href="/courses" className="selected">
            Направления
          </Link>
          <Link href="/teachers">Тьюторы</Link>
          <Link href="/conference">Конференции</Link>
        </div>

        <Link href="/dashboard" className="courses-account">
          Личный кабинет ↗
        </Link>
      </nav>

      <header className="courses-header">
        <p className="courses-eyebrow">
          <span /> IQACADEMY · ОБРАЗОВАТЕЛЬНАЯ ВСЕЛЕННАЯ
        </p>

        <h1>
          Выбери свой
          <span> путь развития</span>
        </h1>

        <p className="courses-intro">
          Исследуй новые области знаний, занимайся с ИИ-тьюторами,
          выполняй практические задания и создавай собственные проекты.
        </p>

        <div className="courses-stats">
          <div>
            <strong>04</strong>
            <span>НАПРАВЛЕНИЯ</span>
          </div>
          <div>
            <strong>24/7</strong>
            <span>ДОСТУП К ОБУЧЕНИЮ</span>
          </div>
          <div>
            <strong>AI</strong>
            <span>ИНТЕЛЛЕКТУАЛЬНЫЕ ТЬЮТОРЫ</span>
          </div>
        </div>
      </header>

      <section className="courses-grid">
        {subjects.map((subject) => (
          <article
            key={subject.id}
            className={`course-card course-${subject.accent}`}
          >
            <div className="course-art">
              <Image
                src={subject.image}
                alt={subject.title}
                fill
                sizes="(max-width: 700px) 95vw, (max-width: 1100px) 45vw, 30vw"
                className="course-image"
              />

              <span className="course-number">{subject.number}</span>

              <span className="course-category">
                {subject.category}
              </span>

              {!subject.available && (
                <span className="course-soon">СКОРО</span>
              )}
            </div>

            <div className="course-content">
              <div className="course-title-row">
                <h2>{subject.title}</h2>
                <span className="course-arrow">
                  {subject.available ? "↗" : "⌛"}
                </span>
              </div>

              <div className="course-tutor">
                <span className="tutor-indicator" />
                ИИ-тьютор: <strong>{subject.tutor}</strong>
              </div>

              <p className="course-description">
                {subject.description}
              </p>

              <div className="course-details">
                <span>{subject.level}</span>
                <span>{subject.lessons}</span>
              </div>

              {subject.available ? (
                <Link href={subject.href} className="course-button">
                  Начать обучение <span>→</span>
                </Link>
              ) : (
                <button className="course-button disabled" disabled>
                  Программа готовится
                </button>
              )}
            </div>
          </article>
        ))}
      </section>

      <section className="courses-bottom">
        <div>
          <p className="courses-eyebrow">ТВОЯ ТРАЕКТОРИЯ РАЗВИТИЯ</p>
          <h2>Каждый большой проект начинается с первого шага.</h2>
          <p>
            Выбери направление, изучай материал и превращай знания
            в реальные навыки.
          </p>
        </div>

        <Link href="/register">
          Стать учеником IQAcadem ↗
        </Link>
      </section>

      <footer className="courses-footer">
        <Link href="/" className="courses-logo">
          <span>IQ</span>Academ
        </Link>
        <span>© IQAcadem · Академия знаний и технологий</span>
        <Link href="/teachers">Наши тьюторы</Link>
      </footer>

      <style jsx>{`
        .courses-page {
          min-height: 100vh;
          padding-bottom: 35px;
          color: #f2f7ff;
          background:
            radial-gradient(ellipse at 80% 0%, rgba(76, 80, 190, 0.17), transparent 38%),
            #050914;
          font-family: Inter, Arial, sans-serif;
        }

        .courses-nav {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 22px;
          max-width: 1500px;
          margin: auto;
          padding: 22px 5vw;
          border-bottom: 1px solid rgba(151, 190, 255, 0.12);
        }

        .courses-logo {
          color: #f7fbff;
          font-size: 24px;
          font-weight: 900;
          letter-spacing: -1.5px;
          text-decoration: none;
          white-space: nowrap;
        }

        .courses-logo span {
          color: #61e9ff;
          text-shadow: 0 0 20px rgba(97, 233, 255, 0.5);
        }

        .courses-logo small {
          display: block;
          margin-top: 2px;
          color: #71859f;
          font-size: 8px;
          letter-spacing: 3px;
        }

        .courses-nav-links {
          display: flex;
          align-items: center;
          gap: 25px;
        }

        .courses-nav-links a,
        .courses-footer a:last-child {
          color: #9aacc4;
          font-size: 12px;
          text-decoration: none;
          transition: color 0.2s ease;
        }

        .courses-nav-links a:hover,
        .courses-nav-links a.selected {
          color: #61e9ff;
        }

        .courses-account {
          padding: 11px 16px;
          border: 1px solid rgba(97, 233, 255, 0.4);
          border-radius: 11px;
          color: #dffaff;
          background: rgba(35, 118, 160, 0.18);
          font-size: 11px;
          font-weight: 800;
          text-decoration: none;
        }

        .courses-header {
          max-width: 1000px;
          margin: auto;
          padding: 80px 5vw 55px;
          text-align: center;
        }

        .courses-eyebrow {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          color: #61e9ff;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .courses-eyebrow span {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #61e9ff;
          box-shadow: 0 0 12px #61e9ff;
        }

        .courses-header h1 {
          margin-top: 22px;
          color: #f4f8ff;
          font-size: clamp(39px, 6vw, 65px);
          font-weight: 900;
          letter-spacing: -2.8px;
          line-height: 1.08;
        }

        .courses-header h1 span {
          display: block;
          color: #61e9ff;
          text-shadow: 0 0 35px rgba(97, 233, 255, 0.22);
        }

        .courses-intro {
          max-width: 650px;
          margin: 22px auto 0;
          color: #9aacc4;
          font-size: 14px;
          line-height: 1.9;
        }

        .courses-stats {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 50px;
          margin-top: 38px;
        }

        .courses-stats div {
          display: grid;
          gap: 6px;
        }

        .courses-stats strong {
          color: #e8faff;
          font-size: 22px;
        }

        .courses-stats span {
          color: #71839d;
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 1.4px;
        }

        .courses-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 24px;
          max-width: 1250px;
          margin: auto;
          padding: 0 5vw;
        }

        .course-card {
          overflow: hidden;
          border: 1px solid rgba(129, 173, 220, 0.17);
          border-radius: 20px;
          background: linear-gradient(145deg, rgba(17, 31, 55, 0.92), rgba(8, 15, 30, 0.96));
          box-shadow: 0 15px 45px rgba(0, 0, 0, 0.2);
          transition: transform 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease;
        }

        .course-card:hover {
          transform: translateY(-6px);
          border-color: rgba(97, 233, 255, 0.55);
          box-shadow: 0 20px 55px rgba(15, 155, 210, 0.13);
        }

        .course-art {
          position: relative;
          width: 100%;
          aspect-ratio: 3 / 2;
          overflow: hidden;
          background:
            radial-gradient(circle at 50% 50%, rgba(46, 105, 170, 0.2), transparent 60%),
            #071225;
          border-bottom: 1px solid rgba(97, 233, 255, 0.15);
        }

        .course-image {
          object-fit: contain;
          padding: 8px;
          transition: transform 0.6s ease;
        }

        .course-card:hover .course-image {
          transform: scale(1.035);
        }

        .course-number,
        .course-category,
        .course-soon {
          position: absolute;
          z-index: 2;
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 7px;
          color: #f0f8ff;
          background: rgba(5, 12, 25, 0.78);
          backdrop-filter: blur(10px);
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .course-number {
          top: 14px;
          left: 14px;
          padding: 7px 9px;
        }

        .course-category {
          bottom: 14px;
          left: 14px;
          padding: 7px 9px;
          color: #a7edff;
        }

        .course-soon {
          top: 14px;
          right: 14px;
          padding: 7px 9px;
          color: #ffe3a3;
        }

        .course-content {
          padding: 23px;
        }

        .course-title-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .course-title-row h2 {
          color: #f2f7ff;
          font-size: clamp(19px, 2.3vw, 25px);
          font-weight: 900;
          letter-spacing: -0.6px;
        }

        .course-arrow {
          color: #61e9ff;
          font-size: 22px;
        }

        .course-tutor {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: 12px;
          color: #91a5c0;
          font-size: 11px;
        }

        .course-tutor strong {
          color: #d9eaff;
        }

        .tutor-indicator {
          width: 6px;
          height: 6px;
          margin-right: 3px;
          border-radius: 50%;
          background: #70e9c2;
          box-shadow: 0 0 9px #70e9c2;
        }

        .course-description {
          min-height: 75px;
          margin-top: 17px;
          color: #a2b1c7;
          font-size: 12px;
          line-height: 1.8;
        }

        .course-details {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 18px;
        }

        .course-details span {
          padding: 7px 10px;
          border: 1px solid rgba(136, 173, 218, 0.16);
          border-radius: 7px;
          color: #b7c8df;
          background: rgba(112, 145, 190, 0.08);
          font-size: 9px;
        }

        .course-button {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          margin-top: 22px;
          padding: 14px 16px;
          border: 1px solid rgba(97, 233, 255, 0.4);
          border-radius: 11px;
          color: #04111c;
          background: linear-gradient(105deg, #74edff, #9aa9ff);
          font-size: 11px;
          font-weight: 900;
          text-decoration: none;
          cursor: pointer;
          transition: 0.25s ease;
        }

        .course-button:hover:not(.disabled) {
          box-shadow: 0 0 24px rgba(97, 233, 255, 0.25);
          transform: translateY(-2px);
        }

        .course-button span {
          font-size: 17px;
        }

        .course-button.disabled {
          justify-content: center;
          border-color: rgba(150, 170, 200, 0.15);
          color: #8797ae;
          background: rgba(100, 120, 150, 0.12);
          cursor: not-allowed;
        }

        .courses-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
          max-width: 1150px;
          margin: 75px auto 55px;
          padding: 35px;
          border: 1px solid rgba(97, 233, 255, 0.22);
          border-radius: 20px;
          background: linear-gradient(110deg, rgba(13, 32, 57, 0.95), rgba(24, 22, 53, 0.9));
        }

        .courses-bottom .courses-eyebrow {
          justify-content: flex-start;
        }

        .courses-bottom h2 {
          max-width: 600px;
          margin: 12px 0;
          color: #f2f7ff;
          font-size: 27px;
          letter-spacing: -0.7px;
        }

        .courses-bottom p:last-child {
          color: #9aacc4;
          font-size: 12px;
          line-height: 1.7;
        }

        .courses-bottom > a {
          flex-shrink: 0;
          padding: 14px 18px;
          border-radius: 10px;
          color: #071321;
          background: #61e9ff;
          font-size: 11px;
          font-weight: 900;
          text-decoration: none;
        }

        .courses-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 18px;
          padding: 25px 5vw;
          border-top: 1px solid rgba(151, 190, 255, 0.12);
          color: #71839d;
          font-size: 10px;
        }

        .courses-footer .courses-logo {
          font-size: 19px;
        }

        @media (max-width: 800px) {
          .courses-nav {
            flex-wrap: wrap;
          }
          .courses-nav-links {
            order: 3;
            width: 100%;
            justify-content: space-between;
            gap: 10px;
          }
          .courses-nav-links a {
            font-size: 10px;
          }
          .courses-header {
            padding-top: 55px;
          }
          .courses-grid {
            gap: 15px;
          }
          .course-content {
            padding: 16px;
          }
          .course-description {
            min-height: 105px;
          }
          .courses-bottom {
            margin-right: 5vw;
            margin-left: 5vw;
          }
        }

        @media (max-width: 560px) {
          .courses-grid {
            grid-template-columns: 1fr;
          }
          .courses-stats {
            gap: 24px;
          }
          .courses-bottom {
            align-items: flex-start;
            flex-direction: column;
            padding: 25px;
          }
          .courses-bottom h2 {
            font-size: 23px;
          }
          .course-description {
            min-height: 0;
          }
          .courses-footer {
            flex-direction: column;
            align-items: flex-start;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .courses-page *,
          .courses-page *::before,
          .courses-page *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </main>
  );
}
