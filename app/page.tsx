
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "./lib/supabase";

const slides = [
  {
    id: "programming",
    number: "01",
    title: "Программирование",
    eyebrow: "СОЗДАВАЙ ЦИФРОВЫЕ МИРЫ",
    accent: "От первой идеи до собственного сайта",
    description:
      "Нажимай клавиши, создавай код и наблюдай, как рождается настоящий цифровой проект.",
    tutor: "Евгений Анатольевич",
    lessons: "Практика HTML и веб-разработки",
    href: "/lessons/1",
  },
  {
    id: "ai-agents",
    number: "02",
    title: "ИИ-агенты",
    eyebrow: "СОЗДАВАЙ ИНТЕЛЛЕКТУАЛЬНЫЕ СИСТЕМЫ",
    accent: "Научи искусственный интеллект действовать",
    description:
      "Создавай помощников, настраивай их поведение, инструменты, память и возможности.",
    tutor: "Синтакс",
    lessons: "Практика создания ИИ-агентов",
    href: "/lessons/3",
  },
  {
    id: "math",
    number: "03",
    title: "Математика",
    eyebrow: "ОТКРОЙ ЯЗЫК ЧИСЕЛ И ФОРМУЛ",
    accent: "Понимай, рассуждай, находи решения",
    description:
      "Изучай формулы, дроби и геометрию через наглядные примеры и реальные задачи.",
    tutor: "Людмила Алексеевна",
    lessons: "Математика с практикой",
    href: "/lessons/7",
  },
  {
    id: "physics",
    number: "04",
    title: "Физика",
    eyebrow: "ИССЛЕДУЙ ЗАКОНЫ ВСЕЛЕННОЙ",
    accent: "Познавай мир через эксперименты",
    description:
      "Исследуй движение, энергию, электричество и явления окружающего мира.",
    tutor: "Альберт Германович",
    lessons: "Эксперименты и исследования",
    href: "/courses",
  },
];

const sourceCode = `const academy = {
  name: "IQAcadem",
  mission: "Учись. Создавай. Развивайся.",
  features: [
    "Интерактивные уроки",
    "Искусственный интеллект",
    "Практические проекты"
  ]
};

function createFuture() {
  return "Твоё будущее начинается здесь!";
}`;

const keys = [
  "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P",
  "A", "S", "D", "F", "G", "H", "J", "K", "L",
  "Z", "X", "C", "V", "B", "N", "M",
  "<", "/", ">", "{", "}", "=", "(", ")",
];
export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeSlide, setActiveSlide] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function checkUser() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (mounted) {
          setUser(session?.user || null);
          setLoading(false);
        }
      } catch (error) {
        console.error("Ошибка проверки сессии:", error);
        if (mounted) setLoading(false);
      }
    }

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
      setElapsed((value) => (value + 100) % 60000);
    }, 100);

    return () => window.clearInterval(timer);
  }, [paused]);

  const progress = elapsed / 60000;
  const typingProgress = Math.min(1, Math.max(0, (progress - 0.08) / 0.55));
  const visibleCode = sourceCode.slice(
    0,
    Math.floor(sourceCode.length * typingProgress)
  );

  const currentChar =
    sourceCode[Math.max(0, visibleCode.length - 1)] || "A";

  const activeKey = currentChar.toUpperCase();
  const current = slides[activeSlide];

  const phase =
    progress < 0.2
      ? "ФОРМИРУЕМ ИДЕЮ"
      : progress < 0.65
      ? "ПИШЕМ ПРОГРАММУ"
      : progress < 0.9
      ? "СОБИРАЕМ САЙТ"
      : "ПРОЕКТ ГОТОВ";

  const previewReady = progress > 0.65;
  const siteReady = progress > 0.88;

  const minutes = "01:00";
  const seconds = Math.floor(elapsed / 1000)
    .toString()
    .padStart(2, "0");

  const visibleKeys = useMemo(
    () => keys.map((key, index) => ({
      key,
      index,
      active:
        key === activeKey ||
        (index === Math.floor(progress * 100) % keys.length),
    })),
    [activeKey, progress]
  );

  return (
    <main className="iq-home">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <nav className="iq-nav">
        <Link href="/" className="iq-logo">
          <span>IQ</span>Academ
          <small>NEURO ACADEMY</small>
        </Link>

        <div className="nav-links">
          <Link href="/courses">Направления</Link>
          <Link href="/teachers">Тьюторы</Link>
          <Link href="/conference">Конференции</Link>
        </div>

        <div className="nav-actions">
          {!loading &&
            (user ? (
              <Link href="/dashboard" className="nav-button">
                Личный кабинет ↗
              </Link>
            ) : (
              <>
                <Link href="/login" className="nav-login">
                  Войти
                </Link>
                <Link href="/register" className="nav-button">
                  Начать обучение ↗
                </Link>
              </>
            ))}
        </div>
      </nav>

      <section className="hero">
        <div className="hero-grid" />

        <div className="hero-copy">
          <div className="overline">
            <span className="live-dot" />
            ОБРАЗОВАНИЕ НОВОГО ПОКОЛЕНИЯ
          </div>

          <div className="slide-number">
            НАПРАВЛЕНИЕ {current.number} / 04
          </div>

          <div key={current.id} className="copy-animation">
            <p className="eyebrow">{current.eyebrow}</p>

            <h1>
              {current.title}
              <span>{current.accent}</span>
            </h1>

            <p className="description">{current.description}</p>

            <div className="meta">
              <div>
                <small>ВАШ ИИ-ТЬЮТОР</small>
                <strong>{current.tutor}</strong>
              </div>
              <div>
                <small>В ПРОГРАММЕ</small>
                <strong>{current.lessons}</strong>
              </div>
            </div>

            <div className="hero-buttons">
              <Link href={current.href} className="primary-button">
                Исследовать направление <span>↗</span>
              </Link>
              <Link href="/courses" className="secondary-button">
                Все курсы
              </Link>
            </div>
          </div>

          <div className="slide-controls">
            {slides.map((slide, index) => (
              <button
                key={slide.id}
                className={activeSlide === index ? "selected" : ""}
                onClick={() => setActiveSlide(index)}
                aria-label={`Выбрать ${slide.title}`}
              >
                {slide.number}
              </button>
            ))}
          </div>
        </div>

        <div className="world">
          <div className="world-heading">
            <div>
              <span className="live-dot" />
              IQACADEMY CREATIVE ENGINE
            </div>
            <span className="world-time">{seconds} / {minutes}</span>
          </div>

          <div className="world-title">
            <span>ОТ МЫСЛИ К РЕЗУЛЬТАТУ</span>
            <strong>{phase}</strong>
          </div>

          <div className="three-scenes">
            <div className="scene keyboard-scene">
              <div className="scene-label">
                <span>01</span> МЫСЛЬ
              </div>

              <div className="hologram-hand">✧</div>

              <div className="keyboard">
                {visibleKeys.map(({ key, index, active }) => (
                  <div
                    key={`${key}-${index}`}
                    className={`key ${active ? "key-active" : ""}`}
                  >
                    {key}
                  </div>
                ))}
              </div>

              <div className="scene-status">
                <span className="status-dot" />
                ВИРТУАЛЬНАЯ КЛАВИАТУРА
              </div>
            </div>

            <div className="scene code-scene">
              <div className="scene-label">
                <span>02</span> ДЕЙСТВИЕ
              </div>

              <div className="code-window">
                <div className="window-bar">
                  <div className="window-dots">
                    <i /><i /><i />
                  </div>
                  <span>academy.ts</span>
                  <span>● LIVE</span>
                </div>

                <pre>
                  <code>{visibleCode}<span className="cursor">▍</span></code>
                </pre>
              </div>

              <div className="scene-status">
                <span className="status-dot" />
                КОД СОЗДАЁТСЯ
              </div>
            </div>

            <div className="scene result-scene">
              <div className="scene-label">
                <span>03</span> РЕЗУЛЬТАТ
              </div>

              <div className={`browser ${siteReady ? "browser-ready" : ""}`}>
                <div className="browser-bar">
                  <div className="window-dots">
                    <i /><i /><i />
                  </div>
                  <span>iqacademy.site</span>
                </div>

                <div className="site-preview">
                  {previewReady ? (
                    <>
                      <div className="preview-nav">
                        <b><span>IQ</span>Academ</b>
                        <small>Главная　 Курсы　 О нас</small>
                      </div>

                      <div className="preview-hero">
                        <span>БУДУЩЕЕ НАЧИНАЕТСЯ ЗДЕСЬ</span>
                        <strong>
                          Создавай
                          <br />
                          свой мир
                        </strong>
                        <div className="preview-glow">✦</div>
                        <div className="preview-button">
                          Начать обучение ↗
                        </div>
                      </div>

                      <div className="preview-cards">
                        <i>⌘</i><i>✧</i><i>◈</i>
                      </div>
                    </>
                  ) : (
                    <div className="building">
                      <span className="building-icon">✧</span>
                      <strong>Создаём структуру...</strong>
                      <div className="build-line" />
                      <div className="build-line short" />
                      <div className="build-boxes">
                        <i /><i /><i />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="scene-status">
                <span className="status-dot" />
                {siteReady ? "САЙТ СОБРАН" : "СОБИРАЕМ ИНТЕРФЕЙС"}
              </div>
            </div>
          </div>

          <div className="world-progress">
            <div className="progress-track">
              <div style={{ width: `${progress * 100}%` }} />
            </div>
            <div className="world-footer">
              <span>ИДЕЯ</span>
              <span>КОД</span>
              <span>СОЗДАНИЕ</span>
              <span>ГОТОВЫЙ ПРОЕКТ</span>
            </div>
          </div>

          <div className="world-controls">
            <button onClick={() => setPaused((value) => !value)}>
              {paused ? "▶ Продолжить" : "Ⅱ Пауза"}
            </button>
            <button onClick={() => setElapsed(0)}>
              ↻ С начала
            </button>
          </div>
        </div>

        <div className="hero-bottom">
          <span>01 — ОБУЧЕНИЕ</span>
          <span>02 — ПРАКТИКА</span>
          <span>03 — СОЗДАНИЕ ПРОЕКТОВ</span>
          <span>ПРОКРУТИТЕ ВНИЗ ↓</span>
        </div>
      </section>

      <section className="directions">
        <div className="section-heading">
          <div>
            <p className="eyebrow">ТВОЯ СЛЕДУЮЩАЯ СТУПЕНЬ</p>
            <h2>Выбери свой <span>мир знаний</span></h2>
          </div>
          <Link href="/courses">Все направления ↗</Link>
        </div>

        <div className="direction-grid">
          {slides.map((slide, index) => (
            <Link
              href={slide.href}
              key={slide.id}
              className={`direction-card card-${slide.id}`}
              onMouseEnter={() => setActiveSlide(index)}
            >
              <div className="card-art">
                <span>{slide.number}</span>
                <strong>
                  {index === 0 && "{"}
                  {index === 1 && "✧"}
                  {index === 2 && "∑"}
                  {index === 3 && "⚡"}
                </strong>
                <i />
              </div>
              <div className="card-info">
                <div>
                  <h3>{slide.title}</h3>
                  <p>{slide.tutor}</p>
                </div>
                <span>↗</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="final-banner">
        <div>
          <p className="eyebrow">IQACADEMY · ТВОЁ БУДУЩЕЕ НАЧИНАЕТСЯ ЗДЕСЬ</p>
          <h2>Знания превращаются в возможности.</h2>
          <p>
            Осваивай навыки, создавай проекты и открывай новые возможности.
          </p>
        </div>
        <Link href={user ? "/dashboard" : "/register"}>
          {user ? "Продолжить обучение" : "Начать бесплатно"} ↗
        </Link>
      </section>

      <footer className="footer">
        <Link href="/" className="iq-logo"><span>IQ</span>Academ</Link>
        <p>© IQAcadem. Академия знаний и технологий.</p>
        <Link href="/courses">Образовательные направления</Link>
      </footer>

      <style jsx>{`
        .iq-home {
          --cyan: #66efff;
          --purple: #ae8aff;
          min-height: 100vh;
          overflow: hidden;
          color: #f5f8ff;
          background:
            radial-gradient(ellipse at 75% 15%, #19265b 0%, transparent 36%),
            radial-gradient(ellipse at 15% 55%, #063b51 0%, transparent 35%),
            #050714;
          font-family: Inter, Arial, sans-serif;
        }

        .ambient {
          position: absolute;
          width: 420px;
          height: 420px;
          border-radius: 50%;
          filter: blur(110px);
          opacity: .16;
          pointer-events: none;
          animation: ambientMove 12s ease-in-out infinite alternate;
        }
        .ambient-one { background: #00cfff; top: 350px; left: -200px; }
        .ambient-two { background: #874cff; top: 800px; right: -200px; animation-delay: -5s; }

        .iq-nav {
          position: relative;
          z-index: 20;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          max-width: 1600px;
          margin: auto;
          padding: 22px 5vw;
          border-bottom: 1px solid #ffffff16;
        }
        .iq-logo {
          color: #fff;
          font-size: 26px;
          font-weight: 900;
          letter-spacing: -1.5px;
          text-decoration: none;
          white-space: nowrap;
        }
        .iq-logo span { color: var(--cyan); text-shadow: 0 0 25px #4deaff; }
        .iq-logo small {
          display: block;
          margin-top: 3px;
          color: #71859f;
          font-size: 8px;
          letter-spacing: 3px;
        }
        .nav-links, .nav-actions {
          display: flex;
          align-items: center;
          gap: 25px;
        }
        .nav-links a, .nav-login {
          color: #b3c2d9;
          font-size: 13px;
          text-decoration: none;
          transition: .2s;
        }
        .nav-links a:hover, .nav-login:hover { color: var(--cyan); }
        .nav-button {
          padding: 12px 19px;
          border: 1px solid #66efff80;
          border-radius: 12px;
          color: #eafcff;
          background: linear-gradient(120deg, #087ba477, #7148a877);
          box-shadow: 0 0 25px #26bfff20;
          font-size: 12px;
          font-weight: 800;
          text-decoration: none;
        }

        .hero {
          position: relative;
          display: grid;
          grid-template-columns: minmax(290px, .75fr) minmax(0, 1.5fr);
          align-items: center;
          gap: 35px;
          max-width: 1650px;
          min-height: 760px;
          margin: auto;
          padding: 65px 4vw 100px;
        }
        .hero-grid {
          position: absolute;
          inset: 0;
          pointer-events: none;
          opacity: .24;
          background-image:
            linear-gradient(#68cfff12 1px, transparent 1px),
            linear-gradient(90deg, #68cfff12 1px, transparent 1px);
          background-size: 48px 48px;
          mask-image: linear-gradient(to bottom, black, transparent 90%);
        }
        .hero-copy { position: relative; z-index: 2; }
        .overline, .eyebrow {
          color: var(--cyan);
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 2px;
        }
        .overline { display: flex; align-items: center; gap: 10px; margin-bottom: 35px; }
        .live-dot, .status-dot {
          display: inline-block;
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #61f5c2;
          box-shadow: 0 0 15px #61f5c2;
          animation: pulse 1.8s infinite;
        }
        .slide-number {
          margin-bottom: 17px;
          color: #7588a5;
          font-family: monospace;
          font-size: 11px;
          letter-spacing: 2px;
        }
        .copy-animation { animation: copyIn .7s ease both; }
        h1 {
          margin: 15px 0 20px;
          color: #fff;
          font-size: clamp(40px, 4vw, 65px);
          font-weight: 900;
          letter-spacing: -3px;
          line-height: 1.04;
        }
        h1 span {
          display: block;
          margin-top: 16px;
          color: #9eacc9;
          font-size: clamp(18px, 1.8vw, 25px);
          font-weight: 500;
          letter-spacing: -.5px;
          line-height: 1.35;
        }
        .description {
          max-width: 510px;
          color: #a0b0c9;
          font-size: 14px;
          line-height: 1.85;
        }
        .meta { display: flex; flex-wrap: wrap; gap: 28px; margin-top: 28px; }
        .meta div { display: grid; gap: 7px; }
        .meta small { color: #7588a5; font-size: 9px; letter-spacing: 1px; }
        .meta strong { color: #e5f4ff; font-size: 12px; }
        .hero-buttons { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 30px; }
        .primary-button, .secondary-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 15px;
          min-height: 49px;
          padding: 0 18px;
          border-radius: 11px;
          font-size: 11px;
          font-weight: 900;
          text-decoration: none;
          transition: .25s;
        }
        .primary-button {
          color: #04111c;
          background: linear-gradient(110deg, #7df5ff, #a4a1ff);
          box-shadow: 0 8px 35px #46beff38;
        }
        .primary-button:hover { transform: translateY(-3px); box-shadow: 0 0 35px #61e9ff70; }
        .secondary-button { border: 1px solid #a5bee144; color: #d9e7fa; background: #101a30aa; }
        .secondary-button:hover { border-color: var(--cyan); color: var(--cyan); }
        .slide-controls { display: flex; gap: 8px; margin-top: 35px; }
        .slide-controls button {
          padding: 9px 12px;
          border: 1px solid #ffffff20;
          border-radius: 8px;
          color: #879ab5;
          background: #111a2c;
          cursor: pointer;
          font-size: 10px;
        }
        .slide-controls button.selected {
          border-color: var(--cyan);
          color: var(--cyan);
          box-shadow: 0 0 15px #61e9ff28;
        }

        .world {
          position: relative;
          z-index: 2;
          min-width: 0;
          padding: 17px;
          border: 1px solid #75dfff4a;
          border-radius: 23px;
          background:
            radial-gradient(ellipse at 50% 0%, #2d4d8c66, transparent 55%),
            linear-gradient(145deg, #0d1930f2, #080d1cf5);
          box-shadow: 0 30px 100px #0009, 0 0 65px #28c9ff1a, inset 0 0 45px #4ccaff0a;
          backdrop-filter: blur(20px);
          animation: worldFloat 7s ease-in-out infinite;
        }
        .world-heading, .world-footer, .world-controls {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }
        .world-heading {
          padding: 3px 4px 15px;
          color: #9ab0d0;
          font-family: monospace;
          font-size: 9px;
          letter-spacing: 1px;
        }
        .world-heading > div { display: flex; align-items: center; gap: 9px; }
        .world-time { color: var(--cyan); }
        .world-title {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          padding: 13px 15px;
          border: 1px solid #ffffff12;
          border-radius: 10px;
          background: #ffffff06;
        }
        .world-title span { color: #8ba1bf; font-size: 9px; letter-spacing: 1.4px; }
        .world-title strong { color: var(--cyan); font-size: 10px; letter-spacing: 1px; }

        .three-scenes {
          display: grid;
          grid-template-columns: .92fr 1.12fr 1.12fr;
          gap: 10px;
          margin-top: 13px;
        }
        .scene {
          position: relative;
          display: flex;
          flex-direction: column;
          min-width: 0;
          min-height: 330px;
          overflow: hidden;
          padding: 11px;
          border: 1px solid #83caff2b;
          border-radius: 13px;
          background: linear-gradient(160deg, #122441dd, #080f20f5);
          box-shadow: inset 0 0 35px #43bfff0a;
        }
        .scene-label {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #a6b9d4;
          font-size: 9px;
          font-weight: 900;
          letter-spacing: 1px;
        }
        .scene-label span { color: var(--cyan); font-family: monospace; }
        .keyboard { display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; margin-top: auto; margin-bottom: auto; }
        .key {
          display: grid;
          min-height: 29px;
          place-items: center;
          border: 1px solid #86caff24;
          border-radius: 5px;
          color: #8299b9;
          background: linear-gradient(145deg, #263a59, #101c32);
          font-family: monospace;
          font-size: 10px;
          box-shadow: 0 3px 0 #050a15;
          transition: .12s;
        }
        .key-active {
          color: #06121d;
          border-color: #9ffaff;
          background: linear-gradient(145deg, #b8ffff, #4bcfff);
          box-shadow: 0 0 17px #48dfff, 0 0 30px #48dfff66;
          transform: translateY(2px);
        }
        .hologram-hand {
          position: absolute;
          top: 38%;
          left: 50%;
          color: #91eaff;
          font-size: 42px;
          opacity: .22;
          text-shadow: 0 0 30px #57dfff;
          animation: handMove 2.4s ease-in-out infinite;
          pointer-events: none;
        }
        .scene-status {
          display: flex;
          align-items: center;
          gap: 7px;
          margin-top: auto;
          padding-top: 12px;
          color: #829ab9;
          font-size: 8px;
          letter-spacing: .5px;
        }
        .status-dot { width: 5px; height: 5px; }

        .code-window, .browser {
          flex: 1;
          min-height: 0;
          margin-top: 13px;
          overflow: hidden;
          border: 1px solid #6b9dcf38;
          border-radius: 8px;
          background: #060b16;
        }
        .window-bar, .browser-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
          padding: 9px 8px;
          border-bottom: 1px solid #ffffff12;
          color: #7e94b4;
          font-size: 8px;
        }
        .window-bar > span:last-child { color: #65f3c1; }
        .window-dots { display: flex; gap: 4px; }
        .window-dots i {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #ff6d8b;
        }
        .window-dots i:nth-child(2) { background: #ffc96a; }
        .window-dots i:nth-child(3) { background: #58e6b5; }
        pre {
          margin: 0;
          padding: 12px 9px;
          color: #a4f0e2;
          font-size: clamp(7px, .72vw, 10px);
          line-height: 1.85;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }
        .cursor { color: #fff; animation: blink .8s infinite; }

        .browser { display: flex; flex-direction: column; }
        .site-preview {
          flex: 1;
          min-height: 0;
          padding: 10px;
          background: linear-gradient(145deg, #10234a, #11152d);
        }
        .preview-nav {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 5px;
          color: #e8f6ff;
          font-size: 8px;
        }
        .preview-nav b { font-size: 10px; }
        .preview-nav b span { color: var(--cyan); }
        .preview-nav small { color: #91a7c7; font-size: 6px; }
        .preview-hero {
          position: relative;
          min-height: 145px;
          margin-top: 14px;
          padding: 13px 9px;
          overflow: hidden;
          border: 1px solid #8bdfff26;
          border-radius: 8px;
          background: radial-gradient(circle at 80% 30%, #5d42b577, transparent 45%), #101b38;
          animation: revealSite .9s ease both;
        }
        .preview-hero > span { display: block; color: var(--cyan); font-size: 6px; letter-spacing: 1px; }
        .preview-hero > strong {
          display: block;
          margin-top: 9px;
          color: white;
          font-size: clamp(15px, 1.5vw, 24px);
          line-height: 1.05;
        }
        .preview-glow {
          position: absolute;
          top: 22px;
          right: 12px;
          color: #a98aff;
          font-size: 45px;
          text-shadow: 0 0 25px #a98aff;
          animation: pulse 2s infinite;
        }
        .preview-button {
          display: inline-block;
          margin-top: 12px;
          padding: 7px 9px;
          border-radius: 5px;
          color: #061321;
          background: linear-gradient(100deg, #7df5ff, #b39aff);
          font-size: 7px;
          font-weight: 900;
        }
        .preview-cards { display: flex; gap: 6px; margin-top: 8px; }
        .preview-cards i {
          display: grid;
          flex: 1;
          height: 33px;
          place-items: center;
          border: 1px solid #80dfff30;
          border-radius: 5px;
          color: var(--cyan);
          background: #ffffff09;
          font-size: 14px;
        }
        .building {
          display: flex;
          height: 100%;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          color: #a9bad5;
          font-size: 8px;
        }
        .building-icon { color: var(--cyan); font-size: 30px; animation: pulse 1.5s infinite; }
        .build-line { width: 80%; height: 5px; border-radius: 10px; background: linear-gradient(90deg, #61e9ff, #a78bfa); animation: build 2s infinite alternate; }
        .build-line.short { width: 50%; animation-delay: .4s; }
        .build-boxes { display: flex; gap: 7px; width: 80%; }
        .build-boxes i { flex: 1; height: 30px; border: 1px solid #67e9ff77; border-radius: 5px; animation: pulse 1.5s infinite; }
        .build-boxes i:nth-child(2) { animation-delay: .3s; }
        .build-boxes i:nth-child(3) { animation-delay: .6s; }
        .browser-ready { box-shadow: 0 0 22px #4edfff20; }

        .world-progress { margin-top: 16px; }
        .progress-track { height: 4px; overflow: hidden; border-radius: 5px; background: #ffffff16; }
        .progress-track div {
          height: 100%;
          border-radius: 5px;
          background: linear-gradient(90deg, #55eaff, #9b83ff);
          box-shadow: 0 0 15px #55eaff;
          transition: width .1s linear;
        }
        .world-footer { margin-top: 8px; color: #7186a4; font-family: monospace; font-size: 7px; letter-spacing: .5px; }
        .world-controls { justify-content: flex-end; margin-top: 12px; }
        .world-controls button {
          padding: 7px 10px;
          border: 1px solid #83caff30;
          border-radius: 7px;
          color: #a7bdd8;
          background: #ffffff08;
          cursor: pointer;
          font-size: 9px;
        }
        .world-controls button:hover { color: var(--cyan); border-color: var(--cyan); }

        .hero-bottom {
          position: absolute;
          right: 4vw;
          bottom: 25px;
          left: 4vw;
          display: flex;
          gap: 22px;
          color: #7186a2;
          font-family: monospace;
          font-size: 8px;
          letter-spacing: 1px;
        }

        .directions { max-width: 1500px; margin: auto; padding: 85px 5vw 100px; }
        .section-heading { display: flex; align-items: end; justify-content: space-between; gap: 20px; margin-bottom: 30px; }
        .section-heading h2 { margin-top: 12px; color: #f1f6ff; font-size: clamp(30px, 4vw, 46px); letter-spacing: -1.5px; }
        .section-heading h2 span { color: var(--cyan); }
        .section-heading > a { color: var(--cyan); font-size: 12px; font-weight: 800; text-decoration: none; }
        .direction-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 17px; }
        .direction-card {
          overflow: hidden;
          border: 1px solid #81addc28;
          border-radius: 17px;
          color: inherit;
          background: #0d182cbb;
          text-decoration: none;
          transition: .35s;
        }
        .direction-card:hover { border-color: #61e9ff88; transform: translateY(-7px); box-shadow: 0 15px 40px #14aae622; }
        .card-art {
          position: relative;
          display: grid;
          height: 155px;
          place-items: center;
          overflow: hidden;
          background: radial-gradient(circle, #2c70a777, transparent 60%), #0b1429;
        }
        .card-art::before, .card-art::after {
          position: absolute;
          width: 150px;
          height: 150px;
          border: 1px solid #67dfff44;
          border-radius: 50%;
          content: "";
          animation: orbit 15s linear infinite;
        }
        .card-art::after { width: 110px; height: 110px; border-color: #ad8aff55; animation-direction: reverse; }
        .card-art > span { position: absolute; top: 12px; left: 13px; color: #8da7c6; font-family: monospace; font-size: 10px; }
        .card-art > strong { z-index: 1; color: var(--cyan); font-size: 55px; text-shadow: 0 0 30px #61e9ff; animation: cardFloat 4s infinite; }
        .card-math .card-art { background: radial-gradient(circle, #7953c477, transparent 65%), #10102b; }
        .card-physics .card-art { background: radial-gradient(circle, #197b8d77, transparent 65%), #081b2a; }
        .card-ai-agents .card-art { background: radial-gradient(circle, #633da977, transparent 65%), #10102c; }
        .card-info { display: flex; align-items: center; justify-content: space-between; padding: 17px; }
        .card-info h3 { color: #f1f6ff; font-size: 15px; }
        .card-info p { margin-top: 6px; color: #8da1bd; font-size: 10px; }
        .card-info > span { color: var(--cyan); font-size: 21px; }

        .final-banner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
          max-width: 1400px;
          margin: 0 auto 65px;
          padding: 38px;
          border: 1px solid #61e9ff38;
          border-radius: 22px;
          background: radial-gradient(circle at 90% 30%, #6958dc33, transparent 40%), linear-gradient(120deg, #0d1b32, #10152b);
        }
        .final-banner h2 { margin: 12px 0; color: white; font-size: clamp(23px, 3vw, 35px); }
        .final-banner p:last-child { color: #9aacc4; font-size: 13px; }
        .final-banner > a {
          flex-shrink: 0;
          padding: 15px 20px;
          border-radius: 10px;
          color: #071321;
          background: var(--cyan);
          font-size: 11px;
          font-weight: 900;
          text-decoration: none;
        }
        .footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          padding: 28px 5vw;
          border-top: 1px solid #ffffff16;
          color: #7e91aa;
          font-size: 11px;
        }
        .footer .iq-logo { font-size: 19px; }
        .footer a:last-child { color: #9db4d0; text-decoration: none; }

        @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: .35; } }
        @keyframes blink { 50% { opacity: 0; } }
        @keyframes copyIn { from { opacity: 0; transform: translateY(15px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes worldFloat { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-7px); } }
        @keyframes cardFloat { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
        @keyframes handMove { 0%,100% { transform: translate(-50%,0); } 50% { transform: translate(-35%,10px); } }
        @keyframes orbit { to { transform: rotate(360deg); } }
        @keyframes build { from { opacity: .3; transform: scaleX(.55); } to { opacity: 1; transform: scaleX(1); } }
        @keyframes revealSite { from { opacity: 0; transform: translateY(10px) scale(.96); } to { opacity: 1; transform: translateY(0) scale(1); } }
        @keyframes ambientMove { to { transform: translate(80px,50px) scale(1.2); } }

        @media (max-width: 1100px) {
          .hero { grid-template-columns: 1fr; gap: 35px; }
          .hero-copy { max-width: 850px; }
          .world { max-width: 100%; }
          .direction-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        @media (max-width: 700px) {
          .iq-nav { flex-wrap: wrap; padding: 16px 5vw; }
          .nav-links { order: 3; width: 100%; justify-content: space-between; gap: 8px; }
          .nav-links a { font-size: 10px; }
          .nav-actions { gap: 10px; }
          .nav-button { padding: 10px; font-size: 10px; }
          .hero { padding: 40px 4vw 90px; }
          h1 { font-size: clamp(39px, 10vw, 58px); }
          .world { padding: 10px; }
          .three-scenes { grid-template-columns: 1fr; }
          .scene { min-height: 230px; }
          .keyboard { grid-template-columns: repeat(10, 1fr); }
          .key { min-height: 27px; }
          .code-window { min-height: 210px; }
          .browser { min-height: 260px; }
          pre { font-size: 10px; }
          .preview-hero { min-height: 150px; }
          .hero-bottom { flex-wrap: wrap; gap: 9px 15px; }
          .world-title { align-items: flex-start; flex-direction: column; }
          .world-footer { font-size: 6px; }
          .directions { padding: 60px 5vw; }
          .section-heading { align-items: flex-start; flex-direction: column; }
          .direction-grid { gap: 11px; }
          .card-art { height: 120px; }
          .card-info { padding: 12px; }
          .card-info h3 { font-size: 12px; }
          .final-banner { flex-direction: column; align-items: flex-start; margin: 0 5vw 40px; padding: 24px; }
          .footer { flex-wrap: wrap; }
        }
        @media (max-width: 420px) {
          .direction-grid { grid-template-columns: 1fr; }
          .nav-links { flex-wrap: wrap; justify-content: flex-start; }
          .hero-buttons { flex-direction: column; }
          .primary-button, .secondary-button { width: 100%; }
          .world-heading { font-size: 7px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .iq-home *, .iq-home *::before, .iq-home *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>
    </main>
  );
}
