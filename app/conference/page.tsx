"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";

type ChatMessage = {
  id: string;
  author: string;
  role: "expert" | "student" | "ai";
  content: string;
  time: string;
};

const agenda = [
  "Смена и разбор ошибок",
  "Три задачи с разными подходами",
  "Ответы на вопросы участников",
  "Конспект и домашнее задание",
];

const participants = [
  { name: "Ирина Новакова", role: "эксперт" },
  { name: "Пифагор (ИИ)", role: "ИИ-учитель" },
  { name: "Демо-ученик", role: "участник" },
  { name: "Демо-ученица", role: "участник" },
];

export default function ConferencePage() {
  const [user, setUser] = useState<any>(null);
  const [joined, setJoined] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "start",
      author: "Ирина Новакова",
      role: "expert",
      content: "Здравствуйте! Сегодня разбираем задачи седьмого дня марафона. Пишите вопросы в чат.",
      time: "сейчас",
    },
  ]);
  const [input, setInput] = useState("");
  const [activeStep, setActiveStep] = useState(0);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState("");
  const [aiMode, setAiMode] = useState<string>("");

  const [donationAmount, setDonationAmount] = useState<number>(300);
  const [customDonation, setCustomDonation] = useState("");
  const [donationMessage, setDonationMessage] = useState("");
  const [donationStatus, setDonationStatus] = useState("");
  const [totalDonated, setTotalDonated] = useState(0);

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setUser(session.user);
        setJoined(true);
      }

      // Загрузка сообщений из Supabase, если таблица доступна
      try {
        const { data } = await supabase
          .from("conference_messages")
          .select("*")
          .order("created_at", { ascending: true })
          .limit(50);

        if (data && data.length > 0) {
          setMessages(
            data.map((m: any) => ({
              id: m.id,
              author: m.author_name,
              role: m.author_role || "student",
              content: m.content,
              time: "из истории",
            }))
          );
        }
      } catch {
        // fallback ниже
      }

      // Локальная история, если БД пустая или недоступна
      try {
        const local = localStorage.getItem("iqacadem_conference_chat");
        if (local) {
          const parsed = JSON.parse(local);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setMessages((prev) => (prev.length <= 1 ? parsed : prev));
          }
        }
      } catch {}
    };
    init();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const displayName =
    user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Гость";

  const saveLocalMessages = (next: ChatMessage[]) => {
    try {
      localStorage.setItem("iqacadem_conference_chat", JSON.stringify(next));
    } catch {}
  };

  const handleJoin = async () => {
    setJoined(true);
    if (!user) {
      const guestMessage: ChatMessage = {
        id: Date.now().toString(),
        author: "Вы (гость)",
        role: "student",
        content: "Присоединился к конференции.",
        time: new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }),
      };
      const next = [...messages, guestMessage];
      setMessages(next);
      saveLocalMessages(next);
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    if (!joined) setJoined(true);

    const msg: ChatMessage = {
      id: Date.now().toString(),
      author: displayName,
      role: "student",
      content: input.trim(),
      time: new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }),
    };

    const next = [...messages, msg];
    setMessages(next);
    saveLocalMessages(next);
    setInput("");

    if (user) {
      try {
        await supabase.from("conference_messages").insert({
          user_id: user.id,
          author_name: displayName,
          author_role: "student",
          content: msg.content,
        });
      } catch {}
    }
  };

  const runAiHelper = async (mode: string) => {
    setAiMode(mode);
    setAiLoading(true);
    setAiResult("");

    let prompt = "";
    if (mode === "helper") {
      prompt = `Ты ИИ-помощник на конференции IQAcadem по теме «Марафон Семь дней математики: дроби, проценты и текстовые задачи». Ответь кратко и понятно на вопрос ученика: ${input || "Объясни, как решать задачи на проценты простыми словами."}`;
    } else if (mode === "topics") {
      prompt = `Предложи 3 темы для следующего марафона по математике для уровня ученика средней школы. Кратко, списком.`;
    } else {
      prompt = `Сделай краткий конспект встречи на тему «Дроби, проценты и текстовые задачи» из 4 пунктов и дай одно домашнее задание.`;
    }

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [{ role: "user", content: prompt }],
        }),
      });
      const data = await res.json();
      setAiResult(data.message || `Ошибка ИИ: ${data.error || "неизвестно"}`);
    } catch (err: any) {
      setAiResult(`Ошибка соединения: ${err.message}`);
    }
    setAiLoading(false);
  };

  const handleDonate = () => {
    const amount = customDonation ? Number(customDonation) : donationAmount;
    if (!amount || amount <= 0) return;
    setTotalDonated((prev) => prev + amount);
    setDonationStatus(`Спасибо! Донат на ${amount} ₽ учтён.`);
    setCustomDonation("");
    setDonationMessage("");
    setTimeout(() => setDonationStatus(""), 4000);
  };

  return (
    <div className="min-h-screen text-slate-100">
      {/* Навигация */}
      <nav className="glass-panel m-3 p-4 flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-2xl font-extrabold">
            <span className="neon-text">IQ</span>Academ
          </Link>
          <div className="hidden md:flex items-center gap-5 text-sm text-slate-300">
            <Link href="/" className="hover:text-cyan-300">Главная</Link>
            <Link href="/courses" className="hover:text-cyan-300">Курсы</Link>
            <Link href="/dashboard" className="hover:text-cyan-300">Кабинет</Link>
            <Link href="/conference" className="text-cyan-300">Конференция</Link>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="px-3 py-1 rounded-full text-xs border border-cyan-400/40 text-cyan-300">
            ИДЁТ СЕЙЧАС
          </span>
          {user ? (
            <span className="text-sm text-slate-300">{displayName}</span>
          ) : (
            <Link
              href="/login"
              className="px-4 py-2 rounded-xl text-sm font-bold bg-gradient-to-r from-indigo-600 to-cyan-500"
            >
              Войти
            </Link>
          )}
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-6">
        <div className="mb-6">
          <div className="flex flex-wrap gap-2 mb-3">
            <span className="px-3 py-1 rounded-full text-xs border border-cyan-400/30 text-cyan-300">МАТЕМАТИКА</span>
            <span className="px-3 py-1 rounded-full text-xs border border-purple-400/30 text-purple-300">МАРАФОН</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold mb-2">
            Марафон «Семь дней <span className="neon-text">математики</span>»
          </h1>
          <p className="text-slate-400 max-w-3xl">
            Разбор задач седьмого дня марафона: дроби, проценты и текстовые задачи.
            Эксперт отвечает на вопросы участников и разбирает типичные ошибки.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          {/* Левая колонка: сцена + программа + участники */}
          <div className="lg:col-span-7 space-y-6">
            {/* Сцена докладчика (чистый CSS-киберпанк, не зависит от внешних картинок) */}
            <div className="glass-panel overflow-hidden">
              <div
                className="relative h-64 md:h-80 p-6 flex flex-col justify-end"
                style={{
                  background:
                    "radial-gradient(circle at 20% 20%, rgba(0,240,255,0.35), transparent 40%), radial-gradient(circle at 80% 30%, rgba(255,0,229,0.3), transparent 45%), linear-gradient(180deg, #050914 0%, #0a1430 60%, #120a2a 100%)",
                }}
              >
                {/* Неоновые лучи */}
                <div className="absolute inset-0 opacity-60 pointer-events-none"
                  style={{
                    background:
                      "repeating-linear-gradient(90deg, transparent 0 38px, rgba(0,240,255,0.06) 39px 40px), repeating-linear-gradient(0deg, transparent 0 38px, rgba(255,0,229,0.05) 39px 40px)",
                  }}
                />
                <div className="relative z-10">
                  <span className="inline-block px-3 py-1 rounded-full text-xs border border-cyan-400/50 bg-black/40 text-cyan-300 mb-3">
                    СЦЕНА ДОКЛАДЧИКА
                  </span>
                  <h2 className="text-2xl md:text-3xl font-extrabold mb-1">Ирина Новакова</h2>
                  <p className="text-sm text-slate-300">
                    Тема: Математика — разбор задач и вопросы участников
                  </p>
                </div>
              </div>

              <div className="p-6 grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-xs uppercase tracking-widest text-cyan-300/80 mb-3">
                    Программа встречи
                  </h3>
                  <ul className="space-y-2">
                    {agenda.map((step, idx) => (
                      <li
                        key={step}
                        onClick={() => setActiveStep(idx)}
                        className={`flex items-start gap-3 p-2 rounded-lg cursor-pointer transition ${
                          activeStep === idx
                            ? "bg-cyan-400/10 border border-cyan-400/30"
                            : "hover:bg-slate-800/40"
                        }`}
                      >
                        <span className="w-6 h-6 rounded-full bg-indigo-600/70 text-xs flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span className="text-sm text-slate-200">{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs uppercase tracking-widest text-cyan-300/80 mb-3">
                    Участники
                  </h3>
                  <ul className="space-y-2">
                    {participants.map((p) => (
                      <li key={p.name} className="flex items-center gap-3 text-sm">
                        <span className="w-7 h-7 rounded-full bg-slate-800 border border-cyan-400/30 flex items-center justify-center text-xs">
                          {p.name[0]}
                        </span>
                        <span className="text-slate-200">{p.name}</span>
                        <span className="text-xs text-slate-500">· {p.role}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* ИИ-функции */}
            <div className="glass-panel p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold neon-text">ИИ-функции</h3>
                <span className="text-xs text-slate-500 border border-slate-700 rounded-full px-2 py-0.5">
                  РЕАЛЬНЫЙ ИИ
                </span>
              </div>

              <div className="grid sm:grid-cols-3 gap-3 mb-4">
                <button
                  onClick={() => runAiHelper("helper")}
                  className="cyber-btn p-3 rounded-xl text-left"
                >
                  <div className="font-bold text-sm">ИИ-помощник по теме</div>
                  <div className="text-xs text-slate-400 mt-1">Отвечает на вопрос</div>
                </button>
                <button
                  onClick={() => runAiHelper("topics")}
                  className="cyber-btn p-3 rounded-xl text-left"
                >
                  <div className="font-bold text-sm">ИИ-подбор тем</div>
                  <div className="text-xs text-slate-400 mt-1">Темы под уровень</div>
                </button>
                <button
                  onClick={() => runAiHelper("summary")}
                  className="cyber-btn p-3 rounded-xl text-left"
                >
                  <div className="font-bold text-sm">ИИ-конспект</div>
                  <div className="text-xs text-slate-400 mt-1">Собирает конспект</div>
                </button>
              </div>

              {aiLoading && (
                <div className="text-cyan-300 text-sm animate-pulse">ИИ думает...</div>
              )}
              {aiResult && (
                <div className="p-4 rounded-xl bg-slate-900/70 border border-cyan-400/20 text-sm whitespace-pre-line">
                  <div className="text-xs text-cyan-300 mb-2">
                    Ответ ИИ ({aiMode === "helper" ? "помощник" : aiMode === "topics" ? "подбор тем" : "конспект"})
                  </div>
                  {aiResult}
                </div>
              )}
            </div>
          </div>

          {/* Правая колонка: чат + донаты */}
          <div className="lg:col-span-5 space-y-6">
            {/* Чат участников */}
            <div className="glass-panel flex flex-col h-[460px]">
              <div className="p-4 border-b border-slate-800 flex justify-between items-center">
                <h3 className="text-lg font-bold">Чат участников</h3>
                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                  {messages.length}
                </span>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((m) => (
                  <div key={m.id} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                    <div className="flex justify-between text-xs text-slate-400 mb-1">
                      <span className="font-bold text-cyan-300">{m.author}</span>
                      <span>{m.time}</span>
                    </div>
                    <div className="text-sm text-slate-200 whitespace-pre-line">{m.content}</div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              <div className="p-4 border-t border-slate-800 space-y-3">
                {!joined && (
                  <button
                    onClick={handleJoin}
                    className="w-full py-2.5 rounded-xl cyber-btn text-sm font-bold"
                  >
                    Присоединиться к конференции
                  </button>
                )}

                <div className="flex gap-2">
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSend()}
                    placeholder="Сообщение в чат..."
                    className="flex-1 bg-slate-900/70 border border-slate-700 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-cyan-400"
                  />
                  <button
                    onClick={handleSend}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 text-sm font-bold"
                  >
                    ➤
                  </button>
                </div>
              </div>
            </div>

            {/* Поддержать */}
            <div className="glass-panel p-6">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-xl font-bold">Поддержать</h3>
                <span className="text-[11px] px-2 py-0.5 rounded-full border border-cyan-400/30 text-cyan-300">
                  ДОНАТЫ
                </span>
              </div>
              <p className="text-xs text-slate-400 mb-4">
                Поддержите марафон и развитие IQAcadem. В демо-режиме история хранится в браузере.
              </p>

              <div className="grid grid-cols-4 gap-2 mb-3">
                {[100, 300, 500, 1000].map((amount) => (
                  <button
                    key={amount}
                    onClick={() => {
                      setDonationAmount(amount);
                      setCustomDonation("");
                    }}
                    className={`py-2 rounded-lg text-xs font-bold border ${
                      !customDonation && donationAmount === amount
                        ? "border-cyan-400 text-cyan-300 bg-cyan-400/10"
                        : "border-slate-700 text-slate-300"
                    }`}
                  >
                    {amount} ₽
                  </button>
                ))}
              </div>

              <input
                type="number"
                min={1}
                value={customDonation}
                onChange={(e) => setCustomDonation(e.target.value)}
                placeholder="Своя сумма, ₽ (например, 250)"
                className="w-full mb-3 bg-slate-900/60 border border-slate-700 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-cyan-400"
              />

              <textarea
                rows={2}
                value={donationMessage}
                onChange={(e) => setDonationMessage(e.target.value)}
                placeholder="Слова поддержки эксперту..."
                className="w-full mb-3 bg-slate-900/60 border border-slate-700 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-cyan-400 resize-none"
              />

              <button
                onClick={handleDonate}
                className="w-full py-3 rounded-xl font-extrabold bg-gradient-to-r from-indigo-600 via-purple-500 to-cyan-400"
              >
                ♥ Поддержать
              </button>

              {donationStatus && (
                <div className="mt-3 text-xs text-green-300 text-center">{donationStatus}</div>
              )}

              <div className="mt-4 pt-3 border-t border-slate-800 flex justify-between text-xs text-slate-400">
                <span>Всего поддержано:</span>
                <span className="font-bold text-cyan-300">{totalDonated} ₽</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
