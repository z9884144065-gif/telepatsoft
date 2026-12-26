
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { supabase } from "./lib/supabase";

const slides = [
  {
    id: "programming",
    eyebrow: "СОЗДАВАЙ СВОИ ЦИФРОВЫЕ МИРЫ",
    title: "Программирование",
    accent: "От первой строки до собственного проекта",
    description:
      "Изучай основы веб-разработки, пиши код в интерактивном редакторе и сразу наблюдай результат своей работы.",
    image: "/courses/programming.jpg",
    tutor: "Евгений Анатольевич",
    lessons: "2 вводных урока HTML",
    href: "/lessons/1",
    number: "01",
  },
  {
    id: "ai-agents",
    eyebrow: "СОЗДАВАЙ ИНТЕЛЛЕКТУАЛЬНЫЕ СИСТЕМЫ",
    title: "ИИ-агенты",
    accent: "Научи искусственный интеллект действовать",
    description:
      "Разберись в ролях, целях, инструментах, памяти и ограничениях ИИ-агентов. Создай основу собственного интеллектуального помощника.",
    image: "/courses/ai-agents.jpg",
    tutor: "Синтакс",
    lessons: "4 практических урока",
    href: "/lessons/3",
    number: "02",
  },
  {
    id: "math",
    eyebrow: "ОТКРОЙ ЯЗЫК ЧИСЕЛ И ФОРМУЛ",
    title: "Математика",
    accent: "Понимай, рассуждай, находи решения",
    description:
      "Изучай математику через наглядные объяснения, интерактивные упражнения и практические задачи.",
    image: "/courses/math.jpg",
    tutor: "Людмила Алексеевна",
    lessons: "3 видеоурока по дробям",
    href: "/lessons/7",
    number: "03",
  },
  {
    id: "physics",
    eyebrow: "ИССЛЕДУЙ ЗАКОНЫ ВСЕЛЕННОЙ",
    title: "Физика",
    accent: "Познавай мир через эксперименты",
    description:
      "Познакомься с законами движения, энергией, материей и фундаментальными явлениями окружающего мира.",
    image: "/courses/physics.jpg",
    tutor: "Альберт Германович",
    lessons: "Подготовка направления",
    href: "/courses",
    number: "04",
  },
];

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    let mounted = true;

    const checkUser = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (mounted) {
          setUser(session?.user || null);
          setLoading(false);
        }
      } catch (error) {
        console.error("Не удалось проверить сессию:", error);
        if (mounted) setLoading(false);
      }
    };

    checkUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) setUser(session?.user || null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (paused) return;

    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, 7500);

    return () => window.clearInterval(timer);
  }, [paused]);

  const current = slides[activeSlide];

  const goToSlide = (index: number) => {
    setActiveSlide((index + slides.length) % slides.length);
  };

  return (
    <main className="iq-home">
      <nav className="iq-nav">
        <Link href="/" className="iq-logo">
          <span>IQ</span>Academ
          <small>NEURO ACADEMY</small>
        </Link>

        <div className="iq-nav-links">
          <Link href="/courses">Направления</Link>
          <Link href="/teachers">Тьюторы</Link>
          <Link href="/conference">Конференции</Link>
          {user && <Link href="/dashboard">Кабинет</Link>}
        </div>

        <div className="iq-nav-actions">
          {!loading &&
            (user ? (
              <Link href="/dashboard" className="iq-nav-button">
                Личный кабинет
              </Link>
            ) : (
              <>
                <Link href="/login" className="iq-login">
                  Войти
                </Link>
                <Link href="/register" className="iq-nav-button">
                  Начать обучение
                </Link>
              </>
            ))}
        </div>
      </nav>

      <section
        className="iq-hero"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="iq-hero-grid" />

        <div className="iq-hero-copy">
          <div className="iq-overline">
            <span className="iq-live-dot" />
            ОБРАЗОВАНИЕ НОВОГО ПОКОЛЕНИЯ
          </div>

          <div className="iq-slide-number">
            НАПРАВЛЕНИЕ {current.number} / 04
          </div>

          <div className="iq-copy-transition" key={current.id}>
            <p className="iq-eyebrow">{current.eyebrow}</p>

            <h1>
              {current.title}
              <span>{current.accent}</span>
            </h1>

            <p className="iq-description">{current.description}</p>

            <div className="iq-slide-meta">
              <div>
                <span>ВАШ ИИ-ТЬЮТОР</span>
                <strong>{current.tutor}</strong>
              </div>

              <div>
                <span>В ПРОГРАММЕ</span>
                <strong>{current.lessons}</strong>
              </div>
            </div>

            <div className="iq-hero-buttons">
              <Link href={current.href} className="iq-primary-button">
                Исследовать направление
                <span>↗</span>
              </Link>

              <Link href="/courses" className="iq-secondary-button">
                Все курсы
              </Link>
            </div>
          </div>

          <div className="iq-slide-controls">
            <button
              type="button"
              onClick={() => goToSlide(activeSlide - 1)}
              aria-label="Предыдущий слайд"
            >
              ←
            </button>

            <div className="iq-slide-dots">
              {slides.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  aria-label={`Открыть слайд ${index + 1}`}
                  aria-current={activeSlide === index ? "true" : undefined}
                  className={activeSlide === index ? "active" : ""}
                  onClick={() => goToSlide(index)}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => goToSlide(activeSlide + 1)}
              aria-label="Следующий слайд"
            >
              →
            </button>

            <button
              type="button"
              className="iq-pause"
              onClick={() => setPaused((value) => !value)}
              aria-label={paused ? "Продолжить слайды" : "Остановить слайды"}
            >
              {paused ? "▶" : "Ⅱ"}
            </button>
          </div>
        </div>

        <div className="iq-hero-visual">
          <div className="iq-orbit iq-orbit-one" />
          <div className="iq-orbit iq-orbit-two" />

          <div className="iq-image-frame">
            {slides.map((slide, index) => (
              <div
                key={slide.id}
                className={`iq-slide-image ${
                  activeSlide === index ? "visible" : ""
                }`}
                aria-hidden={activeSlide !== index}
              >
                <Image
                  src={slide.image}
                  alt={slide.title}
                  fill
                  priority={index === 0}
                  sizes="(max-width: 900px) 90vw, 52vw"
                  className="iq-course-image"
                />
              </div>
            ))}
          </div>

          <div className="iq-floating-card iq-card-top">
            <span className="iq-card-icon">✦</span>
            <div>
              <small>IQACADEMY</small>
              <strong>Учись. Создавай. Развивайся.</strong>
            </div>
          </div>

          <div className="iq-floating-card iq-card-bottom">
            <span className="iq-card-pulse" />
            <div>
              <small>ИНТЕРАКТИВНОЕ ОБУЧЕНИЕ</small>
              <strong>Теория + практика + ИИ</strong>
            </div>
          </div>
        </div>

        <div className="iq-hero-bottom">
          <span>01 — ОБУЧЕНИЕ</span>
          <span>02 — ПРАКТИКА</span>
          <span>03 — СОЗДАНИЕ ПРОЕКТОВ</span>
          <span className="iq-scroll-label">ПРОКРУТИТЕ ВНИЗ ↓</span>
        </div>
      </section>

      <section className="iq-directions">
        <div className="iq-section-heading">
          <div>
            <p className="iq-eyebrow">ТВОЯ СЛЕДУЮЩАЯ СТУПЕНЬ</p>
            <h2>
              Выбери свой <span>мир знаний</span>
            </h2>
          </div>

          <Link href="/courses" className="iq-all-courses">
            Все направления ↗
          </Link>
        </div>

        <div className="iq-direction-grid">
          {slides.map((slide, index) => (
            <Link
              href={slide.href}
              key={slide.id}
              className="iq-direction-card"
              onMouseEnter={() => setActiveSlide(index)}
            >
              <div className="iq-direction-image">
                <Image
                  src={slide.image}
                  alt={slide.title}
                  fill
                  sizes="(max-width: 700px) 90vw, 25vw"
                  className="iq-course-image"
                />
                <span className="iq-direction-number">{slide.number}</span>
              </div>

              <div className="iq-direction-info">
                <div>
                  <h3>{slide.title}</h3>
                  <p>{slide.tutor}</p>
                </div>
                <span className="iq-direction-arrow">↗</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="iq-final-banner">
        <div>
          <p className="iq-eyebrow">
            IQACADEMY · ТВОЁ БУДУЩЕЕ НАЧИНАЕТСЯ ЗДЕСЬ
          </p>
          <h2>Знания превращаются в возможности.</h2>
          <p>
            Осваивай новые навыки, тренируйся и создавай собственные проекты.
          </p>
        </div>

        <Link href={user ? "/dashboard" : "/register"}>
          {user ? "Продолжить обучение" : "Начать бесплатно"} ↗
        </Link>
      </section>

      <footer className="iq-footer">
        <Link href="/" className="iq-logo">
          <span>IQ</span>Academ
        </Link>

        <p>© IQAcadem. Академия знаний и технологий.</p>

        <Link href="/courses">Образовательные направления</Link>
      </footer>

      <style jsx>{`
        .iq-home {
          --cyan: #087eaa;
          --purple: #6842c2;
          --page: #f3f6fb;
          --surface: rgba(255, 255, 255, 0.9);
          --surface-solid: #ffffff;
          --text: #172033;
          --muted: #526176;
          --subtle: #718096;
          --border: #dce5ef;
          --hero-glow: rgba(0, 150, 190, 0.08);

          min-height: 100vh;
          overflow: hidden;
          color: var(--text);
          background:
            radial-gradient(
              ellipse at 80% 10%,
              rgba(52, 89, 190, 0.08),
              transparent 38%
            ),
            radial-gradient(
              ellipse at 10% 55%,
              rgba(0, 208, 230, 0.06),
              transparent 35%
            ),
            var(--page);
          font-family: Inter, Arial, sans-serif;
          transition: background 0.25s ease, color 0.25s ease;
        }

        :global(html.dark) .iq-home {
          --cyan: #61e9ff;
          --purple: #a78bfa;
          --page: #050914;
          --surface: rgba(13, 24, 44, 0.78);
          --surface-solid: #0b1425;
          --text: #f3f7ff;
          --muted: #aab8ce;
          --subtle: #71859f;
          --border: rgba(151, 190, 255, 0.16);
          --hero-glow: rgba(0, 208, 230, 0.08);
        }

        .iq-nav {
          position: relative;
          z-index: 20;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          max-width: 1500px;
          margin: auto;
          padding: 22px 5vw;
          border-bottom: 1px solid var(--border);
        }

        .iq-logo {
          color: var(--text);
          font-size: 25px;
          font-weight: 900;
          letter-spacing: -1.5px;
          text-decoration: none;
          white-space: nowrap;
        }

        .iq-logo span {
          color: var(--cyan);
          text-shadow: 0 0 18px rgba(0, 190, 220, 0.25);
        }

        .iq-logo small {
          display: block;
          margin-top: 2px;
          color: var(--subtle);
          font-size: 8px;
          font-weight: 700;
          letter-spacing: 3px;
        }

        .iq-nav-links,
        .iq-nav-actions {
          display: flex;
          align-items: center;
          gap: 26px;
        }

        .iq-nav-links a,
        .iq-login {
          color: var(--muted);
          font-size: 13px;
          text-decoration: none;
          transition: color 0.25s ease;
        }

        .iq-nav-links a:hover,
        .iq-login:hover {
          color: var(--cyan);
        }

        .iq-nav-button {
          padding: 12px 19px;
          border: 1px solid var(--cyan);
          border-radius: 12px;
          color: #ffffff;
          background: linear-gradient(
            120deg,
            #087eaa,
            #6842c2
          );
          box-shadow: 0 0 20px rgba(30, 150, 210, 0.13);
          font-size: 12px;
          font-weight: 800;
          text-decoration: none;
          transition: 0.25s ease;
        }

        .iq-nav-button:hover,
        .iq-primary-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 0 28px rgba(30, 170, 220, 0.3);
        }

        .iq-hero {
          position: relative;
          display: grid;
          grid-template-columns: minmax(0, 0.94fr) minmax(0, 1.06fr);
          align-items: center;
          gap: 30px;
          max-width: 1500px;
          min-height: 690px;
          margin: auto;
          padding: 70px 5vw 90px;
        }

        .iq-hero-grid {
          position: absolute;
          inset: 0;
          pointer-events: none;
          opacity: 0.25;
          background-image:
            linear-gradient(rgba(99, 185, 255, 0.08) 1px, transparent 1px),
            linear-gradient(90deg, rgba(99, 185, 255, 0.08) 1px, transparent 1px);
          background-size: 58px 58px;
          mask-image: linear-gradient(to bottom, black, transparent 90%);
        }

        .iq-hero-copy {
          position: relative;
          z-index: 3;
          max-width: 650px;
        }

        .iq-overline,
        .iq-eyebrow {
          color: var(--cyan);
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 2.5px;
        }

        .iq-overline {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 35px;
        }

        .iq-live-dot,
        .iq-card-pulse {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #64cfa5;
          box-shadow: 0 0 15px #64cfa5;
          animation: pulse 2s infinite;
        }

        .iq-slide-number {
          margin-bottom: 18px;
          color: var(--subtle);
          font-family: monospace;
          font-size: 11px;
          letter-spacing: 2px;
        }

        .iq-copy-transition {
          animation: copyIn 0.8s ease both;
        }

        .iq-copy-transition h1 {
          margin: 15px 0 22px;
          color: var(--text);
          font-size: clamp(42px, 5vw, 72px);
          font-weight: 900;
          letter-spacing: -3px;
          line-height: 1.03;
        }

        .iq-copy-transition h1 span {
          display: block;
          max-width: 620px;
          margin-top: 17px;
          color: var(--muted);
          font-size: clamp(19px, 2.1vw, 27px);
          font-weight: 500;
          letter-spacing: -0.5px;
          line-height: 1.35;
        }

        .iq-description {
          max-width: 540px;
          color: var(--muted);
          font-size: 15px;
          line-height: 1.9;
        }

        .iq-slide-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 36px;
          margin-top: 30px;
        }

        .iq-slide-meta div {
          display: grid;
          gap: 7px;
        }

        .iq-slide-meta span {
          color: var(--subtle);
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .iq-slide-meta strong {
          color: var(--text);
          font-size: 13px;
        }

        .iq-hero-buttons {
          display: flex;
          flex-wrap: wrap;
          gap: 13px;
          margin-top: 34px;
        }

        .iq-primary-button,
        .iq-secondary-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 18px;
          min-height: 52px;
          padding: 0 22px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 800;
          text-decoration: none;
          transition: 0.25s ease;
        }

        .iq-primary-button {
          color: #071321;
          background: linear-gradient(110deg, #76eaff, #9b9cff);
          box-shadow: 0 8px 35px rgba(70, 190, 255, 0.2);
        }

        .iq-primary-button span {
          font-size: 18px;
        }

        .iq-secondary-button {
          border: 1px solid var(--border);
          color: var(--text);
          background: var(--surface);
        }

        .iq-secondary-button:hover {
          border-color: var(--cyan);
          color: var(--cyan);
        }

        .iq-slide-controls {
          display: flex;
          align-items: center;
          gap: 13px;
          margin-top: 48px;
        }

        .iq-slide-controls > button {
          display: grid;
          width: 36px;
          height: 36px;
          place-items: center;
          border: 1px solid var(--border);
          border-radius: 50%;
          color: var(--text);
          background: var(--surface);
          cursor: pointer;
          transition: 0.2s ease;
        }

        .iq-slide-controls > button:hover {
          border-color: var(--cyan);
          color: var(--cyan);
        }

        .iq-slide-dots {
          display: flex;
          gap: 7px;
        }

        .iq-slide-dots button {
          width: 18px;
          height: 4px;
          padding: 0;
          border: 0;
          border-radius: 5px;
          background: var(--subtle);
          cursor: pointer;
          transition: 0.3s ease;
        }

        .iq-slide-dots button.active {
          width: 38px;
          background: var(--cyan);
          box-shadow: 0 0 12px rgba(97, 233, 255, 0.4);
        }

        .iq-slide-controls > .iq-pause {
          margin-left: 6px;
          font-size: 11px;
        }

        .iq-hero-visual {
          position: relative;
          display: grid;
          min-width: 0;
          min-height: 460px;
          place-items: center;
          perspective: 1000px;
        }

        .iq-image-frame {
          position: relative;
          z-index: 2;
          width: min(100%, 660px);
          aspect-ratio: 3 / 2;
          overflow: hidden;
          border: 1px solid var(--border);
          border-radius: 26px;
          background: var(--surface-solid);
          box-shadow:
            0 30px 90px rgba(0, 0, 0, 0.12),
            0 0 55px var(--hero-glow);
          transform: rotateY(-5deg) rotateX(2deg);
          animation: imageFloat 7s ease-in-out infinite;
        }

        .iq-slide-image {
          position: absolute;
          inset: 0;
          opacity: 0;
          transform: scale(1.045);
          transition:
            opacity 1.25s ease,
            transform 7.5s ease;
        }

        .iq-slide-image.visible {
          opacity: 1;
          transform: scale(1);
        }

        .iq-course-image {
          object-fit: contain;
          padding: 10px;
        }

        .iq-orbit {
          position: absolute;
          border: 1px solid var(--border);
          border-radius: 50%;
          pointer-events: none;
        }

        .iq-orbit-one {
          width: 115%;
          aspect-ratio: 1;
          animation: orbit 32s linear infinite;
        }

        .iq-orbit-two {
          width: 135%;
          aspect-ratio: 1;
          border-color: rgba(159, 122, 255, 0.2);
          animation: orbit 45s linear infinite reverse;
        }

        .iq-floating-card {
          position: absolute;
          z-index: 4;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 13px 17px;
          border: 1px solid var(--border);
          border-radius: 14px;
          color: var(--text);
          background: var(--surface-solid);
          box-shadow: var(--card-shadow, 0 15px 45px rgba(0, 0, 0, 0.12));
          backdrop-filter: blur(15px);
          animation: cardFloat 5s ease-in-out infinite;
        }

        .iq-floating-card small,
        .iq-floating-card strong {
          display: block;
        }

        .iq-floating-card small {
          margin-bottom: 5px;
          color: var(--subtle);
          font-size: 8px;
          letter-spacing: 1px;
        }

        .iq-floating-card strong {
          color: var(--text);
          font-size: 11px;
        }

        .iq-card-top {
          top: 5%;
          left: -3%;
        }

        .iq-card-bottom {
          right: -2%;
          bottom: 5%;
          animation-delay: -2.5s;
        }

        .iq-card-icon {
          color: var(--cyan);
          font-size: 26px;
        }

        .iq-hero-bottom {
          position: absolute;
          right: 5vw;
          bottom: 25px;
          left: 5vw;
          display: flex;
          align-items: center;
          gap: 25px;
          color: var(--subtle);
          font-family: monospace;
          font-size: 9px;
          letter-spacing: 1.2px;
        }

        .iq-scroll-label {
          margin-left: auto;
          color: var(--muted);
        }

        .iq-directions {
          max-width: 1500px;
          margin: auto;
          padding: 95px 5vw 110px;
        }

        .iq-section-heading {
          display: flex;
          align-items: end;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 35px;
        }

        .iq-section-heading h2 {
          margin-top: 12px;
          color: var(--text);
          font-size: clamp(30px, 4vw, 47px);
          letter-spacing: -1.8px;
        }

        .iq-section-heading h2 span {
          color: var(--cyan);
        }

        .iq-all-courses {
          color: var(--cyan);
          font-size: 12px;
          font-weight: 800;
          text-decoration: none;
        }

        .iq-direction-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 18px;
        }

        .iq-direction-card {
          overflow: hidden;
          border: 1px solid var(--border);
          border-radius: 18px;
          color: var(--text);
          background: var(--surface);
          text-decoration: none;
          box-shadow: 0 5px 25px rgba(30, 50, 80, 0.04);
          transition: 0.35s ease;
        }

        .iq-direction-card:hover {
          border-color: var(--cyan);
          box-shadow: 0 15px 40px var(--hero-glow);
          transform: translateY(-7px);
        }

        .iq-direction-image {
          position: relative;
          aspect-ratio: 3 / 2;
          overflow: hidden;
          background: var(--surface-solid);
        }

        .iq-direction-image :global(img) {
          transition: transform 0.7s ease;
        }

        .iq-direction-card:hover .iq-direction-image :global(img) {
          transform: scale(1.06);
        }

        .iq-direction-number {
          position: absolute;
          top: 12px;
          left: 12px;
          z-index: 2;
          padding: 6px 9px;
          border: 1px solid rgba(255, 255, 255, 0.3);
          border-radius: 7px;
          color: white;
          background: rgba(5, 12, 25, 0.72);
          font-family: monospace;
          font-size: 10px;
        }

        .iq-direction-info {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 17px;
        }

        .iq-direction-info h3 {
          color: var(--text);
          font-size: 16px;
        }

        .iq-direction-info p {
          margin-top: 6px;
          color: var(--muted);
          font-size: 11px;
        }

        .iq-direction-arrow {
          color: var(--cyan);
          font-size: 21px;
        }

        .iq-final-banner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
          max-width: 1400px;
          margin: 0 auto 70px;
          padding: 40px;
          border: 1px solid var(--border);
          border-radius: 24px;
          color: var(--text);
          background:
            radial-gradient(
              circle at 90% 30%,
              rgba(105, 88, 220, 0.12),
              transparent 40%
            ),
            var(--surface);
          box-shadow: 0 10px 40px rgba(30, 50, 80, 0.05);
        }

        .iq-final-banner h2 {
          margin: 12px 0;
          color: var(--text);
          font-size: clamp(24px, 3vw, 36px);
        }

        .iq-final-banner > div > p:last-child {
          color: var(--muted);
          font-size: 13px;
        }

        .iq-final-banner > a {
          flex-shrink: 0;
          padding: 15px 20px;
          border-radius: 12px;
          color: #071321;
          background: var(--cyan);
          font-size: 12px;
          font-weight: 900;
          text-decoration: none;
          transition: 0.2s ease;
        }

        .iq-final-banner > a:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px var(--hero-glow);
        }

        .iq-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          padding: 28px 5vw;
          border-top: 1px solid var(--border);
          color: var(--muted);
          font-size: 11px;
        }

        .iq-footer .iq-logo {
          font-size: 19px;
        }

        .iq-footer a:last-child {
          color: var(--muted);
          text-decoration: none;
        }

        .iq-footer a:last-child:hover {
          color: var(--cyan);
        }

        @keyframes copyIn {
          from {
            opacity: 0;
            transform: translateY(15px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes imageFloat {
          0%, 100% {
            transform: rotateY(-5deg) rotateX(2deg) translateY(0);
          }
          50% {
            transform: rotateY(-2deg) rotateX(1deg) translateY(-9px);
          }
        }

        @keyframes cardFloat {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-9px);
          }
        }

        @keyframes orbit {
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.4;
          }
        }

        @media (max-width: 1050px) {
          .iq-hero {
            grid-template-columns: 1fr 1fr;
            gap: 10px;
          }

          .iq-direction-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .iq-card-top {
            left: 0;
          }

          .iq-card-bottom {
            right: 0;
          }
        }

        @media (max-width: 760px) {
          .iq-nav {
            flex-wrap: wrap;
            padding: 17px 5vw;
          }

          .iq-nav-links {
            order: 3;
            width: 100%;
            justify-content: space-between;
            gap: 10px;
          }

          .iq-nav-links a {
            font-size: 11px;
          }

          .iq-nav-actions {
            gap: 12px;
          }

          .iq-nav-button {
            padding: 10px 12px;
            font-size: 10px;
          }

          .iq-hero {
            grid-template-columns: 1fr;
            gap: 30px;
            padding-top: 45px;
            padding-bottom: 95px;
          }

          .iq-overline {
            margin-bottom: 24px;
          }

          .iq-copy-transition h1 {
            font-size: clamp(39px, 11vw, 58px);
          }

          .iq-hero-visual {
            min-height: auto;
            padding: 20px 0 35px;
          }

          .iq-image-frame {
            width: 100%;
            transform: none;
          }

          .iq-orbit {
            width: 115%;
          }

          .iq-floating-card {
            padding: 10px 12px;
          }

          .iq-card-top {
            top: 0;
            left: -5px;
          }

          .iq-card-bottom {
            right: -5px;
            bottom: 0;
          }

          .iq-floating-card strong {
            font-size: 9px;
          }

          .iq-hero-bottom {
            flex-wrap: wrap;
            gap: 9px 16px;
            bottom: 22px;
            font-size: 8px;
          }

          .iq-scroll-label {
            display: none;
          }

          .iq-directions {
            padding-top: 65px;
            padding-bottom: 70px;
          }

          .iq-section-heading {
            align-items: start;
            flex-direction: column;
          }

          .iq-direction-grid {
            grid-template-columns: 1fr 1fr;
            gap: 12px;
          }

          .iq-direction-info {
            padding: 12px;
          }

          .iq-direction-info h3 {
            font-size: 13px;
          }

          .iq-direction-info p {
            font-size: 9px;
          }

          .iq-final-banner {
            flex-direction: column;
            align-items: start;
            margin: 0 5vw 45px;
            padding: 25px;
          }

          .iq-footer {
            flex-wrap: wrap;
          }
        }

        @media (max-width: 420px) {
          .iq-nav-links {
            flex-wrap: wrap;
            justify-content: flex-start;
          }

          .iq-direction-grid {
            grid-template-columns: 1fr;
          }

          .iq-slide-meta {
            gap: 20px;
          }

          .iq-hero-buttons {
            flex-direction: column;
          }

          .iq-primary-button,
          .iq-secondary-button {
            width: 100%;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .iq-home *,
          .iq-home *::before,
          .iq-home *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </main>
  );
}
