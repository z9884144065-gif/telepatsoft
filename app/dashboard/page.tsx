
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../lib/supabase";

type Donation = {
  id: string;
  amount: number;
  message: string;
  date: string;
};

type Tab = "courses" | "marathons" | "donations";

const coursesCatalog = [
  {
    id: "1",
    title: "HTML с нуля: первый заголовок",
    teacher: "Синтакс",
    role: "ИИ-учитель программирования",
    description:
      "Создай свой первый HTML-тег h1 и увидь результат в живом превью.",
    available: true,
    href: "/lessons/1",
    icon: "💻",
    color: "cyan",
  },
  {
    id: "math",
    title: "Базовая математика: с нуля до уверенного счёта",
    teacher: "Пифагор",
    role: "ИИ-учитель математики",
    description:
      "Арифметика, дроби, уравнения и логика — шаг за шагом с подсказками ИИ.",
    available: false,
    href: "/courses",
    icon: "📐",
    color: "purple",
  },
  {
    id: "physics",
    title: "Физика: законы природы вокруг нас",
    teacher: "Эйнштейн",
    role: "ИИ-учитель физики",
    description:
      "Механика, энергия, электричество и опыты с живыми объяснениями.",
    available: false,
    href: "/courses",
    icon: "⚛️",
    color: "blue",
  },
];

export default function Dashboard() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<Tab>("courses");
  const [progress, setProgress] = useState<any[]>([]);
  const [totalIq, setTotalIq] = useState(0);

  const [donations, setDonations] = useState<Donation[]>([]);
  const [selectedAmount, setSelectedAmount] = useState<number>(300);
  const [customAmount, setCustomAmount] = useState("");
  const [donationMessage, setDonationMessage] = useState("");
  const [donationThanks, setDonationThanks] = useState("");

  const router = useRouter();

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!mounted) return;

        if (!session) {
          router.push("/login");
          return;
        }

        const currentUser = session.user;
        setUser(currentUser);

        const { data: progressData } = await supabase
          .from("user_progress")
          .select("*")
          .order("updated_at", { ascending: false });

        if (!mounted) return;

        if (progressData) {
          setProgress(progressData);

          const iq = progressData.reduce(
            (sum, item) => sum + Number(item.score || 0),
            0
          );

          setTotalIq(iq);
        }

        try {
          const saved = localStorage.getItem(
            `iqacadem_donations_${currentUser.id}`
          );

          if (saved && mounted) {
            setDonations(JSON.parse(saved));
          }
        } catch {
          console.warn("Не удалось загрузить историю донатов.");
        }
      } catch (error) {
        console.error("Ошибка загрузки кабинета:", error);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    init();

    return () => {
      mounted = false;
    };
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  const handleDonate = async () => {
    const amount = customAmount
      ? Number(customAmount)
      : selectedAmount;

    if (!Number.isFinite(amount) || amount <= 0) return;

    const newDonation: Donation = {
      id: Date.now().toString(),
      amount,
      message:
        donationMessage.trim() || "Поддержка проекта IQAcadem",
      date: new Date().toLocaleString("ru-RU"),
    };

    const updated = [newDonation, ...donations];

    setDonations(updated);

    if (user) {
      try {
        localStorage.setItem(
          `iqacadem_donations_${user.id}`,
          JSON.stringify(updated)
        );
      } catch {
        console.warn("Не удалось сохранить историю донатов.");
      }
    }

    if (user) {
      await supabase.from("donations").insert({
        user_id: user.id,
        amount,
        message: newDonation.message,
      });
    }

    setCustomAmount("");
    setDonationMessage("");

    setDonationThanks(
      `Спасибо! Запись о поддержке на ${amount} ₽ добавлена.`
    );

    window.setTimeout(() => setDonationThanks(""), 4000);
  };

  if (loading) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-5">
        <div className="dashboard-loader" />
        <p className="neon-text text-lg font-bold">
          Загружаем твой кабинет...
        </p>

        <style jsx>{`
          .dashboard-loader {
            width: 54px;
            height: 54px;
            border: 4px solid var(--border-color);
            border-top-color: var(--neon-cyan);
            border-radius: 50%;
            animation: spin 0.8s linear infinite;
          }

          @keyframes spin {
            to {
              transform: rotate(360deg);
            }
          }
        `}</style>
      </main>
    );
  }

  const totalDonated = donations.reduce(
    (sum, donation) => sum + donation.amount,
    0
  );

  const completedLessonIds = progress.map((item) =>
    String(item.lesson_id)
  );

  const displayName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    "Студент";

  const formatIq = (value: number) =>
    Number(value.toFixed(3)).toString();

  return (
    <main className="dashboard-page min-h-screen">
      <style jsx>{`
        .dashboard-page {
          --dash-surface: var(--surface);
          --dash-border: var(--border-color);
          --dash-text: var(--text-primary);
          --dash-muted: var(--text-secondary);
          --dash-card: var(--surface-secondary);
          color: var(--dash-text);
          padding-bottom: 50px;
        }

        .dashboard-nav {
          position: sticky;
          top: 0;
          z-index: 40;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 16px;
          margin: 0 auto;
          padding: 14px 5vw;
          border-bottom: 1px solid var(--dash-border);
          background: var(--dash-surface);
          backdrop-filter: blur(18px);
        }

        .dashboard-logo {
          color: var(--dash-text);
          font-size: 25px;
          font-weight: 900;
          letter-spacing: -1.5px;
          text-decoration: none;
        }

        .dashboard-logo span {
          color: var(--neon-cyan);
        }

        .dashboard-nav-links {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 22px;
        }

        .dashboard-nav-links a {
          color: var(--dash-muted);
          font-size: 12px;
          font-weight: 600;
          text-decoration: none;
          transition: color 0.2s ease;
        }

        .dashboard-nav-links a:hover,
        .dashboard-nav-links a.active {
          color: var(--neon-cyan);
        }

        .dashboard-main {
          max-width: 1450px;
          margin: 0 auto;
          padding: 36px 5vw;
        }

        .dashboard-heading {
          margin-bottom: 28px;
        }

        .dashboard-kicker {
          margin-bottom: 10px;
          color: var(--neon-cyan);
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .dashboard-heading h1 {
          color: var(--dash-text);
          font-size: clamp(32px, 5vw, 48px);
          font-weight: 900;
          line-height: 1.15;
        }

        .dashboard-heading p {
          max-width: 650px;
          margin-top: 12px;
          color: var(--dash-muted);
          font-size: 14px;
          line-height: 1.8;
        }

        .dashboard-layout {
          display: grid;
          grid-template-columns: minmax(0, 1.5fr) minmax(280px, 0.85fr);
          align-items: start;
          gap: 24px;
        }

        .dashboard-left {
          display: flex;
          min-width: 0;
          flex-direction: column;
          gap: 20px;
        }

        .dashboard-card {
          min-width: 0;
          padding: 24px;
          border: 1px solid var(--dash-border);
          border-radius: 20px;
          background: var(--dash-surface);
          box-shadow: var(--card-shadow);
          backdrop-filter: blur(14px);
        }

        .profile-card {
          position: relative;
          overflow: hidden;
        }

        .profile-card::after {
          position: absolute;
          top: -90px;
          right: -80px;
          width: 230px;
          height: 230px;
          border-radius: 50%;
          background: rgba(0, 190, 220, 0.08);
          content: "";
          pointer-events: none;
        }

        .profile-name {
          position: relative;
          z-index: 1;
          margin-bottom: 7px;
          color: var(--dash-text);
          font-size: clamp(23px, 3vw, 32px);
          font-weight: 900;
        }

        .profile-email {
          position: relative;
          z-index: 1;
          margin-bottom: 20px;
          color: var(--dash-muted);
          font-size: 12px;
          overflow-wrap: anywhere;
        }

        .stats-grid {
          position: relative;
          z-index: 1;
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 12px;
        }

        .stat-card {
          min-width: 0;
          padding: 16px;
          border: 1px solid var(--dash-border);
          border-radius: 14px;
          background: var(--dash-card);
        }

        .stat-label {
          color: var(--dash-muted);
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .stat-value {
          margin-top: 9px;
          color: var(--dash-text);
          font-size: clamp(20px, 3vw, 27px);
          font-weight: 900;
          overflow-wrap: anywhere;
        }

        .stat-value.cyan {
          color: var(--neon-cyan);
        }

        .dashboard-tabs {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
        }

        .dashboard-tab {
          padding: 12px 16px;
          border: 1px solid var(--dash-border);
          border-radius: 12px;
          color: var(--dash-muted);
          background: var(--dash-surface);
          font-size: 12px;
          font-weight: 800;
          transition: 0.2s ease;
        }

        .dashboard-tab:hover {
          border-color: var(--neon-cyan);
          color: var(--neon-cyan);
        }

        .dashboard-tab.active {
          border-color: transparent;
          color: #ffffff;
          background: linear-gradient(120deg, #087eaa, #6842c2);
          box-shadow: 0 5px 18px rgba(0, 150, 210, 0.2);
        }

        .section-title {
          margin-bottom: 18px;
          color: var(--neon-cyan);
          font-size: 19px;
          font-weight: 900;
        }

        .course-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .course-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding: 17px;
          border: 1px solid var(--dash-border);
          border-radius: 15px;
          background: var(--dash-card);
          transition: border-color 0.2s ease, transform 0.2s ease;
        }

        .course-item:hover {
          border-color: var(--neon-cyan);
          transform: translateY(-2px);
        }

        .course-info {
          min-width: 0;
        }

        .course-title {
          color: var(--dash-text);
          font-size: 14px;
          font-weight: 800;
        }

        .course-teacher {
          margin-top: 6px;
          color: var(--neon-cyan);
          font-size: 10px;
          font-weight: 700;
        }

        .course-description {
          margin-top: 8px;
          color: var(--dash-muted);
          font-size: 11px;
          line-height: 1.7;
        }

        .course-action {
          flex-shrink: 0;
          padding: 11px 15px;
          border-radius: 10px;
          color: #ffffff;
          background: linear-gradient(120deg, #087eaa, #6842c2);
          font-size: 11px;
          font-weight: 800;
          text-decoration: none;
          transition: 0.2s ease;
        }

        .course-action:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 18px rgba(0, 150, 210, 0.25);
        }

        .course-locked {
          flex-shrink: 0;
          padding: 10px 13px;
          border: 1px solid var(--dash-border);
          border-radius: 10px;
          color: var(--dash-muted);
          font-size: 10px;
          font-weight: 800;
        }

        .progress-list,
        .donation-list,
        .marathon-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .progress-item,
        .donation-item,
        .marathon-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          padding: 15px;
          border: 1px solid var(--dash-border);
          border-radius: 13px;
          background: var(--dash-card);
        }

        .progress-item {
          color: var(--dash-text);
          font-size: 12px;
        }

        .progress-score {
          color: #16a36a;
          font-weight: 900;
          white-space: nowrap;
        }

        .marathon-item {
          align-items: center;
        }

        .marathon-title {
          color: var(--dash-text);
          font-size: 13px;
          font-weight: 800;
        }

        .marathon-description {
          margin-top: 6px;
          color: var(--dash-muted);
          font-size: 11px;
          line-height: 1.7;
        }

        .donation-item {
          align-items: flex-start;
        }

        .donation-amount {
          color: var(--neon-cyan);
          font-weight: 900;
        }

        .donation-message {
          margin-top: 5px;
          color: var(--dash-muted);
          font-size: 11px;
        }

        .donation-date {
          color: var(--dash-muted);
          font-size: 10px;
          white-space: nowrap;
        }

        .donation-panel {
          position: sticky;
          top: 90px;
        }

        .donation-panel h2 {
          color: var(--dash-text);
          font-size: 25px;
          font-weight: 900;
        }

        .donation-description {
          margin: 12px 0 22px;
          color: var(--dash-muted);
          font-size: 12px;
          line-height: 1.8;
        }

        .amount-options {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 7px;
          margin-bottom: 20px;
        }

        .amount-button {
          padding: 11px 5px;
          border: 1px solid var(--dash-border);
          border-radius: 10px;
          color: var(--dash-text);
          background: var(--dash-card);
          font-size: 11px;
          font-weight: 800;
          transition: 0.2s ease;
        }

        .amount-button.active {
          border-color: var(--neon-cyan);
          color: var(--neon-cyan);
          background: rgba(0, 190, 220, 0.1);
        }

        .field-label {
          display: block;
          margin-bottom: 7px;
          color: var(--dash-muted);
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .donation-input {
          width: 100%;
          margin-bottom: 17px;
          padding: 13px 14px;
          border: 1px solid var(--dash-border);
          border-radius: 11px;
          color: var(--dash-text);
          background: var(--dash-card);
          font-size: 13px;
        }

        .donation-input:focus {
          border-color: var(--neon-cyan);
          outline: none;
          box-shadow: 0 0 0 3px rgba(0, 190, 220, 0.1);
        }

        .donation-submit {
          width: 100%;
          padding: 14px;
          border: none;
          border-radius: 12px;
          color: #ffffff;
          background: linear-gradient(110deg, #6842c2, #087eaa);
          font-size: 13px;
          font-weight: 900;
          transition: 0.2s ease;
        }

        .donation-submit:hover {
          transform: translateY(-2px);
          box-shadow: 0 7px 22px rgba(0, 150, 210, 0.22);
        }

        .thanks-message {
          margin-top: 14px;
          padding: 13px;
          border: 1px solid rgba(22, 163, 106, 0.3);
          border-radius: 11px;
          color: #16a36a;
          background: rgba(22, 163, 106, 0.08);
          font-size: 12px;
          text-align: center;
        }

        .donation-total {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          margin-top: 20px;
          padding-top: 17px;
          border-top: 1px solid var(--dash-border);
          color: var(--dash-muted);
          font-size: 11px;
        }

        .donation-total strong {
          color: var(--neon-cyan);
        }

        .logout-button {
          padding: 10px 16px;
          border: 1px solid var(--dash-border);
          border-radius: 10px;
          color: var(--dash-text);
          background: var(--dash-card);
          font-size: 11px;
          font-weight: 800;
          transition: 0.2s ease;
        }

        .logout-button:hover {
          border-color: #ef6b78;
          color: #ef6b78;
        }

        .empty-state {
          padding: 22px;
          border: 1px dashed var(--dash-border);
          border-radius: 14px;
          color: var(--dash-muted);
          font-size: 12px;
          line-height: 1.8;
          text-align: center;
        }

        @media (max-width: 900px) {
          .dashboard-layout {
            grid-template-columns: 1fr;
          }

          .donation-panel {
            position: static;
          }
        }

        @media (max-width: 650px) {
          .dashboard-nav {
            padding: 12px 4vw;
          }

          .dashboard-nav-links {
            order: 3;
            width: 100%;
            justify-content: space-between;
            gap: 8px;
          }

          .dashboard-nav-links a {
            font-size: 10px;
          }

          .dashboard-main {
            padding: 25px 4vw;
          }

          .dashboard-card {
            padding: 17px;
          }

          .stats-grid {
            gap: 7px;
          }

          .stat-card {
            padding: 11px 8px;
          }

          .stat-label {
            font-size: 8px;
          }

          .dashboard-tabs {
            display: grid;
            grid-template-columns: 1fr;
          }

          .dashboard-tab {
            width: 100%;
            text-align: left;
          }

          .course-item,
          .marathon-item {
            align-items: flex-start;
            flex-direction: column;
          }

          .course-action,
          .course-locked {
            width: 100%;
            text-align: center;
          }

          .amount-options {
            grid-template-columns: repeat(2, 1fr);
          }

          .donation-date {
            white-space: normal;
            text-align: right;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .dashboard-page *,
          .dashboard-page *::before,
          .dashboard-page *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      <nav className="dashboard-nav">
        <div className="flex items-center gap-6">
          <Link href="/" className="dashboard-logo">
            <span>IQ</span>Academ
          </Link>

          <div className="dashboard-nav-links">
            <Link href="/">Главная</Link>
            <Link href="/courses">Курсы</Link>
            <Link href="/dashboard" className="active">
              Кабинет
            </Link>
            <Link href="/conference">Конференция</Link>
            <Link href="/admin">Админка</Link>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline-block rounded-full border border-cyan-400/30 px-3 py-2 text-xs text-cyan-500">
            УЧЕНИК
          </span>

          <button
            onClick={handleLogout}
            className="logout-button"
            type="button"
          >
            Выйти
          </button>
        </div>
      </nav>

      <div className="dashboard-main">
        <header className="dashboard-heading">
          <p className="dashboard-kicker">
            IQACADEMY · ЛИЧНОЕ ПРОСТРАНСТВО
          </p>

          <h1>
            Кабинет <span className="neon-text">ученика</span>
          </h1>

          <p>
            Здесь собраны твои курсы, результаты обучения, достижения,
            марафоны и история поддержки проекта.
          </p>
        </header>

        <div className="dashboard-layout">
          <section className="dashboard-left">
            <div className="dashboard-card profile-card">
              <p className="dashboard-kicker">ТВОЙ ПРОФИЛЬ</p>

              <h2 className="profile-name">{displayName}</h2>

              <p className="profile-email">
                {user?.email} · Участник IQAcadem
              </p>

              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-label">ЗАПИСИ ПРОГРЕССА</div>
                  <div className="stat-value">{progress.length}</div>
                </div>

                <div className="stat-card">
                  <div className="stat-label">НАКОПЛЕНО IQ</div>
                  <div className="stat-value cyan">
                    {formatIq(totalIq)}
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-label">ДОНАТЫ</div>
                  <div className="stat-value">{donations.length}</div>
                </div>
              </div>
            </div>

            <div className="dashboard-tabs">
              <button
                type="button"
                onClick={() => setActiveTab("courses")}
                className={`dashboard-tab ${
                  activeTab === "courses" ? "active" : ""
                }`}
              >
                📚 Мои курсы
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("marathons")}
                className={`dashboard-tab ${
                  activeTab === "marathons" ? "active" : ""
                }`}
              >
                ⚡ Марафоны
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("donations")}
                className={`dashboard-tab ${
                  activeTab === "donations" ? "active" : ""
                }`}
              >
                ♥ История донатов
              </button>
            </div>

            {activeTab === "courses" && (
              <section className="dashboard-card">
                <h2 className="section-title">Мои образовательные направления</h2>

                {progress.length === 0 && (
                  <div className="empty-state mb-5">
                    Ты пока не выполнил ни одного урока.
                    Выбери направление и начни своё путешествие в мир знаний!
                  </div>
                )}

                <h3 className="text-sm font-bold mb-4">
                  Доступные курсы
                </h3>

                <div className="course-list">
                  {coursesCatalog.map((course) => {
                    const isStarted =
                      course.id === "1" &&
                      (
                        completedLessonIds.includes("1") ||
                        completedLessonIds.includes("2")
                      );

                    return (
                      <article key={course.id} className="course-item">
                        <div className="course-info">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">{course.icon}</span>
                            <h3 className="course-title">
                              {course.title}
                            </h3>
                          </div>

                          <p className="course-teacher">
                            {course.teacher} · {course.role}
                          </p>

                          <p className="course-description">
                            {course.description}
                          </p>
                        </div>

                        {course.available ? (
                          <Link
                            href={course.href}
                            className="course-action"
                          >
                            {isStarted ? "Продолжить" : "Начать"}
                          </Link>
                        ) : (
                          <span className="course-locked">
                            Скоро
                          </span>
                        )}
                      </article>
                    );
                  })}
                </div>

                {progress.length > 0 && (
                  <div className="mt-8">
                    <h3 className="section-title">
                      История твоих результатов
                    </h3>

                    <div className="progress-list">
                      {progress.map((item) => (
                        <div
                          key={item.id}
                          className="progress-item"
                        >
                          <span>
                            Урок {item.lesson_id}: выполнен
                          </span>

                          <span className="progress-score">
                            +{formatIq(Number(item.score || 0))} IQ
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            )}

            {activeTab === "marathons" && (
              <section className="dashboard-card">
                <h2 className="section-title">
                  Марафоны IQAcadem
                </h2>

                <p className="text-sm text-slate-500 mb-5">
                  Короткие практические программы, которые помогают
                  закреплять знания и регулярно двигаться вперёд.
                </p>

                <div className="marathon-list">
                  <article className="marathon-item">
                    <div>
                      <h3 className="marathon-title">
                        Марафон «Семь дней математики»
                      </h3>

                      <p className="marathon-description">
                        Идёт сейчас · эксперт Ирина Новакова ·
                        чат участников и ИИ-помощники.
                      </p>
                    </div>

                    <Link
                      href="/conference"
                      className="course-action"
                    >
                      Конференция
                    </Link>
                  </article>

                  <article className="marathon-item">
                    <div>
                      <h3 className="marathon-title">
                        7 дней HTML: от тега до страницы
                      </h3>

                      <p className="marathon-description">
                        Ежедневно по одному короткому заданию
                        с ИИ-учителем Синтаксом.
                      </p>
                    </div>

                    <Link
                      href="/lessons/1"
                      className="course-action"
                    >
                      Начать
                    </Link>
                  </article>
                </div>
              </section>
            )}

            {activeTab === "donations" && (
              <section className="dashboard-card">
                <h2 className="section-title">
                  История донатов
                </h2>

                {donations.length === 0 ? (
                  <div className="empty-state">
                    Пока здесь нет записей о поддержке проекта.
                    История появится после добавления доната.
                  </div>
                ) : (
                  <div className="donation-list">
                    {donations.map((donation) => (
                      <article
                        key={donation.id}
                        className="donation-item"
                      >
                        <div>
                          <div className="donation-amount">
                            {donation.amount} ₽
                          </div>

                          <p className="donation-message">
                            {donation.message}
                          </p>
                        </div>

                        <time className="donation-date">
                          {donation.date}
                        </time>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}
          </section>

          <aside className="dashboard-card donation-panel">
            <div className="flex items-center justify-between gap-3">
              <h2>Поддержать проект</h2>

              <span className="rounded-full border border-cyan-400/30 px-2 py-1 text-[9px] text-cyan-500">
                IQACADEMY
              </span>
            </div>

            <p className="donation-description">
              Поддержка помогает развивать образовательную платформу,
              оплачивать серверы и создавать новые учебные материалы.
            </p>

            <label className="field-label">
              ВЫБЕРИ СУММУ
            </label>

            <div className="amount-options">
              {[100, 300, 500, 1000].map((amount) => (
                <button
                  key={amount}
                  type="button"
                  onClick={() => {
                    setSelectedAmount(amount);
                    setCustomAmount("");
                  }}
                  className={`amount-button ${
                    !customAmount && selectedAmount === amount
                      ? "active"
                      : ""
                  }`}
                >
                  {amount} ₽
                </button>
              ))}
            </div>

            <label className="field-label" htmlFor="donation-amount">
              СВОЯ СУММА, ₽
            </label>

            <input
              id="donation-amount"
              type="number"
              min={1}
              step="1"
              value={customAmount}
              onChange={(event) =>
                setCustomAmount(event.target.value)
              }
              placeholder="Например, 250"
              className="donation-input"
            />

            <label className="field-label" htmlFor="donation-message">
              СООБЩЕНИЕ
            </label>

            <textarea
              id="donation-message"
              rows={3}
              value={donationMessage}
              onChange={(event) =>
                setDonationMessage(event.target.value)
              }
              placeholder="Слова поддержки проекту..."
              className="donation-input resize-none"
            />

            <button
              type="button"
              onClick={handleDonate}
              className="donation-submit"
            >
              ♥ Поддержать IQAcadem
            </button>

            {donationThanks && (
              <div className="thanks-message" role="status">
                {donationThanks}
              </div>
            )}

            <div className="donation-total">
              <span>Всего записано:</span>
              <strong>{totalDonated} ₽</strong>
            </div>

            <p className="mt-4 text-[10px] leading-relaxed text-slate-500">
              Это раздел поддержки проекта. Он не является
              платёжным кошельком и не отображает средства,
              доступные для вывода.
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}
