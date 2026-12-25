
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import Editor from "@monaco-editor/react";
import ReactMarkdown from "react-markdown";
import MathBoard from "../../../components/MathBoard";

type LessonData = {
  title: string;
  type: "html" | "prompt" | "video";
  description: string;
  initialCode: string;
  points: number;
  videoUrl?: string;
  hint?: string;
  nextLesson?: string | null;
  check: (code: string) => boolean;
};

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const lessonsData: Record<string, LessonData> = {
  "1": {
    title: "Твой первый заголовок",
    type: "html",
    description: `В этом уроке мы научимся создавать заголовки.

В HTML заголовок первого уровня создается с помощью тега <h1>.

Твоя задача: напиши код, чтобы на странице появился заголовок с текстом «Привет, мир!».`,
    initialCode: "<!-- Напишите ваш код ниже -->\n",
    points: 0.5,
    check: (code) =>
      code.includes("<h1>") && code.includes("Привет, мир!"),
  },

  "2": {
    title: "Заголовок и параграф",
    type: "html",
    description: `В прошлом уроке мы сделали главный заголовок.

Для подзаголовка используется тег <h2>, для обычного текста — <p>.

Твоя задача:
1. Создай заголовок <h2> с текстом «Новости».
2. Под ним создай параграф <p> с текстом «Сегодня отличный день».`,
    initialCode: "<!-- Напишите ваш код ниже -->\n",
    points: 1,
    check: (code) =>
      code.includes("<h2>Новости</h2>") &&
      code.includes("<p>Сегодня отличный день</p>"),
  },

  "3": {
    title: "Создаём роль своего ИИ-агента",
    type: "prompt",
    description: `Поздравляем! Начинаем создавать твоего собственного ИИ-агента.

Первый этап — определить его роль.

Роль отвечает на вопрос: КТО ТВОЙ АГЕНТ?

Например:
«Ты — агент-секретарь».
«Ты — виртуальный консультант».
«Ты — помощник службы поддержки сайта».

Пока нужно написать только роль. Цель, формат ответа, инструменты и память будут на следующих уроках.`,
    initialCode: "",
    points: 1,
    hint: "Напиши, кем является твой агент. Например: Ты — агент-секретарь.",
    check: (code) => {
      const value = code.trim().replace(/\s+/g, " ");
      return /^ты\s*[-–—]\s*\S.{2,}$/i.test(value);
    },
  },

  "4": {
    title: "Цель и формат ответа агента",
    type: "prompt",
    description: `Отлично! Роль твоего агента определена.

Теперь научим его понимать, что нужно делать и как общаться с людьми.

БЛОК 1. ЦЕЛЬ

Что должен делать агент?

Например:
— отвечать посетителям сайта;
— рассказывать об услугах и стоимости;
— помогать клиентам записываться;
— отвечать на вопросы.

БЛОК 2. ФОРМАТ ОТВЕТА

Как агент должен общаться?

Например:
— вежливо и доброжелательно;
— понятно и без сложных слов;
— короткими сообщениями;
— приветствовать посетителя и задавать уточняющие вопросы.

Заполни оба поля. Пиши своими словами.`,
    initialCode: "Цель: \n\nФормат ответа: ",
    points: 1,
    hint: "Заполни оба поля: «Цель:» и «Формат ответа:». В каждом поле напиши осмысленный ответ.",
    check: (code) => {
      const goal =
        code.match(/цель\s*:\s*([^\n]+)/i)?.[1]?.trim() || "";
      const format =
        code.match(/формат ответа\s*:\s*([^\n]+)/i)?.[1]?.trim() || "";

      return goal.length >= 8 && format.length >= 8;
    },
  },

  "5": {
    title: "Инструменты и действия агента",
    type: "prompt",
    description: `Теперь научим агента выполнять полезные действия.

Представим, что твой агент-секретарь работает на сайте.

Он может:
— искать информацию об услугах;
— проверять расписание;
— передавать заявку оператору;
— помогать оформить запись.

Опиши три последовательных шага работы агента и укажи инструменты, которыми он пользуется.`,
    initialCode: "Шаг 1: \nШаг 2: \nШаг 3: \nИнструменты: ",
    points: 1,
    hint: "Добавь три шага и опиши инструменты агента.",
    check: (code) => {
      const c = code.toLowerCase();
      return (
        c.includes("шаг 1") &&
        c.includes("шаг 2") &&
        c.includes("шаг 3") &&
        c.includes("инструмент") &&
        code.trim().length >= 40
      );
    },
  },

  "6": {
    title: "Память и ограничения агента",
    type: "prompt",
    description: `Последний этап создания основы агента — память и правила безопасности.

ПАМЯТЬ:
Что агент должен помнить? Например, историю обращений, имя клиента и его предпочтения.

ОГРАНИЧЕНИЯ:
— не выдумывать факты;
— не сообщать неподтверждённую стоимость;
— если информации нет, честно сказать об этом;
— не запрашивать лишние персональные данные.

Добавь блоки «Память» и «Ограничения».`,
    initialCode: "Память: \n\nОграничения: ",
    points: 1,
    hint: "Заполни блоки «Память» и «Ограничения». Укажи, что агент должен запоминать и каких правил придерживаться.",
    check: (code) => {
      const c = code.toLowerCase();
      return (
        c.includes("память") &&
        c.includes("ограничен") &&
        c.length >= 40
      );
    },
  },

  "7": {
    title: "Дроби: первый урок с Людмилой Алексеевной",
    type: "video",
    videoUrl: "/videos/math/fractions-1.mp4",
    description: `Смотри видеоурок Людмилы Алексеевны. Она объясняет, что такое дробь, числитель и знаменатель.

После просмотра ответь: какая дробь больше — 1/2 или 3/4?`,
    hint: "Три четверти больше половины. Попробуй 3/4.",
    initialCode: "",
    points: 2,
    nextLesson: "8",
    check: (code) => {
      const a = code.trim().replace(",", ".");
      return a === "3/4" || a === "0.75";
    },
  },

  "8": {
    title: "Сложение дробей с одинаковыми знаменателями",
    type: "video",
    videoUrl: "/videos/math/fractions-2.mp4",
    description: `Если знаменатели одинаковые, складываем числители, а знаменатель оставляем прежним.

Пример: 1/5 + 2/5 = 3/5.

Посмотри видео и ответь: чему равно 1/6 + 3/6?`,
    hint: "Сложи числители 1 + 3. Ответ — 4/6 или 2/3.",
    initialCode: "",
    points: 2,
    nextLesson: "9",
    check: (code) => {
      const a = code.trim().replace(",", ".");
      return a === "4/6" || a === "2/3";
    },
  },

  "9": {
    title: "Вычитание дробей с одинаковыми знаменателями",
    type: "video",
    videoUrl: "/videos/math/fractions-3.mp4",
    description: `Если знаменатели одинаковые, вычитаем числители, а знаменатель не меняем.

Пример: 5/8 − 2/8 = 3/8.

Посмотри видео и ответь: чему равно 7/10 − 3/10?`,
    hint: "Вычти числители 7 − 3. Ответ — 4/10 или 2/5.",
    initialCode: "",
    points: 2,
    nextLesson: null,
    check: (code) => {
      const a = code.trim().replace(",", ".");
      return a === "4/10" || a === "2/5";
    },
  },
};

const learningPaths = [
  {
    id: "html",
    title: "Основы HTML",
    subject: "ПРОГРАММИРОВАНИЕ",
    lessons: ["1", "2"],
  },
  {
    id: "ai",
    title: "Создание ИИ-агентов",
    subject: "ИСКУССТВЕННЫЙ ИНТЕЛЛЕКТ",
    lessons: ["3", "4", "5", "6"],
  },
  {
    id: "math",
    title: "Дроби",
    subject: "МАТЕМАТИКА",
    lessons: ["7", "8", "9"],
  },
];

function parsePrompt(code: string) {
  const pick = (re: RegExp) => {
    const m = code.match(re);
    return m ? m[1].trim() : "";
  };

  const role = pick(/^\s*Ты\s*[-–—]\s*(.+)$/mi);
  const goal = pick(/Цель\s*:\s*(.+)/i);
  const tools = pick(/Инструменты\s*:\s*(.+)/i);
  const memory = pick(/Память\s*:\s*(.+)/i);
  const format = pick(/Формат ответа\s*:\s*(.+)/i);
  const limits = pick(/Ограничения\s*:\s*(.+)/i);

  return [
    { label: "Роль", value: role, ok: !!role },
    { label: "Цель", value: goal, ok: !!goal },
    { label: "Инструменты", value: tools, ok: !!tools },
    { label: "Память", value: memory, ok: !!memory },
    { label: "Формат ответа", value: format, ok: !!format },
    { label: "Ограничения", value: limits, ok: !!limits },
  ];
}

const getPath = (id: string) =>
  learningPaths.find((path) => path.lessons.includes(id)) ||
  learningPaths[0];

const LAST_LESSON_KEY = "iqacademy-last-lesson";

export default function Lesson({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const lessonId = params.id;
  const lesson = lessonsData[lessonId] || lessonsData["1"];

  const path = getPath(lessonId);
  const lessonIndex = path.lessons.indexOf(lessonId);

  const previousLesson =
    lessonIndex > 0 ? path.lessons[lessonIndex - 1] : null;

  const nextLesson =
    lessonIndex >= 0 && lessonIndex < path.lessons.length - 1
      ? path.lessons[lessonIndex + 1]
      : null;

  const isPrompt = lesson.type === "prompt";
  const isVideo = lesson.type === "video";
  const isLesson3 = lessonId === "3";
  const isLesson4 = lessonId === "4";

  const [code, setCode] = useState(lesson.initialCode);
  const [result, setResult] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [progressLoaded, setProgressLoaded] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: isVideo
        ? "Здравствуйте! Я Людмила Алексеевна. Посмотрите видеоурок, а если что-то непонятно — спрашивайте, я объясню."
        : "Привет! Я Синтакс, твой ИИ-учитель. Если тебе что-то непонятно в этом уроке — спрашивай!",
    },
  ]);

  const [userInput, setUserInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const draftKey = `iqacademy-draft-${lessonId}`;

  useEffect(() => {
    localStorage.setItem(LAST_LESSON_KEY, lessonId);

    const savedDraft = localStorage.getItem(draftKey);
    setCode(savedDraft !== null ? savedDraft : lesson.initialCode);
    setResult("");
  }, [lessonId, draftKey, lesson.initialCode]);

  useEffect(() => {
    if (!progressLoaded) return;
    localStorage.setItem(draftKey, code);
  }, [code, draftKey, progressLoaded]);

  useEffect(() => {
    let cancelled = false;

    const loadProgress = async () => {
      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (cancelled) return;

        if (userError || !user) {
          setUserId(null);

          const localCompleted = ["3", "4", "5", "6"].filter(
            (id) =>
              localStorage.getItem(`iqacademy-local-completed-${id}`) ===
              "true"
          );

          setCompletedIds(localCompleted);
          setProgressLoaded(true);
          return;
        }

        setUserId(user.id);

        const { data, error } = await supabase
          .from("user_progress")
          .select("lesson_id")
          .eq("user_id", user.id)
          .eq("completed", true);

        if (error) {
          console.error("Ошибка загрузки прогресса:", error);
        }

        if (!cancelled) {
          const savedIds = (data || []).map((item) =>
            String(item.lesson_id)
          );

          ["3", "4", "5", "6"].forEach((id) => {
            if (
              localStorage.getItem(`iqacademy-local-completed-${id}`) ===
                "true" &&
              !savedIds.includes(id)
            ) {
              savedIds.push(id);
            }
          });

          setCompletedIds(savedIds);
          setProgressLoaded(true);
        }
      } catch (error) {
        console.error("Ошибка загрузки пользователя:", error);
        if (!cancelled) setProgressLoaded(true);
      }
    };

    loadProgress();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!progressLoaded) return;

    const aiLessons = ["3", "4", "5", "6"];
    const currentIndex = aiLessons.indexOf(lessonId);

    if (currentIndex > 0) {
      const previousId = aiLessons[currentIndex - 1];

      if (!completedIds.includes(previousId)) {
        router.replace(`/lessons/${previousId}`);
      }
    }
  }, [lessonId, completedIds, progressLoaded, router]);

  useEffect(() => {
    let cancelled = false;

    const greeting: ChatMessage = {
      role: "assistant",
      content: isVideo
        ? `Здравствуйте! Я Людмила Алексеевна. Продолжаем урок ${lessonId}.`
        : `Привет! Я Синтакс. Продолжаем урок ${lessonId}.`,
    };

    setChatMessages([greeting]);
    setUserInput("");

    const loadChat = async () => {
      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user || cancelled) return;

        const { data, error } = await supabase
          .from("chat_messages")
          .select("role, content")
          .eq("user_id", user.id)
          .eq("lesson_id", lessonId)
          .order("created_at", { ascending: true });

        if (error) {
          console.error("Ошибка загрузки чата:", error);
          return;
        }

        if (data && data.length > 0 && !cancelled) {
          const validMessages = data
            .filter(
              (item): item is { role: string; content: string } =>
                typeof item.content === "string" &&
                (item.role === "user" || item.role === "assistant")
            )
            .map((item) => ({
              role: item.role as ChatMessage["role"],
              content: item.content,
            }));

          setChatMessages([greeting, ...validMessages]);
        }
      } catch (error) {
        console.error("Ошибка чата:", error);
      }
    };

    loadChat();

    return () => {
      cancelled = true;
    };
  }, [lessonId, isVideo]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [chatMessages, isTyping]);

  const handleCheck = async () => {
    if (!code.trim()) {
      setResult("Сначала заполни поле ответа.");
      return;
    }

    setIsSaving(true);

    try {
      const isCorrect = lesson.check(code.trim());

      if (!isCorrect) {
        setResult(
          lesson.hint ||
            (isPrompt
              ? "Проверь задание и попробуй ещё раз."
              : "Условия задания пока не выполнены. Попробуй ещё раз.")
        );
        return;
      }

      if (userId) {
        const { error } = await supabase
          .from("user_progress")
          .upsert(
            {
              user_id: userId,
              lesson_id: lessonId,
              completed: true,
              score: lesson.points,
            },
            {
              onConflict: "user_id, lesson_id",
            }
          );

        if (error) {
          console.error("Ошибка сохранения прогресса:", error);
          setResult(
            "Ответ правильный, но не удалось сохранить прогресс. Попробуй ещё раз."
          );
          return;
        }
      }

      localStorage.setItem(
        `iqacademy-local-completed-${lessonId}`,
        "true"
      );

      setCompletedIds((previous) =>
        previous.includes(lessonId)
          ? previous
          : [...previous, lessonId]
      );

      setResult(
        userId
          ? `Отлично! Урок выполнен! ✓ +${lesson.points} IQ сохранено.`
          : `Отлично! Урок выполнен! ✓ +${lesson.points} IQ. Войди в аккаунт, чтобы сохранить прогресс.`
      );

      if (lessonId === "3" && nextLesson) {
        setTimeout(() => router.push(`/lessons/${nextLesson}`), 900);
      }
    } catch (error) {
      console.error("Ошибка проверки:", error);
      setResult("Произошла ошибка при проверке. Попробуй ещё раз.");
    } finally {
      setIsSaving(false);
    }
  };

  const saveMessage = async (
    role: ChatMessage["role"],
    content: string,
    ownerId?: string
  ) => {
    const currentUserId = ownerId || userId;
    if (!currentUserId) return;

    const { error } = await supabase.from("chat_messages").insert({
      user_id: currentUserId,
      lesson_id: lessonId,
      role,
      content,
    });

    if (error) console.error("Ошибка сохранения сообщения:", error);
  };

  const sendMessage = async () => {
    if (!userInput.trim() || isTyping) return;

    const userText = userInput.trim();

    if (userText.length > 6000) {
      setChatMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content:
            "Сообщение слишком длинное. Пожалуйста, сократи его до 6000 символов.",
        },
      ]);
      return;
    }

    const newMessages: ChatMessage[] = [
      ...chatMessages,
      { role: "user", content: userText },
    ];

    setChatMessages(newMessages);
    setUserInput("");
    setIsTyping(true);

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError || !session?.access_token || !session.user) {
        setChatMessages([
          ...newMessages,
          {
            role: "assistant",
            content:
              "Для общения с ИИ-преподавателем необходимо войти в аккаунт.",
          },
        ]);
        return;
      }

      const currentUserId = session.user.id;
      await saveMessage("user", userText, currentUserId);

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          messages: newMessages.slice(1).map((message) => ({
            role: message.role,
            content: message.content,
          })),
          context: `Урок ${lessonId}: ${lesson.title}`,
          teacher: isVideo ? "lyudmila" : "syntaxis",
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(
          typeof data.error === "string"
            ? data.error
            : `Ошибка сервера (${res.status})`
        );
      }

      if (
        typeof data.message !== "string" ||
        !data.message.trim()
      ) {
        throw new Error("Преподаватель вернул пустой ответ.");
      }

      const answer = data.message;

      setChatMessages([
        ...newMessages,
        { role: "assistant", content: answer },
      ]);

      await saveMessage("assistant", answer, currentUserId);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Неизвестная ошибка";

      setChatMessages([
        ...newMessages,
        {
          role: "assistant",
          content: `Не удалось получить ответ: ${message}`,
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const completedInPath = path.lessons.filter((id) =>
    completedIds.includes(id)
  ).length;

  const progressPercent = Math.round(
    (completedInPath / path.lessons.length) * 100
  );

  const goToLesson = (id: string) => {
    if (
      path.id === "ai" &&
      Number(id) > 3 &&
      !completedIds.includes(String(Number(id) - 1))
    ) {
      return;
    }

    router.push(`/lessons/${id}`);
  };

  const isSuccess = result.startsWith("Отлично!");

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="glass-panel m-3 p-4 flex justify-between items-center">
        <Link href="/" className="text-xl font-extrabold neon-text">
          IQAcadem
        </Link>

        <Link
          href="/courses"
          className="text-sm font-semibold text-slate-300 hover:text-cyan-300"
        >
          ← К курсам
        </Link>
      </nav>

      <main className="flex-1 max-w-[1600px] mx-auto w-full p-4">
        <section className="glass-panel p-4 mb-4">
          <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
            <div>
              <p className="text-xs text-cyan-300 font-bold uppercase">
                Твой маршрут обучения
              </p>
              <h2 className="text-lg font-bold">{path.title}</h2>
            </div>

            <span className="text-sm text-slate-300">
              {completedInPath} из {path.lessons.length} уроков
            </span>
          </div>

          <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex flex-wrap gap-2 mt-4">
            {path.lessons.map((id) => {
              const isCurrent = id === lessonId;
              const isCompleted = completedIds.includes(id);

              const isLocked =
                path.id === "ai" &&
                Number(id) > 3 &&
                !completedIds.includes(String(Number(id) - 1));

              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => goToLesson(id)}
                  disabled={isLocked}
                  className={`px-3 py-2 rounded-lg text-xs font-bold border transition disabled:opacity-40 disabled:cursor-not-allowed ${
                    isCurrent
                      ? "bg-cyan-500/20 border-cyan-400 text-cyan-200"
                      : isCompleted
                        ? "bg-green-500/10 border-green-500/40 text-green-300"
                        : "bg-slate-900/50 border-slate-700 text-slate-300 hover:border-cyan-400"
                  }`}
                >
                  {isCompleted ? "✓ " : isLocked ? "🔒 " : ""}
                  Урок {id}
                  {isCurrent ? " · Сейчас" : ""}
                </button>
              );
            })}
          </div>
        </section>

        <div className="grid lg:grid-cols-12 gap-4">
          <div
            className={`flex flex-col gap-4 ${
              isVideo ? "lg:col-span-8" : "lg:col-span-5"
            }`}
          >
            <section className="glass-panel p-5">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs px-2 py-1 rounded-full border border-cyan-400/40 text-cyan-300">
                  {isVideo
                    ? "МАТЕМАТИКА · ВИДЕОУРОК"
                    : isPrompt
                      ? "ИИ-АГЕНТЫ"
                      : "ПРОГРАММИРОВАНИЕ · HTML"}
                </span>

                {completedIds.includes(lessonId) && (
                  <span className="text-xs text-green-400">
                    ✓ Пройден
                  </span>
                )}
              </div>

              <h2 className="text-lg font-bold mb-2 neon-text">
                Урок {lessonId}: {lesson.title}
              </h2>

              <p className="text-slate-300 whitespace-pre-line text-sm leading-relaxed">
                {lesson.description}
              </p>

              <div className="mt-3 inline-block bg-indigo-50 text-indigo-700 font-bold px-3 py-1 rounded-lg text-xs">
                +{lesson.points} IQ
              </div>
            </section>

            {isVideo ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-black/70 rounded-2xl border border-cyan-400/20 p-2 flex justify-center items-center overflow-hidden">
                  <video
                    ref={videoRef}
                    src={lesson.videoUrl}
                    controls
                    playsInline
                    className="max-h-[60vh] w-auto max-w-full rounded-xl object-contain"
                    poster="/teachers/lyudmila.jpg"
                  />
                </div>

                <div className="min-h-[420px]">
                  <MathBoard
                    videoRef={videoRef}
                    lessonId={lessonId}
                  />
                </div>
              </div>
            ) : (
              <div className="bg-slate-900 rounded-xl overflow-hidden flex-1 flex flex-col shadow-lg border border-slate-700 min-h-[300px]">
                <div className="bg-slate-800 text-slate-400 text-xs px-4 py-2 font-mono">
                  {isLesson3
                    ? "Роль моего ИИ-агента"
                    : isPrompt
                      ? "prompt.md"
                      : "index.html"}
                </div>

                <div className="flex-1 relative">
                  {isLesson3 ? (
                    <div className="p-5">
                      <label className="block text-sm font-bold text-cyan-300 mb-3">
                        Кто твой ИИ-агент?
                      </label>

                      <textarea
                        value={code}
                        onChange={(event) => {
                          setCode(event.target.value);
                          setResult("");
                        }}
                        placeholder="Например: Ты — агент-секретарь"
                        rows={5}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl p-4 text-slate-100 focus:outline-none focus:border-cyan-400 resize-y"
                      />

                      <p className="text-xs text-slate-400 mt-3">
                        Напиши только роль. Остальные настройки создадим в следующих уроках.
                      </p>
                    </div>
                  ) : isLesson4 ? (
                    <div className="p-5 space-y-4">
                      <div>
                        <label className="block text-sm font-bold text-cyan-300 mb-2">
                          1. Цель агента
                        </label>
                        <textarea
                          value={
                            code.match(/цель\s*:\s*([^\n]*)/i)?.[1] || ""
                          }
                          onChange={(event) => {
                            const format =
                              code.match(/формат ответа\s*:\s*([^\n]*)/i)?.[1] || "";
                            setCode(
                              `Цель: ${event.target.value}\nФормат ответа: ${format}`
                            );
                            setResult("");
                          }}
                          placeholder="Например: отвечать посетителям сайта, рассказывать об услугах и стоимости, помогать записываться."
                          rows={4}
                          className="w-full bg-slate-950 border border-slate-700 rounded-xl p-4 text-slate-100 focus:outline-none focus:border-cyan-400 resize-y"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-cyan-300 mb-2">
                          2. Формат ответа
                        </label>
                        <textarea
                          value={
                            code.match(/формат ответа\s*:\s*([^\n]*)/i)?.[1] || ""
                          }
                          onChange={(event) => {
                            const goal =
                              code.match(/цель\s*:\s*([^\n]*)/i)?.[1] || "";
                            setCode(
                              `Цель: ${goal}\nФормат ответа: ${event.target.value}`
                            );
                            setResult("");
                          }}
                          placeholder="Например: вежливо, понятно, коротко, с приветствием и уточняющими вопросами."
                          rows={4}
                          className="w-full bg-slate-950 border border-slate-700 rounded-xl p-4 text-slate-100 focus:outline-none focus:border-cyan-400 resize-y"
                        />
                      </div>
                    </div>
                  ) : (
                    <Editor
                      height="100%"
                      language={isPrompt ? "markdown" : "html"}
                      theme="vs-dark"
                      value={code}
                      onChange={(value) => {
                        setCode(value || "");
                        setResult("");
                      }}
                      options={{
                        minimap: { enabled: false },
                        fontSize: 14,
                        padding: { top: 16 },
                        wordWrap: "on",
                        automaticLayout: true,
                      }}
                    />
                  )}
                </div>
              </div>
            )}

            {isVideo && (
              <section className="glass-panel p-5">
                <label className="block text-sm font-bold text-cyan-300 mb-2">
                  Твой ответ на вопрос из видео
                </label>

                <input
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  placeholder="Напиши ответ"
                  className="w-full bg-slate-900/70 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-cyan-400"
                />
              </section>
            )}

            <section className="glass-panel p-4">
              <button
                type="button"
                onClick={handleCheck}
                disabled={isSaving}
                className="cyber-btn w-full py-3 rounded-lg font-bold disabled:opacity-50"
              >
                {isSaving
                  ? "Проверяем..."
                  : isVideo
                    ? "Проверить ответ"
                    : isPrompt
                      ? "Проверить задание"
                      : "Проверить код"}
              </button>

              {result && (
                <div
                  className={`mt-3 p-3 rounded-lg font-bold text-center text-sm ${
                    isSuccess
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {result}
                </div>
              )}
            </section>

            <section className="glass-panel p-4">
              <div className="flex flex-col sm:flex-row gap-3">
                {previousLesson ? (
                  <Link
                    href={`/lessons/${previousLesson}`}
                    className="flex-1 text-center px-4 py-3 rounded-xl font-bold border border-slate-600 text-slate-200 hover:border-cyan-400 transition"
                  >
                    ← Предыдущий урок
                  </Link>
                ) : (
                  <div className="flex-1" />
                )}

                {nextLesson ? (
                  completedIds.includes(lessonId) ? (
                    <Link
                      href={`/lessons/${nextLesson}`}
                      className="flex-1 text-center px-4 py-3 rounded-xl font-bold bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 transition"
                    >
                      Следующий урок →
                    </Link>
                  ) : (
                    <div className="flex-1 text-center px-4 py-3 rounded-xl font-bold border border-slate-700 text-slate-500">
                      🔒 Сначала выполни задание
                    </div>
                  )
                ) : (
                  <Link
                    href="/courses"
                    className="flex-1 text-center px-4 py-3 rounded-xl font-bold bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 transition"
                  >
                    Завершить направление →
                  </Link>
                )}
              </div>

              <p className="text-xs text-slate-400 text-center mt-3">
                {path.id === "ai"
                  ? "Каждый следующий этап открывается после проверки предыдущего."
                  : "Сохраняй свои ответы — к урокам можно возвращаться и улучшать их."}
              </p>
            </section>
          </div>

          {!isVideo && (
            <div className="lg:col-span-3 flex flex-col min-h-[300px]">
              <div className="glass-panel p-4 flex flex-col h-full">
                <div className="text-xs font-bold text-cyan-300 uppercase tracking-wider mb-3">
                  {isLesson3
                    ? "Роль твоего агента"
                    : isLesson4
                      ? "Настройки агента"
                      : "Структура промпта"}
                </div>

                {isLesson3 ? (
                  <div
                    className={`p-3 rounded-lg border ${
                      completedIds.includes("3")
                        ? "border-green-400/40 bg-green-400/5"
                        : "border-slate-700 bg-slate-900/40"
                    }`}
                  >
                    <div className="flex justify-between mb-2">
                      <span className="font-bold text-slate-200">
                        Роль
                      </span>
                      <span className="text-green-400">
                        {completedIds.includes("3")
                          ? "✓ Проверена"
                          : "Ожидает проверки"}
                      </span>
                    </div>
                    <div className="text-slate-400 text-sm">
                      {code.trim() || "Пока не заполнено"}
                    </div>
                  </div>
                ) : isLesson4 ? (
                  <div className="space-y-2">
                    {[
                      {
                        label: "Цель",
                        value:
                          code.match(/цель\s*:\s*([^\n]*)/i)?.[1] || "",
                      },
                      {
                        label: "Формат ответа",
                        value:
                          code.match(/формат ответа\s*:\s*([^\n]*)/i)?.[1] || "",
                      },
                    ].map((block) => (
                      <div
                        key={block.label}
                        className={`p-3 rounded-lg border ${
                          block.value.trim().length >= 8
                            ? "border-green-400/40 bg-green-400/5"
                            : "border-slate-700 bg-slate-900/40"
                        }`}
                      >
                        <div className="flex justify-between mb-1">
                          <span className="font-bold text-slate-200">
                            {block.label}
                          </span>
                          <span className="text-green-400">
                            {block.value.trim().length >= 8 ? "✓" : "—"}
                          </span>
                        </div>
                        <div className="text-slate-400 text-xs">
                          {block.value || "Не заполнено"}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {parsePrompt(code).map((block) => (
                      <div
                        key={block.label}
                        className={`p-2 rounded-lg border text-xs ${
                          block.ok
                            ? "border-green-400/40 bg-green-400/5"
                            : "border-slate-700 bg-slate-900/40"
                        }`}
                      >
                        <div className="flex justify-between mb-1">
                          <span className="font-bold text-slate-200">
                            {block.label}
                          </span>
                          <span
                            className={
                              block.ok ? "text-green-400" : "text-slate-500"
                            }
                          >
                            {block.ok ? "✓" : "—"}
                          </span>
                        </div>
                        <div className="text-slate-400 truncate">
                          {block.value || "не заполнено"}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          <section className="lg:col-span-4 glass-panel flex flex-col h-[calc(100vh-120px)] min-h-[450px] sticky top-4">
            <div className="p-4 border-b border-slate-100 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-xl">
                {isVideo ? "👩‍🏫" : "👨‍💻"}
              </div>

              <div>
                <h3 className="font-bold neon-text">
                  {isVideo ? "Людмила Алексеевна" : "Синтакс"}
                </h3>
                <p className="text-xs text-green-400 font-medium">
                  ● Онлайн
                </p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {chatMessages.map((message, index) => (
                <div
                  key={`${lessonId}-${index}`}
                  className={`flex ${
                    message.role === "user"
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] p-3 rounded-2xl text-sm ${
                      message.role === "user"
                        ? "bg-indigo-600 text-white rounded-br-none"
                        : "bg-slate-100 text-slate-800 rounded-bl-none"
                    }`}
                  >
                    {message.role === "assistant" ? (
                      <div className="prose prose-sm prose-invert max-w-none">
                        <ReactMarkdown>
                          {message.content}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      message.content
                    )}
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="text-slate-400 text-sm animate-pulse">
                  {isVideo ? "Людмила Алексеевна" : "Синтакс"} печатает...
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            <div className="p-3 border-t border-slate-100">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={userInput}
                  onChange={(event) => setUserInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      sendMessage();
                    }
                  }}
                  placeholder="Задай вопрос учителю..."
                  maxLength={6000}
                  disabled={isTyping}
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400 disabled:opacity-60"
                />

                <button
                  type="button"
                  onClick={sendMessage}
                  disabled={isTyping || !userInput.trim()}
                  aria-label="Отправить сообщение"
                  className="cyber-btn px-4 py-2 rounded-lg font-bold disabled:opacity-50"
                >
                  ➤
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
