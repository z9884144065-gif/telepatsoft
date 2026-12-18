"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import Editor from "@monaco-editor/react";
import ReactMarkdown from "react-markdown";

const lessonsData: Record<string, any> = {
  "1": {
    title: "Твой первый заголовок",
    type: "html",
    description: `В этом уроке мы научимся создавать заголовки. 
В HTML заголовок первого уровня создается с помощью тега <h1>. 
Он состоит из открывающего тега <h1>, самого текста и закрывающего тега </h1>. Обратите внимание на слэш / в закрывающем теге!

Ваша задача: напишите код, чтобы на странице появился заголовок с текстом «Привет, мир!».`,
    initialCode: "<!-- Напишите ваш код ниже -->\n",
    points: 0.5,
    check: (code: string) => code.includes("<h1>") && code.includes("Привет, мир!")
  },
  "2": {
    title: "Заголовок и параграф",
    type: "html",
    description: `В прошлом уроке мы сделали главный заголовок. 
Для подзаголовка второго уровня используется тег <h2>.
Для обычного текста (параграфа) используется тег <p>.

⚠️ ВАЖНОЕ ПРАВИЛО: У каждого тега есть открывающий и закрывающий. Закрывающий тег ОБЯЗАТЕЛЬНО должен содержать слэш /.

Ваша задача:
1. Создайте заголовок <h2> с текстом «Новости».
2. Под ним создайте параграф <p> с текстом «Сегодня отличный день».`,
    initialCode: "<!-- Напишите ваш код ниже -->\n",
    points: 1.0,
    check: (code: string) => code.includes("<h2>Новости</h2>") && code.includes("<p>Сегодня отличный день</p>")
  },
  "3": {
    title: "Кто такой ИИ-агент",
    type: "prompt",
    description: `ИИ-агент — это не просто чат-бот. Это программа, которая сама понимает задачу, планирует шаги и использует инструменты.

Хороший системный промпт агента состоит из четырёх блоков:
1. Роль — кто ты. Начинается со слов «Ты — ...» (например: Ты — секретарь).
2. Цель: — что агент должен сделать.
3. Инструменты: — чем он пользуется (поиск, почта, таблицы).
4. Память: — что он помнит между запросами.

Ваша задача: напишите системный промпт для агента-секретаря со всеми четырьмя блоками.`,
    initialCode: "# Напишите системный промпт агента ниже\n",
    points: 1.0,
    check: (code: string) => {
      const c = code.toLowerCase();
      return /ты\s*[-–—]\s*\S+/.test(c) && c.includes("цель") && c.includes("инструмент") && c.includes("память");
    }
  },
  "4": {
    title: "Роль, цель и формат ответа",
    type: "prompt",
    description: `Агент должен не только знать, что делать, но и в каком виде выдать результат.

Ваша задача: напиши промпт для агента-аналитика отзывов.
Он обязательно должен содержать:
• роль: строка, начинающаяся с «Ты — аналитик отзывов»
• строку «Цель:» с описанием задачи
• строку «Формат ответа:» и требование вывести ровно 3 пункта`,
    initialCode: "# Напишите промпт агента-аналитика ниже\n",
    points: 1.0,
    check: (code: string) => {
      const c = code.toLowerCase();
      return c.includes("аналитик") && c.includes("отзыв") && c.includes("цель") && c.includes("формат") && /\b3\b/.test(c);
    }
  },
  "5": {
    title: "Инструменты и шаги",
    type: "prompt",
    description: `Агент работает по шагам и вызывает инструменты. Опишем его план.

Ваша задача: опиши план работы агента из трёх шагов.
Используй строки «Шаг 1:», «Шаг 2:», «Шаг 3:» и добавь строку «Инструменты:».`,
    initialCode: "# Опишите шаги и инструменты агента ниже\n",
    points: 1.0,
    check: (code: string) => {
      const c = code.toLowerCase();
      return c.includes("шаг 1") && c.includes("шаг 2") && c.includes("шаг 3") && c.includes("инструмент");
    }
  },
  "6": {
    title: "Память и ограничения",
    type: "prompt",
    description: `Агенты могут ошибаться и выдумывать факты. Чтобы этого избежать, в промпт добавляют ограничения.

Ваша задача: добавь в промпт блок «Ограничения:» с двумя правилами:
1. «не выдумывай факты»
2. «если данных нет — скажи об этом»`,
    initialCode: "# Добавьте блок ограничений и памяти ниже\n",
    points: 1.0,
    check: (code: string) => {
      const c = code.toLowerCase();
      return c.includes("ограничен") &&
        (c.includes("не выдумывай") || c.includes("не придумывай")) &&
        c.includes("если") &&
        (c.includes("нет данных") || c.includes("данных нет"));
    }
  },
  "7": {
    title: "Дроби: первый урок с Людмилой Алексеевной",
    type: "video",
    videoUrl: "/videos/math/fractions-1.mp4",
    description: `Смотри видеоурок Людмилы Алексеевны. В нём она объясняет, что такое дробь, числитель и знаменатель, и как сравнивать дроби.

После просмотра ответь на вопрос: какая дробь больше — 1/2 или 3/4? Напиши «3/4» или «0.75» в поле ниже.`,
    hint: "Подсказка: три четверти больше половины. Попробуй «3/4».",
    initialCode: "",
    points: 2,
    nextLesson: "8",
    check: (code: string) => {
      const a = code.trim().replace(",", ".");
      return a === "3/4" || a === "0.75";
    }
  },
  "8": {
    title: "Сложение дробей с одинаковыми знаменателями",
    type: "video",
    videoUrl: "/videos/math/fractions-2.mp4",
    description: `Продолжаем уроки с Людмилой Алексеевной. Сегодня научимся складывать дроби с одинаковыми знаменателями.

Правило простое: если знаменатели одинаковые, складываем только числители, а знаменатель оставляем тем же.

Пример: 1/5 + 2/5 = 3/5.

Посмотри видео и ответь: чему равно 1/6 + 3/6? Напиши «4/6» или «2/3».`,
    hint: "Подсказка: сложи числители 1 + 3, знаменатель оставь 6. Получится 4/6.",
    initialCode: "",
    points: 2,
    nextLesson: "9",
    check: (code: string) => {
      const a = code.trim().replace(",", ".");
      return a === "4/6" || a === "2/3";
    }
  },
  "9": {
    title: "Вычитание дробей с одинаковыми знаменателями",
    type: "video",
    videoUrl: "/videos/math/fractions-3.mp4",
    description: `Ещё один шаг в мире дробей. Сегодня — вычитание.

Если знаменатели одинаковые, вычитаем числители, а знаменатель не меняем.

Пример: 5/8 − 2/8 = 3/8.

Посмотри видео и ответь: чему равно 7/10 − 3/10? Напиши «4/10» или «2/5».`,
    hint: "Подсказка: вычти числители 7 − 3, знаменатель оставь 10. Получится 4/10.",
    initialCode: "",
    points: 2,
    nextLesson: null,
    check: (code: string) => {
      const a = code.trim().replace(",", ".");
      return a === "4/10" || a === "2/5";
    }
  }
};

function FractionVisuals() {
  return (
    <div className="grid sm:grid-cols-3 gap-4">
      {/* 1/2 */}
      <div className="glass-panel p-4 flex flex-col items-center text-center">
        <svg viewBox="0 0 200 200" className="w-36 h-36 mb-2">
          <circle cx="100" cy="100" r="80" fill="#0a1430" stroke="#00f0ff" strokeWidth="4" />
          <path d="M100 20 A80 80 0 0 1 100 180 Z" fill="#22d3ee" opacity="0.75" />
          <line x1="100" y1="20" x2="100" y2="180" stroke="#00f0ff" strokeWidth="4" />
        </svg>
        <div className="text-2xl font-extrabold neon-text">1/2</div>
        <div className="text-xs text-slate-400">одна из двух частей</div>
      </div>

      {/* 3/4 */}
      <div className="glass-panel p-4 flex flex-col items-center text-center">
        <svg viewBox="0 0 200 200" className="w-36 h-36 mb-2">
          <circle cx="100" cy="100" r="80" fill="#0a1430" stroke="#a855f7" strokeWidth="4" />
          <path d="M100 100 L100 20 A80 80 0 1 1 20 100 Z" fill="#a855f7" opacity="0.75" />
          <line x1="100" y1="20" x2="100" y2="180" stroke="#a855f7" strokeWidth="4" />
          <line x1="20" y1="100" x2="180" y2="100" stroke="#a855f7" strokeWidth="4" />
        </svg>
        <div className="text-2xl font-extrabold text-purple-300">3/4</div>
        <div className="text-xs text-slate-400">три из четырёх частей</div>
      </div>

      {/* Сравнение */}
      <div className="glass-panel p-4 flex flex-col items-center justify-center text-center">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-3xl font-extrabold neon-text">1/2</span>
          <span className="text-3xl font-extrabold text-yellow-400">&lt;</span>
          <span className="text-3xl font-extrabold text-purple-300">3/4</span>
        </div>
        <div className="text-xs text-slate-400">три четверти больше половины</div>
      </div>
    </div>
  );
}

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

export default function Lesson({ params }: { params: { id: string } }) {
  const lesson = lessonsData[params.id] || lessonsData["1"];
  const isPrompt = lesson.type === "prompt";
  const isVideo = lesson.type === "video";
  const [code, setCode] = useState(lesson.initialCode);
  const [result, setResult] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const [chatMessages, setChatMessages] = useState<{ role: string; content: string }[]>([
    { role: "assistant", content: isVideo
      ? `Здравствуйте! Я Людмила Алексеевна. Посмотрите видеоурок, а если что-то непонятно — спрашивайте, я объясню.`
      : `Привет! Я Синтакс, твой ИИ-учитель. Если тебе что-то непонятно в этом уроке — спрашивай!` }
  ]);
  const [userInput, setUserInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCode(lesson.initialCode);
    setResult("");
  }, [lesson]);

  useEffect(() => {
    const loadChat = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("chat_messages")
        .select("role, content")
        .eq("user_id", user.id)
        .eq("lesson_id", params.id)
        .order("created_at", { ascending: true });
      if (data && data.length > 0) {
        setChatMessages([
          { role: "assistant", content: isVideo
            ? `Здравствуйте! Я Людмила Алексеевна. Продолжаем урок ${params.id}.`
            : `Привет! Я Синтакс, твой ИИ-учитель. Продолжаем урок ${params.id}.` },
          ...data
        ]);
      }
    };
    loadChat();
  }, [params.id, isVideo]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isTyping]);

  const handleCheck = async () => {
    setIsSaving(true);
    if (lesson.check(code.trim())) {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("user_progress").upsert({
          user_id: user.id,
          lesson_id: params.id,
          completed: true,
          score: lesson.points
        }, { onConflict: "user_id, lesson_id" });
        setResult(`Успех! Задание выполнено! ⭐⭐⭐ (+${lesson.points} IQ сохранено)`);
      } else {
        setResult(`Успех! ⭐⭐⭐ (+${lesson.points} IQ). Войдите, чтобы сохранить.`);
      }
    } else {
      setResult(lesson.hint || (isPrompt
        ? "Ошибка: промпт не содержит всех обязательных блоков. Проверьте подсказки справа."
        : "Ошибка: Условия задания не выполнены."));
    }
    setIsSaving(false);
  };

  const saveMessage = async (role: string, content: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from("chat_messages").insert({
      user_id: user.id,
      lesson_id: params.id,
      role,
      content
    });
  };

  const sendMessage = async () => {
    if (!userInput.trim()) return;
    const userText = userInput;
    const newMessages = [...chatMessages, { role: "user", content: userText }];
    setChatMessages(newMessages);
    setUserInput("");
    setIsTyping(true);
    await saveMessage("user", userText);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages.slice(1).map(m => ({ role: m.role, content: m.content })),
          context: `Урок ${params.id}: ${lesson.title}`,
          teacher: isVideo ? "lyudmila" : "syntaxis"
        })
      });
      const data = await res.json();
      const answer = data.message || `Ошибка API: ${data.error || "неизвестно"}`;
      setChatMessages([...newMessages, { role: "assistant", content: answer }]);
      await saveMessage("assistant", answer);
    } catch (error: any) {
      setChatMessages([...newMessages, { role: "assistant", content: `Системная ошибка: ${error.message}` }]);
    }
    setIsTyping(false);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="glass-panel m-3 p-4 flex justify-between items-center">
        <Link href="/" className="text-xl font-extrabold neon-text">IQAcadem</Link>
        <Link href="/courses" className="text-sm font-semibold text-slate-300 hover:text-cyan-300">← К курсам</Link>
      </nav>

      <div className="flex-1 max-w-[1600px] mx-auto w-full p-4 grid lg:grid-cols-12 gap-4">
        <div className={`flex flex-col gap-4 ${isVideo ? "lg:col-span-8" : "lg:col-span-5"}`}>
          <div className="glass-panel p-5">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs px-2 py-0.5 rounded-full border border-cyan-400/40 text-cyan-300">
                {isVideo ? "МАТЕМАТИКА · ВИДЕОУРОК" : isPrompt ? "ИИ-АГЕНТЫ" : "HTML"}
              </span>
            </div>
            <h2 className="text-lg font-bold mb-2 neon-text">Урок {params.id}: {lesson.title}</h2>
            <p className="text-slate-300 whitespace-pre-line text-sm leading-relaxed">{lesson.description}</p>
            <div className="mt-3 inline-block bg-indigo-50 text-indigo-700 font-bold px-3 py-1 rounded-lg text-xs">+{lesson.points} IQ</div>
          </div>

          {isVideo ? (
            <>
              {/* Компактный плеер: ограничиваем высоту, чтобы вертикальное видео не растягивалось */}
              <div className="bg-black/70 rounded-2xl border border-cyan-400/20 p-2 flex justify-center items-center overflow-hidden">
                <video
                  src={lesson.videoUrl}
                  controls
                  playsInline
                  className="max-h-[60vh] w-auto max-w-full rounded-xl object-contain"
                  poster="/teachers/lyudmila.jpg"
                />
              </div>

              {params.id === "7" && <FractionVisuals />}
            </>
          ) : (
            <div className="bg-slate-900 rounded-xl overflow-hidden flex-1 flex flex-col shadow-lg border border-slate-700 min-h-[300px]">
              <div className="bg-slate-800 text-slate-400 text-xs px-4 py-2 font-mono">
                {isPrompt ? "prompt.md" : "index.html"}
              </div>
              <div className="flex-1 relative">
                <Editor
                  height="100%"
                  language={isPrompt ? "markdown" : "html"}
                  theme="vs-dark"
                  value={code}
                  onChange={(v) => setCode(v || "")}
                  options={{ minimap: { enabled: false }, fontSize: 14, padding: { top: 16 }, wordWrap: "on", automaticLayout: true }}
                />
              </div>
            </div>
          )}

          {isVideo && (
            <div className="glass-panel p-5">
              <label className="block text-sm font-bold text-cyan-300 mb-2">
                Твой ответ на вопрос из видео
              </label>
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Напиши ответ"
                className="w-full bg-slate-900/70 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-cyan-400"
              />
            </div>
          )}

          <div className="shrink-0">
            <button onClick={handleCheck} disabled={isSaving} className="cyber-btn w-full py-3 rounded-lg font-bold disabled:opacity-50">
              {isVideo ? "Проверить ответ" : isPrompt ? "Проверить промпт" : "Проверить код"}
            </button>
            {result && (
              <div className={`mt-3 p-3 rounded-lg font-bold text-center text-sm ${result.includes("Успех") ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{result}</div>
            )}
            {result.includes("Успех") && lesson.nextLesson && (
              <Link
                href={`/lessons/${lesson.nextLesson}`}
                className="mt-3 block text-center px-4 py-3 rounded-xl font-bold bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 transition"
              >
                Следующий урок →
              </Link>
            )}
          </div>
        </div>

        {!isVideo && (
          <div className="lg:col-span-3 flex flex-col min-h-[300px]">
            {isPrompt ? (
              <div className="glass-panel p-4 flex flex-col h-full">
                <div className="text-xs font-bold text-cyan-300 uppercase tracking-wider mb-2">Структура промпта</div>
                <div className="space-y-2">
                  {parsePrompt(code).map((b) => (
                    <div
                      key={b.label}
                      className={`p-2 rounded-lg border text-xs ${b.ok ? "border-green-400/40 bg-green-400/5" : "border-slate-700 bg-slate-900/40"}`}
                    >
                      <div className="flex justify-between mb-1">
                        <span className="font-bold text-slate-200">{b.label}</span>
                        <span className={b.ok ? "text-green-400" : "text-slate-500"}>{b.ok ? "✓" : "—"}</span>
                      </div>
                      <div className="text-slate-400 truncate">{b.value || "не заполнено"}</div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="glass-panel p-4 flex flex-col h-full">
                <div className="text-xs font-bold text-cyan-300 uppercase tracking-wider mb-2">Preview</div>
                <iframe
                  title="preview"
                  className="w-full flex-1 border-0 bg-slate-50 rounded-lg"
                  srcDoc={`<style>body { font-family: system-ui; padding: 20px; }</style>${code}`}
                />
              </div>
            )}
          </div>
        )}

        <div className="lg:col-span-4 glass-panel flex flex-col h-[calc(100vh-120px)] sticky top-4">
          <div className="p-4 border-b border-slate-100 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-xl">
              {isVideo ? "👩‍🏫" : "👨‍💻"}
            </div>
            <div>
              <h3 className="font-bold neon-text">{isVideo ? "Людмила Алексеевна" : "Синтакс"}</h3>
              <p className="text-xs text-green-400 font-medium">● Онлайн</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {chatMessages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${
                  msg.role === "user" ? "bg-indigo-600 text-white rounded-br-none" : "bg-slate-100 text-slate-800 rounded-bl-none"
                }`}>
                  {msg.role === "assistant" ? (
                    <div className="prose prose-sm prose-invert max-w-none">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  ) : msg.content}
                </div>
              </div>
            ))}
            {isTyping && <div className="text-slate-400 text-sm animate-pulse">{isVideo ? "Людмила Алексеевна" : "Синтакс"} печатает...</div>}
            <div ref={chatEndRef} />
          </div>

          <div className="p-3 border-t border-slate-100">
            <div className="flex gap-2">
              <input
                type="text"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                placeholder="Задай вопрос учителю..."
                className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400"
              />
              <button onClick={sendMessage} disabled={isTyping} className="cyber-btn px-4 py-2 rounded-lg font-bold disabled:opacity-50">
                ➤
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
