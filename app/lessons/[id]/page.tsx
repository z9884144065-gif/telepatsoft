"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import Editor from "@monaco-editor/react";
import ReactMarkdown from "react-markdown";

const lessonsData: Record<string, any> = {
  "1": {
    title: "Твой первый заголовок",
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
  }
};

export default function Lesson({ params }: { params: { id: string } }) {
  const lesson = lessonsData[params.id] || lessonsData["1"];
  const [code, setCode] = useState(lesson.initialCode);
  const [result, setResult] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Состояния для чата
  const [chatMessages, setChatMessages] = useState<{role: string, content: string}[]>([
    { role: "assistant", content: `Привет! Я Синтакс, твой ИИ-учитель. Если тебе что-то непонятно в этом уроке — спрашивай! Я могу показать примеры, картинки или видео.` }
  ]);
  const [userInput, setUserInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCode(lesson.initialCode);
    setResult("");
  }, [lesson]);

  // Автопрокрутка чата вниз
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isTyping]);

  const handleCheck = async () => {
    setIsSaving(true);
    if (lesson.check(code.trim())) {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from('user_progress').upsert({
          user_id: user.id, lesson_id: params.id, completed: true, score: lesson.points
        }, { onConflict: 'user_id, lesson_id' });
        setResult(`Успех! Задание выполнено! ⭐⭐⭐ (+${lesson.points} IQ сохранено)`);
      } else {
        setResult(`Успех! ⭐⭐⭐ (+${lesson.points} IQ). Войдите, чтобы сохранить.`);
      }
    } else {
      setResult("Ошибка: Условия задания не выполнены.");
    }
    setIsSaving(false);
  };

  const sendMessage = async () => {
    if (!userInput.trim()) return;
    
    const newMessages = [...chatMessages, { role: "user", content: userInput }];
    setChatMessages(newMessages);
    setUserInput("");
    setIsTyping(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages.slice(1) })
      });
      
      // Проверка: не вернул ли Vercel HTML-страницу вместо JSON (защита от ботов)
      const contentType = res.headers.get("content-type");
      if (contentType && contentType.includes("text/html")) {
        throw new Error("Vercel Security Checkpoint. Запрос заблокирован.");
      }

      const data = await res.json();
      
      if (data.message) {
        setChatMessages([...newMessages, { role: "assistant", content: data.message }]);
      } else {
        setChatMessages([...newMessages, { role: "assistant", content: `Ошибка API: ${data.error || 'Неизвестная ошибка'}` }]);
      }
    } catch (error: any) {
      setChatMessages([...newMessages, { role: "assistant", content: `Системная ошибка: ${error.message}. Проверьте настройки Vercel.` }]);
    }
    setIsTyping(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Навигация */}
      <nav className="bg-white border-b border-slate-200 p-4 shrink-0">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link href="/" className="text-xl font-extrabold">Telepat<span className="text-indigo-600">Soft</span></Link>
          <Link href="/courses" className="text-sm font-semibold text-slate-600 hover:text-indigo-600">← К курсам</Link>
        </div>
      </nav>

      {/* Рабочая зона (3 колонки на больших экранах) */}
      <div className="flex-1 max-w-[1600px] mx-auto w-full p-4 grid lg:grid-cols-12 gap-4">
        
        {/* Колонка 1: Задание и Код */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm shrink-0">
            <h2 className="text-lg font-bold mb-2">Урок {params.id}: {lesson.title}</h2>
            <p className="text-slate-600 whitespace-pre-line text-sm leading-relaxed">{lesson.description}</p>
            <div className="mt-3 inline-block bg-indigo-50 text-indigo-700 font-bold px-3 py-1 rounded-lg text-xs">+{lesson.points} IQ</div>
          </div>
          
          <div className="bg-slate-900 rounded-xl overflow-hidden flex-1 flex flex-col shadow-lg border border-slate-700 min-h-[300px]">
            <div className="bg-slate-800 text-slate-400 text-xs px-4 py-2 font-mono">index.html</div>
            <div className="flex-1 relative">
              <Editor height="100%" defaultLanguage="html" theme="vs-dark" value={code} onChange={(v) => setCode(v || "")}
                options={{ minimap: { enabled: false }, fontSize: 14, padding: { top: 16 }, wordWrap: "on", automaticLayout: true }}
              />
            </div>
          </div>
          
          <div className="shrink-0">
            <button onClick={handleCheck} disabled={isSaving} className="w-full bg-indigo-600 text-white py-3 rounded-lg font-bold hover:bg-indigo-700 transition disabled:opacity-50">
              Проверить код
            </button>
            {result && (
              <div className={`mt-3 p-3 rounded-lg font-bold text-center text-sm ${result.includes("Успех") ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{result}</div>
            )}
          </div>
        </div>

        {/* Колонка 2: Preview */}
        <div className="lg:col-span-3 bg-white p-4 rounded-xl border border-slate-200 flex flex-col shadow-sm min-h-[300px]">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Preview</div>
          <iframe title="preview" className="w-full flex-1 border-0 bg-slate-50 rounded-lg shadow-inner"
            srcDoc={`<style>body { font-family: system-ui; padding: 20px; }</style>${code}`}
          />
        </div>

        {/* Колонка 3: Чат с ИИ */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col h-[calc(100vh-100px)] sticky top-4">
          <div className="p-4 border-b border-slate-100 bg-slate-50 rounded-t-xl flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-xl">👨‍💻</div>
            <div>
              <h3 className="font-bold text-slate-900 leading-tight">Синтакс</h3>
              <p className="text-xs text-green-600 font-medium">● Онлайн</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {chatMessages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${
                  msg.role === "user" ? "bg-indigo-600 text-white rounded-br-none" : "bg-slate-100 text-slate-800 rounded-bl-none"
                }`}>
                  {msg.role === "assistant" ? (
                    <div className="prose prose-sm prose-slate max-w-none">
                       <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  ) : (
                    msg.content
                  )}
                </div>
              </div>
            ))}
            {isTyping && <div className="text-slate-400 text-sm animate-pulse">Синтакс печатает...</div>}
            <div ref={chatEndRef} />
          </div>

          <div className="p-3 border-t border-slate-100 shrink-0">
            <div className="flex gap-2">
              <input 
                type="text" 
                value={userInput} 
                onChange={(e) => setUserInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                placeholder="Задай вопрос учителю..." 
                className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button onClick={sendMessage} disabled={isTyping} className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-indigo-700 disabled:opacity-50">
                ➤
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
